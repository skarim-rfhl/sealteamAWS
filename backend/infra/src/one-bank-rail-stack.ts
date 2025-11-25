/**
 * One Bank Rail - Unified International Transfers Infrastructure
 * 
 * This CDK stack deploys a scalable, secure backend for cross-territory payments processing.
 * 
 * **Architecture:**
 * - API Gateway (Regional) with CORS → Lambda Functions → DynamoDB Tables
 * - EventBridge for event-driven architecture
 * - KMS encryption for data at rest
 * - Least-privilege IAM roles per function
 * 
 * **Critical Assumptions:**
 * - Deployed to a single AWS region (configurable via CDK_DEFAULT_REGION)
 * - Uses customer-managed KMS keys for encryption
 * - DynamoDB tables use pay-per-request billing
 * - Lambda functions use Python 3.12 runtime
 * 
 * **Security Features:**
 * - All DynamoDB tables encrypted with customer-managed KMS keys
 * - Least-privilege IAM policies per Lambda function
 * - API Gateway with CORS configured for frontend integration
 * - CloudWatch logging with 1-week retention
 */

import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as path from 'path';

export class OneBankRailStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // KMS Key for encryption - Customer-managed key with automatic rotation
    // Used for encrypting all DynamoDB tables and sensitive data
    const kmsKey = new kms.Key(this, 'OneBankRailKey', {
      description: 'KMS key for One Bank Rail encryption',
      enableKeyRotation: true, // Automatic annual key rotation for security
    });

    // DynamoDB Tables - Core data storage with encryption and GSI for query patterns
    
    // Transfers table - Primary entity storing all transfer records
    // GSI: idempotency-index for duplicate detection
    const transfersTable = new dynamodb.Table(this, 'TransfersTable', {
      tableName: 'one-bank-rail-transfers',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: kmsKey,
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });
    transfersTable.addGlobalSecondaryIndex({
      indexName: 'idempotency-index',
      partitionKey: { name: 'idempotencyKey', type: dynamodb.AttributeType.STRING },
    });

    // Ledger entries table - Double-entry bookkeeping records
    // GSI: transfer-index for querying entries by transfer ID
    const ledgerEntriesTable = new dynamodb.Table(this, 'LedgerEntriesTable', {
      tableName: 'one-bank-rail-ledger-entries',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: kmsKey,
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });
    ledgerEntriesTable.addGlobalSecondaryIndex({
      indexName: 'transfer-index',
      partitionKey: { name: 'transferId', type: dynamodb.AttributeType.STRING },
    });

    // Territories table - Configuration data for supported regions/countries
    // No GSI needed - simple key-value lookup by territory code
    const territoriesTable = new dynamodb.Table(this, 'TerritoriesTable', {
      tableName: 'one-bank-rail-territories',
      partitionKey: { name: 'code', type: dynamodb.AttributeType.STRING },
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: kmsKey,
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Routing rules table - Smart routing configuration
    // GSI: route-index for efficient route lookup by territory pair
    const routingRulesTable = new dynamodb.Table(this, 'RoutingRulesTable', {
      tableName: 'one-bank-rail-routing-rules',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: kmsKey,
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });
    routingRulesTable.addGlobalSecondaryIndex({
      indexName: 'route-index',
      partitionKey: { name: 'fromTerritory', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'toTerritory', type: dynamodb.AttributeType.STRING },
    });

    // Compliance rules table - Pre/post-transaction compliance policies
    // GSI: phase-index for querying rules by execution phase (PRE_TXN/POST_TXN)
    const complianceRulesTable = new dynamodb.Table(this, 'ComplianceRulesTable', {
      tableName: 'one-bank-rail-compliance-rules',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: kmsKey,
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });
    complianceRulesTable.addGlobalSecondaryIndex({
      indexName: 'phase-index',
      partitionKey: { name: 'phase', type: dynamodb.AttributeType.STRING },
    });

    // FX rates table - Foreign exchange rates for currency conversion
    // Key: currency pair (e.g., "USD/EUR")
    const fxRatesTable = new dynamodb.Table(this, 'FxRatesTable', {
      tableName: 'one-bank-rail-fx-rates',
      partitionKey: { name: 'pair', type: dynamodb.AttributeType.STRING },
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: kmsKey,
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Reconciliation table - External settlement matching records
    // Used for matching internal transfers with external bank confirmations
    const reconciliationTable = new dynamodb.Table(this, 'ReconciliationTable', {
      tableName: 'one-bank-rail-reconciliation-records',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      encryption: dynamodb.TableEncryption.CUSTOMER_MANAGED,
      encryptionKey: kmsKey,
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // EventBridge - Custom event bus for event-driven architecture
    // Enables decoupled communication and future integrations
    const eventBus = new events.EventBus(this, 'OneBankRailEventBus', {
      eventBusName: 'one-bank-rail-events',
    });

    // IAM Roles - Least-privilege access per Lambda function
    
    // Base Lambda execution role - Minimal permissions for CloudWatch logging
    const baseLambdaRole = new iam.Role(this, 'BaseLambdaRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        KMSAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['kms:Decrypt', 'kms:GenerateDataKey'],
              resources: [kmsKey.keyArn],
            }),
          ],
        }),
      },
    });

    // Create Transfer Lambda Role - Comprehensive permissions for transfer processing
    // Needs: DynamoDB read/write, EventBridge publish, CloudWatch metrics
    const createTransferRole = new iam.Role(this, 'CreateTransferRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:Scan'],
              resources: [
                transfersTable.tableArn,
                ledgerEntriesTable.tableArn,
                territoriesTable.tableArn,
                routingRulesTable.tableArn,
                complianceRulesTable.tableArn,
                fxRatesTable.tableArn,
                `${transfersTable.tableArn}/index/*`,
                `${ledgerEntriesTable.tableArn}/index/*`,
                `${routingRulesTable.tableArn}/index/*`,
                `${complianceRulesTable.tableArn}/index/*`,
              ],
            }),
          ],
        }),
        EventBridgeAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['events:PutEvents'],
              resources: [eventBus.eventBusArn],
            }),
          ],
        }),
        CloudWatchAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['cloudwatch:PutMetricData'],
              resources: ['*'],
            }),
          ],
        }),
        KMSAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['kms:Decrypt', 'kms:GenerateDataKey'],
              resources: [kmsKey.keyArn],
            }),
          ],
        }),
      },
    });

    // Get Transfer Lambda Role - Read-only access for transfer retrieval
    // Needs: DynamoDB read access only
    const getTransferRole = new iam.Role(this, 'GetTransferRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['dynamodb:GetItem', 'dynamodb:Query'],
              resources: [
                transfersTable.tableArn,
                ledgerEntriesTable.tableArn,
                `${ledgerEntriesTable.tableArn}/index/*`,
              ],
            }),
          ],
        }),
        KMSAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['kms:Decrypt'],
              resources: [kmsKey.keyArn],
            }),
          ],
        }),
      },
    });

    // Metrics Lambda Role - Read-only access for analytics
    // Needs: DynamoDB scan access for metrics calculation
    const metricsRole = new iam.Role(this, 'MetricsRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['dynamodb:Scan'],
              resources: [transfersTable.tableArn],
            }),
          ],
        }),
        KMSAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['kms:Decrypt'],
              resources: [kmsKey.keyArn],
            }),
          ],
        }),
      },
    });

    // Reconciliation Lambda Role - Read/write access for reconciliation process
    // Needs: DynamoDB scan transfers, read/write reconciliation records
    const reconciliationRole = new iam.Role(this, 'ReconciliationRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['dynamodb:Scan', 'dynamodb:PutItem'],
              resources: [transfersTable.tableArn, reconciliationTable.tableArn],
            }),
          ],
        }),
        KMSAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['kms:Decrypt', 'kms:GenerateDataKey'],
              resources: [kmsKey.keyArn],
            }),
          ],
        }),
      },
    });

    // Common environment variables for all Lambda functions
    const commonEnvironment = {
      TRANSFERS_TABLE: transfersTable.tableName,
      LEDGER_ENTRIES_TABLE: ledgerEntriesTable.tableName,
      TERRITORIES_TABLE: territoriesTable.tableName,
      ROUTING_RULES_TABLE: routingRulesTable.tableName,
      COMPLIANCE_RULES_TABLE: complianceRulesTable.tableName,
      FX_RATES_TABLE: fxRatesTable.tableName,
      RECONCILIATION_TABLE: reconciliationTable.tableName,
      EVENT_BUS_NAME: eventBus.eventBusName,
    };

    // Lambda Layer - Shared Python dependencies (boto3, pydantic, etc.)
    // Reduces deployment package size and enables dependency reuse
    const dependenciesLayer = new lambda.LayerVersion(this, 'DependenciesLayer', {
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend'), {
        bundling: {
          image: lambda.Runtime.PYTHON_3_12.bundlingImage,
          command: [
            'bash', '-c',
            'pip install -r requirements.txt -t /asset-output/python'
          ],
          local: {
            tryBundle(outputDir: string) {
              try {
                require('child_process').execSync('pip --version', { stdio: 'ignore' });
                require('child_process').execSync(`pip install -r requirements.txt -t ${outputDir}/python`, {
                  cwd: path.join(__dirname, '../../backend'),
                  stdio: 'inherit'
                });
                return true;
              } catch {
                return false;
              }
            }
          }
        },
      }),
      compatibleRuntimes: [lambda.Runtime.PYTHON_3_12],
    });

    // Lambda Functions - Core business logic handlers
    
    // Create Transfer Function - Main transfer processing endpoint
    // Timeout: 30s for complex compliance and routing logic
    const createTransferFunction = new lambda.Function(this, 'CreateTransferFunction', {
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: 'handlers/create_transfer_handler.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend')),
      layers: [dependenciesLayer],
      role: createTransferRole,
      timeout: cdk.Duration.seconds(30),
      environment: commonEnvironment,
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // Get Transfer Function - Transfer retrieval endpoint
    // Timeout: 15s for simple read operations
    const getTransferFunction = new lambda.Function(this, 'GetTransferFunction', {
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: 'handlers/get_transfer_handler.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend')),
      layers: [dependenciesLayer],
      role: getTransferRole,
      timeout: cdk.Duration.seconds(15),
      environment: commonEnvironment,
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // Metrics Function - Analytics and reporting endpoint
    // Timeout: 15s for metrics calculation
    const metricsFunction = new lambda.Function(this, 'MetricsFunction', {
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: 'handlers/metrics_handler.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend')),
      layers: [dependenciesLayer],
      role: metricsRole,
      timeout: cdk.Duration.seconds(15),
      environment: commonEnvironment,
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // Reconciliation Function - Batch reconciliation processing
    // Timeout: 60s for processing large datasets
    const reconciliationFunction = new lambda.Function(this, 'ReconciliationFunction', {
      runtime: lambda.Runtime.PYTHON_3_12,
      handler: 'handlers/run_reconciliation_handler.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend')),
      layers: [dependenciesLayer],
      role: reconciliationRole,
      timeout: cdk.Duration.seconds(60),
      environment: commonEnvironment,
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // API Gateway - Regional REST API with CORS for frontend integration
    // Configured for cross-origin requests from React frontend
    const api = new apigateway.RestApi(this, 'OneBankRailApi', {
      restApiName: 'One Bank Rail API',
      description: 'Cross-territory payments API',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
      endpointConfiguration: {
        types: [apigateway.EndpointType.REGIONAL],
      },
    });

    // API Resources
    const transfersResource = api.root.addResource('transfers');
    transfersResource.addMethod('POST', new apigateway.LambdaIntegration(createTransferFunction));
    
    const transferByIdResource = transfersResource.addResource('{id}');
    transferByIdResource.addMethod('GET', new apigateway.LambdaIntegration(getTransferFunction));

    const metricsResource = api.root.addResource('metrics');
    const metricsSummaryResource = metricsResource.addResource('summary');
    metricsSummaryResource.addMethod('GET', new apigateway.LambdaIntegration(metricsFunction));

    const reconciliationResource = api.root.addResource('reconciliation');
    const reconciliationRunResource = reconciliationResource.addResource('run');
    reconciliationRunResource.addMethod('POST', new apigateway.LambdaIntegration(reconciliationFunction));

    // CORS Configuration - Headers for error responses
    // Ensures frontend can handle API errors properly
    const corsHeaders = {
      'Access-Control-Allow-Origin': "'*'",
      'Access-Control-Allow-Headers': "'Content-Type,Authorization'",
      'Access-Control-Allow-Methods': "'OPTIONS,GET,POST'"
    };

    // Gateway Responses - CORS headers on error responses
    // Required for proper frontend error handling
    new apigateway.GatewayResponse(this, 'Default4xxResponse', {
      restApi: api,
      type: apigateway.ResponseType.DEFAULT_4XX,
      responseHeaders: corsHeaders
    });

    new apigateway.GatewayResponse(this, 'Default5xxResponse', {
      restApi: api,
      type: apigateway.ResponseType.DEFAULT_5XX,
      responseHeaders: corsHeaders
    });

    new apigateway.GatewayResponse(this, 'UnauthorizedResponse', {
      restApi: api,
      type: apigateway.ResponseType.UNAUTHORIZED,
      responseHeaders: corsHeaders
    });

    new apigateway.GatewayResponse(this, 'AccessDeniedResponse', {
      restApi: api,
      type: apigateway.ResponseType.ACCESS_DENIED,
      responseHeaders: corsHeaders
    });

    // CloudFormation Outputs - Key values for deployment and integration
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'EventBusArn', {
      value: eventBus.eventBusArn,
      description: 'EventBridge Bus ARN',
    });

    // DynamoDB Table Name Outputs
    new cdk.CfnOutput(this, 'TransfersTableName', {
      value: transfersTable.tableName,
      description: 'Transfers DynamoDB Table Name',
    });

    new cdk.CfnOutput(this, 'LedgerEntriesTableName', {
      value: ledgerEntriesTable.tableName,
      description: 'Ledger Entries DynamoDB Table Name',
    });

    new cdk.CfnOutput(this, 'TerritoriesTableName', {
      value: territoriesTable.tableName,
      description: 'Territories DynamoDB Table Name',
    });

    new cdk.CfnOutput(this, 'RoutingRulesTableName', {
      value: routingRulesTable.tableName,
      description: 'Routing Rules DynamoDB Table Name',
    });

    new cdk.CfnOutput(this, 'ComplianceRulesTableName', {
      value: complianceRulesTable.tableName,
      description: 'Compliance Rules DynamoDB Table Name',
    });

    new cdk.CfnOutput(this, 'FxRatesTableName', {
      value: fxRatesTable.tableName,
      description: 'FX Rates DynamoDB Table Name',
    });

    new cdk.CfnOutput(this, 'ReconciliationTableName', {
      value: reconciliationTable.tableName,
      description: 'Reconciliation Records DynamoDB Table Name',
    });
  }
}


