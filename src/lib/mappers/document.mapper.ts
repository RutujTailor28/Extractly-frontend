/**
 * Maps backend snake_case review/list payloads → frontend camelCase DocumentRecord.
 */

import type {
  DocumentListItemApi,
  ReviewDocumentResponseApi,
  ReviewFieldApi,
  ReviewLineItemApi,
  ReviewValidationFlagApi,
} from '@/types/api-responses';
import type {
  BoundingBox,
  DocumentRecord,
  DocumentSource,
  DocumentStatus,
  ExtractedField,
  LineItem,
  ValidationFlag,
  FlagSeverity,
} from '@/types/document';

/** Frontend field key → backend field_name */
export const FRONTEND_TO_BACKEND_FIELD: Record<string, string> = {
  vendorName: 'vendor_name',
  invoiceNumber: 'invoice_number',
  invoiceDate: 'invoice_date',
  dueDate: 'due_date',
  poNumber: 'po_number',
  currency: 'currency',
  subtotal: 'subtotal',
  tax: 'tax_amount',
  discount: 'discount',
  shipping: 'shipping',
  total: 'total',
};

export const BACKEND_TO_FRONTEND_FIELD: Record<string, string> = Object.fromEntries(
  Object.entries(FRONTEND_TO_BACKEND_FIELD).map(([k, v]) => [v, k])
);

function asString(v: unknown, fallback = ''): string {
  if (v === null || v === undefined) return fallback;
  return String(v);
}

