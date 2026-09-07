import { ApiKey, ApiUsageStats, ApiPlaygroundResponse } from '../types/api';

export const INITIAL_API_KEYS: ApiKey[] = [
  {
    id: 'key_prod_01',
    name: 'Production Ingestion Service',
    keyPrefix: 'ex_live_',
    maskedKey: 'ex_live_••••••••••••4821',
    environment: 'production',
    createdAt: '2026-08-01',
    lastUsedAt: '12 minutes ago',
    revoked: false
  },
  {
    id: 'key_staging_02',
    name: 'Staging CI/CD Pipeline',
    keyPrefix: 'ex_test_',
    maskedKey: 'ex_test_••••••••••••9904',
    environment: 'sandbox',
    createdAt: '2026-08-15',
    lastUsedAt: '3 hours ago',
    revoked: false
  },
  {
    id: 'key_dev_03',
    name: 'Local Dev Integration',
    keyPrefix: 'ex_test_',
    maskedKey: 'ex_test_••••••••••••1128',
    environment: 'sandbox',
    createdAt: '2026-07-20',
    lastUsedAt: '2 days ago',
    revoked: true
  }
];

export const INITIAL_API_USAGE: ApiUsageStats = {
  requestsToday: 1240,
  dailyLimit: 10000,
  averageResponseTimeMs: 1840,
  errorRatePercentage: 0.42
};

export const SAMPLE_PLAYGROUND_RESPONSES: Record<string, ApiPlaygroundResponse> = {
  invoice: {
    status: 'completed',
    document_id: 'doc_1024',
    extracted_at: '2026-09-02T22:15:00Z',
    processing_time_ms: 1820,
    vendor: {
      name: 'Acme Office Supplies',
      tax_id: 'XX-XXXXX4921',
      confidence: 0.99
    },
    invoice_number: 'INV-2041',
    date: '2026-09-01',
    subtotal: 1240.0,
    tax: 86.8,
    total: 1326.8,
    currency: 'USD',
    confidence_score: 0.97,
    flags: []
  },
  receipt: {
    status: 'completed',
    document_id: 'doc_1025',
    extracted_at: '2026-09-02T22:16:30Z',
    processing_time_ms: 1410,
    vendor: {
      name: 'Apex Courier & Freight',
      tax_id: 'XX-XXXXX6633',
      confidence: 0.88
    },
    invoice_number: 'REC-4091',
    date: '2026-08-28',
    subtotal: 145.5,
    tax: 11.64,
    total: 157.14,
    currency: 'USD',
    confidence_score: 0.84,
    flags: [{ severity: 'warning', message: 'Thermal paper low contrast text' }]
  },
  purchase_order: {
    status: 'completed',
    document_id: 'doc_1026',
    extracted_at: '2026-09-02T22:18:10Z',
    processing_time_ms: 2150,
    vendor: {
      name: 'Northstar Industrial',
      tax_id: 'XX-XXXXX9910',
      confidence: 0.95
    },
    invoice_number: 'PO-9912',
    date: '2026-08-30',
    subtotal: 3840.0,
    tax: 268.8,
    total: 4108.8,
    currency: 'USD',
    confidence_score: 0.93,
    flags: []
  }
};
