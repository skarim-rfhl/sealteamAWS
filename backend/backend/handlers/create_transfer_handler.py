"""Create Transfer Handler - Core transfer processing endpoint.

This module handles POST /transfers requests for creating new cross-territory transfers.
Implements the complete transfer lifecycle including compliance checks, routing selection,
FX conversion, and double-entry ledger creation.

**Key Features:**
- Idempotency protection via client-provided keys
- Pre-transaction compliance evaluation
- Smart routing with cost/speed/compliance optimization
- Real-time FX conversion
- Double-entry ledger accounting
- Event emission for downstream processing

**Security:**
- Input validation using Pydantic models
- Structured error responses (no stack traces)
- Comprehensive audit logging
"""

import json
import os
import uuid
import boto3
from datetime import datetime
from decimal import Decimal
from typing import Dict, Any
from pydantic import ValidationError

from domain.models import CreateTransferRequest, Transfer, TransferStatus, ComplianceStatus
from domain.logger import get_logger
from domain.exceptions import (
    ValidationException, IdempotencyViolationException, ComplianceBlockedException,
    RoutingException, FxRateNotFoundException
)
from domain.routing_engine import RoutingEngine
from domain.compliance_engine import ComplianceEngine, TransferContext
from domain.fx_engine import FxEngine
from domain.ledger_service import LedgerService, Transfer as LedgerTransfer
from shared.dynamodb_client import DynamoDBClient
from shared.data_loader import DataLoader
from shared.error_handler import create_error_response, log_error
from repositories.transfer_repository import TransferRepository
from repositories.ledger_repository import LedgerRepository


def handler(event: Dict[str, Any], context) -> Dict[str, Any]:
    """Lambda handler for POST /transfers - Create new cross-territory transfer.
    
    **Request Body Schema:**
    ```json
    {
        "clientReference": "string (1-100 chars)",
        "idempotencyKey": "string (1-100 chars, unique)", 
        "fromTerritory": "string (2-10 chars, e.g. 'US')",
        "toTerritory": "string (2-10 chars, e.g. 'UK')",
        "sourceCurrency": "string (3 chars, e.g. 'USD')",
        "targetCurrency": "string (3 chars, e.g. 'GBP')",
        "sourceAmount": "decimal (positive)"
    }
    ```
    
    **Success Response (201):**
    ```json
    {
        "transferId": "uuid",
        "status": "COMPLETED",
        "idempotencyKey": "string",
        "traceId": "uuid", 
        "createdAt": "ISO8601"
    }
    ```
    
    **Error Responses:**
    - 400: Validation failed (invalid request format)
    - 403: Transfer blocked by compliance rules
    - 409: Idempotency key conflict
    - 422: Processing failed (routing/FX issues)
    - 500: Internal server error
    
    **Key Error Cases:**
    - Duplicate idempotency key with different client reference
    - Compliance rules blocking the transfer
    - No routing rules found for territory pair
    - FX rate not available for currency pair
    
    Args:
        event: API Gateway event with request body
        context: Lambda context (unused)
        
    Returns:
        API Gateway response with transfer details or error
    """
    trace_id = str(uuid.uuid4())
    logger = get_logger(__name__, trace_id)
    
    try:
        # Parse and validate request
        body = json.loads(event['body'])
        request = CreateTransferRequest(**body)
        
        logger.info(
            "Transfer request received",
            clientReference=request.clientReference,
            idempotencyKey=request.idempotencyKey,
            fromTerritory=request.fromTerritory,
            toTerritory=request.toTerritory,
            sourceAmount=str(request.sourceAmount)
        )
        
        # Initialize services
        dynamodb_client = DynamoDBClient()
        data_loader = DataLoader(dynamodb_client)
        transfer_repo = TransferRepository(dynamodb_client)
        ledger_repo = LedgerRepository(dynamodb_client)
        
        # Check idempotency
        existing_transfer = transfer_repo.get_by_idempotency_key(request.idempotencyKey)
        if existing_transfer:
            if existing_transfer.clientReference != request.clientReference:
                raise IdempotencyViolationException(
                    f"Idempotency key {request.idempotencyKey} already used with different client reference"
                )
            
            logger.info("Returning existing transfer", transferId=existing_transfer.id)
            return {
                'statusCode': 200,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Credentials': 'false'
                },
                'body': json.dumps(_transfer_to_dict(existing_transfer), default=str)
            }
        
        # Load configuration data
        territories = data_loader.load_territories()
        routing_rules = data_loader.load_routing_rules()
        compliance_rules = data_loader.load_compliance_rules()
        fx_rates = data_loader.load_fx_rates()
        
        # Initialize domain services
        compliance_engine = ComplianceEngine(compliance_rules)
        routing_engine = RoutingEngine(routing_rules)
        fx_engine = FxEngine(fx_rates)
        ledger_service = LedgerService(territories)
        
        # Create transfer context for compliance
        transfer_context = TransferContext(
            from_territory=request.fromTerritory,
            to_territory=request.toTerritory,
            source_currency=request.sourceCurrency,
            target_currency=request.targetCurrency,
            source_amount=request.sourceAmount,
            client_reference=request.clientReference
        )
        
        # Pre-transaction compliance check
        compliance_result = compliance_engine.evaluate_pre_transaction(transfer_context)
        
        if compliance_result.status == ComplianceStatus.BLOCKED:
            logger.error(
                "Transfer blocked by compliance",
                blockedRules=compliance_result.blocked_rules,
                reasons=compliance_result.reasons
            )
            return create_error_response(
                403, "Transfer blocked", "Transfer blocked by compliance rules", trace_id,
                blockedRules=compliance_result.blocked_rules
            )
        
        # Select route
        selected_route = routing_engine.select_route(
            request.fromTerritory,
            request.toTerritory,
            request.sourceCurrency,
            request.sourceAmount
        )
        
        if not selected_route:
            raise RoutingException(
                f"No route found for {request.fromTerritory} -> {request.toTerritory} {request.sourceCurrency} {request.sourceAmount}"
            )
        
        # Get FX rate and convert amount
        target_amount, fx_rate = fx_engine.convert_amount(
            request.sourceAmount,
            request.sourceCurrency,
            request.targetCurrency
        )
        
        # Create transfer record
        now = datetime.utcnow()
        transfer = Transfer(
            id=str(uuid.uuid4()),
            clientReference=request.clientReference,
            idempotencyKey=request.idempotencyKey,
            fromTerritory=request.fromTerritory,
            toTerritory=request.toTerritory,
            sourceCurrency=request.sourceCurrency,
            targetCurrency=request.targetCurrency,
            sourceAmount=request.sourceAmount,
            targetAmount=target_amount,
            fxRate=fx_rate.rate,
            routeCode=selected_route.route_code,
            status=TransferStatus.COMPLETED,  # Simplified for demo
            traceId=trace_id,
            createdAt=now,
            updatedAt=now,
            complianceStatus=compliance_result.status
        )
        
        # Save transfer
        transfer_repo.save(transfer)
        
        # Create ledger entries
        ledger_transfer = LedgerTransfer(
            id=transfer.id,
            from_territory=transfer.fromTerritory,
            to_territory=transfer.toTerritory,
            source_currency=transfer.sourceCurrency,
            target_currency=transfer.targetCurrency,
            source_amount=transfer.sourceAmount,
            target_amount=transfer.targetAmount,
            trace_id=trace_id
        )
        
        ledger_entries = ledger_service.create_ledger_entries(ledger_transfer)
        ledger_repo.save_entries(ledger_entries)
        
        # Emit event
        eventbridge = boto3.client('events')
        eventbridge.put_events(
            Entries=[
                {
                    'Source': 'one-bank-rail',
                    'DetailType': 'TransferCreated',
                    'Detail': json.dumps({
                        'transferId': transfer.id,
                        'traceId': trace_id,
                        'fromTerritory': transfer.fromTerritory,
                        'toTerritory': transfer.toTerritory,
                        'amount': str(transfer.sourceAmount),
                        'currency': transfer.sourceCurrency
                    }),
                    'EventBusName': os.environ['EVENT_BUS_NAME']
                }
            ]
        )
        
        logger.info(
            "Transfer completed successfully",
            transferId=transfer.id,
            status=transfer.status.value,
            targetAmount=str(transfer.targetAmount)
        )
        
        return {
            'statusCode': 201,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Credentials': 'false'
            },
            'body': json.dumps(_transfer_to_dict(transfer), default=str)
        }
        
    except ValidationError as e:
        logger.error("Validation error", error=str(e))
        return create_error_response(400, "Validation failed", str(e), trace_id)
    
    except IdempotencyViolationException as e:
        log_error(logger, e)
        return create_error_response(409, "Idempotency violation", str(e), trace_id)
    
    except ComplianceBlockedException as e:
        log_error(logger, e)
        return create_error_response(
            403, "Transfer blocked", str(e), trace_id,
            blockedRules=e.blocked_rules
        )
    
    except RoutingException as e:
        log_error(logger, e)
        return create_error_response(422, "Routing failed", str(e), trace_id)
    
    except FxRateNotFoundException as e:
        log_error(logger, e)
        return create_error_response(422, "Processing failed", str(e), trace_id)
    
    except Exception as e:
        log_error(logger, e, {'transferRequest': body if 'body' in locals() else None})
        return create_error_response(500, "Internal server error", "An unexpected error occurred", trace_id)


