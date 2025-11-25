import {
  CreateTransferRequest,
  CreateTransferResponse,
  TransferDetails,
  MetricsSummary,
  ReconciliationRequest,
  ReconciliationResponse,
  ApiResponse,
  ApiError,
  API_ENDPOINTS,
  HTTP_STATUS
} from '../types/api';

class ApiClient {
  private baseUrl: string;
  private authToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
  }

  setAuthToken(token: string) {
    this.authToken = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.authToken) {
      headers.Authorization = `Bearer ${this.authToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const responseData = await response.json();

      if (!response.ok) {
        return {
          error: responseData as ApiError,
          status: response.status,
        };
      }

      return {
        data: responseData as T,
        status: response.status,
      };
    } catch (error) {
      return {
        error: {
          error: 'Network Error',
          message: error instanceof Error ? error.message : 'Unknown network error',
          traceId: 'client-error',
        },
        status: 0,
      };
    }
  }

  // POST /transfers
  async createTransfer(request: CreateTransferRequest): Promise<ApiResponse<CreateTransferResponse>> {
    return this.request<CreateTransferResponse>(API_ENDPOINTS.TRANSFERS, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // GET /transfers/{id}
  async getTransfer(transferId: string): Promise<ApiResponse<TransferDetails>> {
    return this.request<TransferDetails>(API_ENDPOINTS.TRANSFER_BY_ID(transferId), {
      method: 'GET',
    });
  }

  // GET /metrics/summary
  async getMetricsSummary(): Promise<ApiResponse<MetricsSummary>> {
    return this.request<MetricsSummary>(API_ENDPOINTS.METRICS_SUMMARY, {
      method: 'GET',
    });
  }

  // POST /reconciliation/run
  async runReconciliation(request: ReconciliationRequest): Promise<ApiResponse<ReconciliationResponse>> {
    return this.request<ReconciliationResponse>(API_ENDPOINTS.RECONCILIATION_RUN, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
}

// Create singleton instance
const apiClient = new ApiClient(
  import.meta.env.VITE_API_BASE_URL || 'https://api.example.com'
);

export default apiClient;