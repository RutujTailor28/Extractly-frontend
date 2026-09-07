/**
 * Backend API response types (snake_case), matching Pydantic schemas.
 * Mappers convert these into frontend camelCase domain types.
 */

export interface PaginationMeta {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface DocumentListItemApi {
  id: string;
  filename: string;
  mime_type: string;
  file_size: number | null;
  page_count: number | null;
  status: string;
  source: string;
  created_at: string | null;
  vendor_name: string | null;
  invoice_number: string | null;
  total: number | null;
  overall_confidence: number | null;
  has_flags: boolean;
}

export interface DocumentListResponseApi {
  items: DocumentListItemApi[];
  pagination: PaginationMeta;
}

export interface DocumentUploadItemApi {
  id: string;
  filename: string;
  mime_type: string;
  file_size: number;
  status: string;
  source: string;
  created_at: string | null;
}

export interface DocumentUploadResponseApi {
  message: string;
  successful: number;
  failed: number;
  documents: DocumentUploadItemApi[];
  errors: { filename: string; error: string }[];
}

export interface BoundingBoxApi {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ReviewFieldApi {
  field_name: string;
  value: unknown;
  original_value: unknown;
  corrected_value: unknown;
  confidence: number | null;
  page_number: number | null;
  bbox: BoundingBoxApi | null;
  is_corrected: boolean;
}

export interface ReviewLineItemApi {
  index: number;
  item_id: string | null;
  description: unknown;
  quantity: unknown;
  unit: unknown;
  unit_price: unknown;
  line_tax: unknown;
  line_total: unknown;
}

export interface ReviewValidationFlagApi {
  id: string;
  rule_code: string;
  severity: string;
  message: string;
  resolved: boolean;
  created_at: string | null;
}

export interface ReviewDocumentResponseApi {
  document: {
    id: string;
    filename: string;
    status: string;
    page_count: number | null;
    source: string | null;
    mime_type: string | null;
    approved_at: string | null;
    approved_by: string | null;
  };
  pages: {
    page_number: number;
    image_url: string | null;
    width: number | null;
    height: number | null;
    mime_type: string | null;
  }[];
  extraction: {
    id: string;
    overall_confidence: number | null;
    model: string | null;
    document_type: string | null;
    created_at: string | null;
  };
  fields: ReviewFieldApi[];
  line_items: ReviewLineItemApi[];
  validation: {
    errors: ReviewValidationFlagApi[];
    warnings: ReviewValidationFlagApi[];
    resolved_count: number;
  };
}

export interface DocumentPageResponseApi {
  document_id: string;
  page_number: number;
  mime_type: string;
  width: number | null;
  height: number | null;
  url: string;
  expires_in: number;
  created_at: string | null;
}

export interface ApprovalResponseApi {
  id: string;
  status: string;
  approved_at: string | null;
  approved_by: string | null;
  forced?: boolean;
  resolved_error_count?: number;
}

export interface BulkFieldCorrectionResponseApi {
  document_id: string;
  status: string;
  fields: {
    field_name: string;
    value: unknown;
    original_value: unknown;
    corrected_value: unknown;
    is_corrected: boolean;
    changed: boolean;
  }[];
  validation: Record<string, unknown> | null;
}

export interface LineItemRecalculationResponseApi {
  document_id: string;
  status: string;
  line_items: ReviewLineItemApi[];
  calculated: {
    line_items_subtotal: number | string;
    expected_total: number | string;
  };
  validation: Record<string, unknown> | null;
}

export interface VendorListItemApi {
  id: string;
  name: string;
  tax_id: string | null;
  invoice_count: number;
  accuracy: number | null;
  correction_rate: number | null;
  correction_count: number;
  last_invoice_at: string | null;
  hint_count: number;
}

export interface VendorListResponseApi {
  items: VendorListItemApi[];
  pagination: PaginationMeta;
}

export interface VendorHintApi {
  id: string;
  type: string;
  source: string;
  field: string | null;
  message: string;
  priority: string;
  evidence_count: number;
  value: unknown;
  created_at: string | null;
}

export interface VendorDetailResponseApi {
  vendor: {
    id: string;
    name: string;
    tax_id: string | null;
    invoice_count: number;
    last_invoice_at: string | null;
    created_at: string | null;
    updated_at: string | null;
  };
  statistics: {
    invoice_count: number;
    documents_reviewed: number;
    field_accuracy: number | null;
    correction_rate: number | null;
    correction_count: number;
    hint_count: number;
  };
  field_accuracy: {
    field_name: string;
    accuracy: number | null;
    correction_rate: number | null;
    total_reviewed: number;
    corrected: number;
  }[];
  recent_documents: {
    id: string;
    filename: string;
    status: string;
    created_at: string | null;
  }[];
  hints: VendorHintApi[];
}

export interface AnalyticsOverviewApi {
  period: { days: number };
  documents: {
    total: number;
    approved: number;
    needs_review: number;
    failed: number;
    ready: number;
    processing: number;
  };
  processing: {
    average_latency_ms: number | null;
    average_confidence: number | null;
    average_cost_usd: number | null;
    total_cost_usd: number | null;
  };
  review: {
    documents_reviewed: number;
    total_corrections: number;
    average_corrections_per_document: number | null;
    documents_requiring_review: number;
  };
  quality: {
    accuracy: number | null;
    correction_rate: number | null;
    review_coverage: number | null;
  };
}

export interface AccuracyAnalyticsApi {
  period: { days: number };
  summary: {
    accuracy: number | null;
    correction_rate: number | null;
    coverage: number | null;
    fields_analyzed: number;
    fields_corrected: number;
    fields_unchanged: number;
    unknown_fields: number;
  };
  by_field: {
    field_name: string;
    accuracy: number | null;
    correction_rate: number | null;
    samples: number;
  }[];
  by_vendor: Record<string, unknown>[];
  trend: { date: string; value: number | null }[];
}

export interface TrendAnalyticsApi {
  metric: string;
  group_by: string;
  data: { date: string; value: number | null }[];
}

export interface ApiKeyCreateResponseApi {
  id: string;
  label: string;
  api_key: string;
  prefix: string;
  rate_limit: number;
  created_at: string | null;
}

export interface ApiKeyListItemApi {
  id: string;
  label: string;
  prefix: string | null;
  rate_limit: number;
  last_used_at: string | null;
  request_count: number;
  revoked_at: string | null;
  created_at: string | null;
}

export interface ApiUsageResponseApi {
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  rate_limited_requests: number;
  average_latency_ms: number | null;
  requests_by_day: { date: string; count: number }[];
  requests_by_endpoint: { endpoint: string; count: number }[];
}

export interface ExtractionJobAcceptedApi {
  status: string;
  job_id: string;
  document_id: string;
  status_url: string;
  webhook: { url: string; signing_secret: string } | null;
}

export interface ExtractionCompletedApi {
  status: 'completed';
  job_id: string;
  document_id: string;
  result: {
    vendor: { name: string | null; address: string | null; tax_id: string | null };
    invoice: {
      number: string | null;
      date: string | null;
      due_date: string | null;
      po_number: string | null;
    };
    amounts: {
      currency: string | null;
      subtotal: string | null;
      tax_amount: string | null;
      discount: string | null;
      shipping: string | null;
      total: string | null;
    };
    line_items: {
      description: string | null;
      quantity: number | null;
      unit: string | null;
      unit_price: string | null;
      line_tax: string | null;
      line_total: string | null;
    }[];
  };
  metadata: {
    overall_confidence: number | null;
    fields: {
      field_name: string;
      confidence: number | null;
      page_number: number | null;
      bbox: BoundingBoxApi | null;
    }[];
  } | null;
  webhook: { url: string; signing_secret: string } | null;
}

export interface ExtractionJobStatusApi {
  job_id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  document_id: string;
  created_at: string | null;
  result: ExtractionCompletedApi['result'] | null;
  metadata: ExtractionCompletedApi['metadata'];
  error: { code: string; message: string } | null;
  webhook: { url: string; signing_secret: string } | null;
}

export interface IntegrationPreviewApi {
  provider: string;
  document_id: string;
  ready: boolean;
  payload: Record<string, unknown>;
}

export interface IntegrationSendResponseApi {
  success: boolean;
  provider: string;
  document_id: string;
  external_reference: string | null;
  message: string;
  sent_at: string | null;
  already_sent: boolean;
}

export interface IntegrationHistoryApi {
  document_id: string;
  integrations: {
    id: string;
    provider: string;
    status: string;
    external_reference: string | null;
    error_message: string | null;
    created_at: string | null;
  }[];
}

export interface ReviewHistoryApi {
  document_id: string;
  history: {
    id: string;
    type: string;
    field_name: string | null;
    line_item_index: number | null;
    original_value: unknown;
    corrected_value: unknown;
    corrected_by: string | null;
    created_at: string | null;
  }[];
}

export interface ValidationRulesApi {
  rules: {
    rule_code: string;
    enabled: boolean;
    config: Record<string, unknown> | null;
    name?: string;
    description?: string;
    severity?: string;
  }[];
}

export interface DocumentListParams {
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  vendor?: string;
  date_from?: string;
  date_to?: string;
  flagged?: boolean;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}