def _transfer_to_dict(transfer: Transfer) -> Dict[str, Any]:
    """Convert Transfer model to API response format for POST /transfers.
    
    Returns minimal transfer details for creation response to reduce payload size.
    Full details available via GET /transfers/{id}.
    
    Args:
        transfer: Transfer domain model
        
    Returns:
        Dictionary with essential transfer fields for API response
    """
    return {
        'transferId': transfer.id,
        'status': transfer.status.value,
        'idempotencyKey': transfer.idempotencyKey,
        'traceId': transfer.traceId,
        'createdAt': transfer.createdAt.isoformat() + 'Z'
    }


def _transfer_to_full_dict(transfer: Transfer) -> Dict[str, Any]:
    """Convert Transfer model to full API response format for GET /transfers/{id}.
    
    Returns complete transfer details including amounts, rates, and routing information.
    Used by get_transfer_handler for detailed transfer retrieval.
    
    Args:
        transfer: Transfer domain model
        
    Returns:
        Dictionary with all transfer fields for API response
    """
    return {
        'transferId': transfer.id,
        'clientReference': transfer.clientReference,
        'idempotencyKey': transfer.idempotencyKey,
        'fromTerritory': transfer.fromTerritory,
        'toTerritory': transfer.toTerritory,
        'sourceCurrency': transfer.sourceCurrency,
        'targetCurrency': transfer.targetCurrency,
        'sourceAmount': str(transfer.sourceAmount),
        'targetAmount': str(transfer.targetAmount),
        'fxRate': str(transfer.fxRate),
        'routeCode': transfer.routeCode,
        'status': transfer.status.value,
        'traceId': transfer.traceId,
        'createdAt': transfer.createdAt.isoformat() + 'Z',
        'updatedAt': transfer.updatedAt.isoformat() + 'Z',
        'complianceStatus': transfer.complianceStatus.value if transfer.complianceStatus else 'PASSED'
    }

