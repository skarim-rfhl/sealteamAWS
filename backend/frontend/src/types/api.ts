// API Contract Types for One Bank Rail

export interface CreateTransferRequest {
  clientReference: string;
  idempotencyKey: string;
  fromTerritory: string;
  toTerritory: string;
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
}

export interface CreateTransferResponse {
  transferId: string;
  status: TransferStatus;
  idempotencyKey: string;
  traceId: string;
  createdAt: string;
}

export interface TransferDetails {
  transferId: string;
  clientReference: string;
  idempotencyKey: string;
  fromTerritory: string;
  toTerritory: string;
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: string;
  targetAmount: string;
  fxRate: string;
  routeCode: string;
  status: TransferStatus;
  traceId: string;
  createdAt: string;
  updatedAt: string;
  complianceStatus: ComplianceStatus;
}

export interface MetricsSummary {
  totalTransfers: number;
  failedTransfers: number;
  averageLatencyMs: number;
  successRate: number;
  territoryBreakdown: TerritoryBreakdown[];
  currencyBreakdown: CurrencyBreakdown[];
}

export interface TerritoryBreakdown {
  territory: string;
  count: number;
}

export interface CurrencyBreakdown {
  pair: string;
  count: number;
}

export interface ApiError {
  error: string;
  message: string;
  traceId: string;
  details?: Record<string, any>;
  blockedRules?: string[];
}

export interface ReconciliationRequest {
  dateRange: {
    from: string;
    to: string;
  };
}

export interface ReconciliationResponse {
  reconciliationId: string;
  status: string;
  traceId: string;
  startedAt: string;
}

export type TransferStatus = 
  | 'PENDING' 
  | 'PROCESSING' 
  | 'COMPLETED' 
  | 'FAILED' 
  | 'CANCELLED';

export type ComplianceStatus = 
  | 'PASSED' 
  | 'FLAGGED' 
  | 'BLOCKED';

// API Client Response wrapper
export interface ApiResponse<T> {
  data?: T;
  error?: ApiError;
  status: number;
}

// Common API endpoints
export const API_ENDPOINTS = {
  TRANSFERS: '/transfers',
  TRANSFER_BY_ID: (id: string) => `/transfers/${id}`,
  METRICS_SUMMARY: '/metrics/summary',
  RECONCILIATION_RUN: '/reconciliation/run',
} as const;

// HTTP Status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;