export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  maskedKey: string;
  rawKey?: string; // only shown once upon creation
  environment: 'production' | 'sandbox';
  createdAt: string;
  lastUsedAt: string;
  revoked: boolean;
}

export interface ApiUsageStats {
  requestsToday: number;
  dailyLimit: number;
  averageResponseTimeMs: number;
  errorRatePercentage: number;
}

export interface ApiPlaygroundRequest {
  documentType: 'invoice' | 'receipt' | 'purchase_order';
  ocrEngine: 'default' | 'enhanced';
  validateRules: boolean;
}

export interface ApiPlaygroundResponse {
  status: string;
  document_id: string;
  extracted_at: string;
  processing_time_ms: number;
  vendor: {
    name: string;
    tax_id: string;
    confidence: number;
  };
  invoice_number: string;
  date: string;
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  confidence_score: number;
  flags: Array<{ severity: string; message: string }>;
}