function asNumber(v: unknown, fallback = 0): number {
  if (typeof v === 'number' && !Number.isNaN(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    if (!Number.isNaN(n)) return n;
  }
  return fallback;
}

function fieldMap(fields: ReviewFieldApi[]): Map<string, ReviewFieldApi> {
  const m = new Map<string, ReviewFieldApi>();
  fields.forEach((f) => m.set(f.field_name, f));
  return m;
}

function toExtractedString(f?: ReviewFieldApi): ExtractedField<string> {
  if (!f) {
    return { value: '', confidence: 0, page: 1 };
  }
  const value = asString(f.corrected_value ?? f.value);
  return {
    value,
    confidence: f.confidence ?? 0,
    page: f.page_number ?? 1,
    bbox: f.bbox
      ? {
          x: f.bbox.x,
          y: f.bbox.y,
          width: f.bbox.width,
          height: f.bbox.height,
          page: f.page_number ?? 1,
        }
      : undefined,
    isEdited: f.is_corrected,
    originalValue: f.original_value != null ? asString(f.original_value) : undefined,
  };
}

function toExtractedNumber(f?: ReviewFieldApi): ExtractedField<number> {
  if (!f) {
    return { value: 0, confidence: 0, page: 1 };
  }
  const value = asNumber(f.corrected_value ?? f.value);
  return {
    value,
    confidence: f.confidence ?? 0,
    page: f.page_number ?? 1,
    bbox: f.bbox
      ? {
          x: f.bbox.x,
          y: f.bbox.y,
          width: f.bbox.width,
          height: f.bbox.height,
          page: f.page_number ?? 1,
        }
      : undefined,
    isEdited: f.is_corrected,
    originalValue: f.original_value != null ? asNumber(f.original_value) : undefined,
  };
}

function lineItemValue(v: unknown): unknown {
  if (v && typeof v === 'object' && 'value' in (v as object)) {
    return (v as { value: unknown }).value;
  }
  return v;
}

function mapLineItems(items: ReviewLineItemApi[]): LineItem[] {
  return items.map((item, i) => {
    const confObj = item.description;
    let confidence = 0.9;
    let page = 1;
    let bbox: BoundingBox | undefined;
    if (confObj && typeof confObj === 'object' && 'confidence' in (confObj as object)) {
      const ef = confObj as { confidence?: number; page_number?: number; bbox?: BoundingBox };
      confidence = ef.confidence ?? 0.9;
      page = ef.page_number ?? 1;
      bbox = ef.bbox ?? undefined;
    }

    return {
      id: item.item_id || `li_${i}`,
      description: asString(lineItemValue(item.description)),
      quantity: asNumber(lineItemValue(item.quantity), 1),
      unit: asString(lineItemValue(item.unit)) || undefined,
      unitPrice: asNumber(lineItemValue(item.unit_price)),
      taxAmount: asNumber(lineItemValue(item.line_tax)),
      total: asNumber(lineItemValue(item.line_total)),
      confidence,
      page,
      bbox,
    };
  });
}

const RULE_TO_FLAG_TYPE: Record<string, ValidationFlag['type']> = {
  LINE_ITEMS_SUBTOTAL_MISMATCH: 'arithmetic_mismatch',
  TOTAL_MISMATCH: 'arithmetic_mismatch',
  DUPLICATE_INVOICE: 'possible_duplicate',
  POSSIBLE_NEAR_DUPLICATE: 'possible_duplicate',
  LOW_CONFIDENCE_FIELD: 'low_confidence',
  REQUIRED_FIELD_MISSING: 'missing_required_field',
  INVOICE_DATE_IN_FUTURE: 'future_invoice_date',
  DUE_DATE_BEFORE_INVOICE_DATE: 'future_invoice_date',
  UNUSUAL_TAX_RATE: 'tax_rate_unusual',
};

function mapSeverity(s: string): FlagSeverity {
  if (s === 'error' || s === 'critical') return 'critical';
  if (s === 'warning') return 'warning';
  return 'info';
}

function mapFlags(flags: ReviewValidationFlagApi[]): ValidationFlag[] {
  return flags.map((f) => ({
    id: f.id,
    severity: mapSeverity(f.severity),
    type: RULE_TO_FLAG_TYPE[f.rule_code] || 'missing_required_field',
    message: f.message,
    resolved: f.resolved,
  }));
}

function mimeToFileType(mime: string | null | undefined, filename: string): DocumentRecord['fileType'] {
  const m = (mime || '').toLowerCase();
  const ext = filename.split('.').pop()?.toLowerCase();
  if (m.includes('png') || ext === 'png') return 'png';
  if (m.includes('jpeg') || m.includes('jpg') || ext === 'jpg' || ext === 'jpeg') return 'jpg';
  return 'pdf';
}

function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function emptyField<T extends string | number>(fallback: T): ExtractedField<T> {
  return { value: fallback, confidence: 0, page: 1 };
}

/** Map list item → lightweight DocumentRecord for inbox/tables. */
export function mapListItemToDocument(item: DocumentListItemApi): DocumentRecord {
  const now = item.created_at || new Date().toISOString();
  return {
    id: item.id,
    filename: item.filename,
    fileType: mimeToFileType(item.mime_type, item.filename),
    fileSize: formatFileSize(item.file_size),
    vendor: {
      id: 'unknown',
      name: item.vendor_name || 'Unknown vendor',
    },
    status: (item.status as DocumentStatus) || 'queued',
    source: (item.source as DocumentSource) || 'upload',
    pageCount: item.page_count || 1,
    createdAt: now,
    updatedAt: now,
    overallConfidence: item.overall_confidence ?? 0,
    invoiceNumber: {
      value: item.invoice_number || '',
      confidence: item.overall_confidence ?? 0,
      page: 1,
    },
    invoiceDate: emptyField(''),
    currency: 'USD',
    subtotal: emptyField(0),
    tax: emptyField(0),
    total: {
      value: item.total ?? 0,
      confidence: item.overall_confidence ?? 0,
      page: 1,
    },
    lineItems: [],
    flags: item.has_flags
      ? [
          {
            id: `flag_${item.id}`,
            severity: 'warning',
            type: 'low_confidence',
            message: 'Document has validation flags',
            resolved: false,
          },
        ]
      : [],
    history: [],
  };
}

/** Map full review payload → DocumentRecord used by Review workspace. */
export function mapReviewToDocument(review: ReviewDocumentResponseApi): DocumentRecord {
  const fields = fieldMap(review.fields);
  const allFlags = [
    ...mapFlags(review.validation.errors),
    ...mapFlags(review.validation.warnings),
  ];

  const vendorName = toExtractedString(fields.get('vendor_name'));
  const vendorAddress = toExtractedString(fields.get('vendor_address'));
  const vendorTaxId = toExtractedString(fields.get('vendor_tax_id'));

  return {
    id: review.document.id,
    filename: review.document.filename,
    fileType: mimeToFileType(review.document.mime_type, review.document.filename),
    fileSize: '—',
    vendor: {
      id: 'vendor_api',
      name: vendorName.value || 'Unknown vendor',
      address: vendorAddress.value || undefined,
      taxId: vendorTaxId.value || undefined,
      confidence: vendorName.confidence,
    },
    status: (review.document.status as DocumentStatus) || 'needs_review',
    source: (review.document.source as DocumentSource) || 'upload',
    pageCount: review.document.page_count || review.pages.length || 1,
    createdAt: review.extraction.created_at || new Date().toISOString(),
    updatedAt: review.extraction.created_at || new Date().toISOString(),
    overallConfidence: review.extraction.overall_confidence ?? 0,
    invoiceNumber: toExtractedString(fields.get('invoice_number')),
    invoiceDate: toExtractedString(fields.get('invoice_date')),
    dueDate: fields.get('due_date') ? toExtractedString(fields.get('due_date')) : undefined,
    poNumber: fields.get('po_number') ? toExtractedString(fields.get('po_number')) : undefined,
    currency: asString(fields.get('currency')?.value, 'USD') || 'USD',
    subtotal: toExtractedNumber(fields.get('subtotal')),
    tax: toExtractedNumber(fields.get('tax_amount')),
    discount: fields.get('discount') ? toExtractedNumber(fields.get('discount')) : undefined,
    shipping: fields.get('shipping') ? toExtractedNumber(fields.get('shipping')) : undefined,
    total: toExtractedNumber(fields.get('total')),
    lineItems: mapLineItems(review.line_items),
    flags: allFlags,
    history: [],
    auditor: review.document.approved_by || undefined,
    approvedAt: review.document.approved_at || undefined,
    pageImages: review.pages
      .filter((p) => p.image_url)
      .map((p) => ({
        pageNumber: p.page_number,
        url: p.image_url as string,
        width: p.width ?? undefined,
        height: p.height ?? undefined,
      })),
  };
}

export function mapHistoryToEntries(
  history: {
    id: string;
    type: string;
    field_name: string | null;
    corrected_by: string | null;
    created_at: string | null;
    original_value: unknown;
    corrected_value: unknown;
  }[]
): DocumentRecord['history'] {
  return history.map((h) => ({
    id: h.id,
    timestamp: h.created_at || new Date().toISOString(),
    action: h.type.replace(/_/g, ' '),
    user: h.corrected_by || undefined,
    details:
      h.field_name != null
        ? `${h.field_name}: ${asString(h.original_value)} → ${asString(h.corrected_value)}`
        : undefined,
  }));
}
