/**
 * @file transfers.ts - Transfer service for One Bank Rail
 * @purpose Type-safe service for creating transfers
 */

// ============================================================================
// TYPES
// ============================================================================

export type CreateTransferRequest = {
  clientReference: string;
  idempotencyKey: string;
  fromTerritory: string;
  toTerritory: string;
  sourceCurrency: string;
  targetCurrency: string;
  sourceAmount: number;
};

export type CreateTransferResponse = {
  transferId: string;
  status: string;
  idempotencyKey: string;
  traceId: string;
  createdAt: string;
};

// ============================================================================
// SERVICE
// ============================================================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL!;

/**
 * Create a new transfer
 * @param payload - Transfer request data
 * @returns Promise with transfer response
 * @throws Error if request fails
 */
export async function createTransfer(
  payload: CreateTransferRequest
): Promise<CreateTransferResponse> {
  const res = await fetch(`${API_BASE_URL}/transfers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // "x-api-key": import.meta.env.VITE_API_KEY ?? "", // only if you later enable API keys
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    // Try to surface backend message for demo
    let message = `Failed to create transfer (HTTP ${res.status})`;
    try {
      const data = await res.json();
      if (data.message) message = data.message;
    } catch {
      // ignore parse error, keep default
    }
    throw new Error(message);
  }

  return res.json();
}

