import type {
  BoundingBox,
  DocumentRecord,
  ExtractedField,
  LineItem,
  ValidationFlag,
} from '@/types/document';

export interface LocalFieldObj {
  value?: unknown;
  confidence?: number;
  page_number?: number;
  bbox?: BoundingBox | null;
}

export interface LocalExtractionPayload {
  document_type?: string;
  fields?: Record<string, LocalFieldObj | null>;
  line_items?: Array<Record<string, LocalFieldObj | null>>;
  overall_confidence?: number;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function isValidBbox(b: unknown): b is BoundingBox {
  if (!b || typeof b !== 'object') return false;
  const o = b as Record<string, unknown>;
  const x = Number(o.x);
  const y = Number(o.y);
  const w = Number(o.width);
  const h = Number(o.height);
  if (![x, y, w, h].every((v) => Number.isFinite(v))) return false;
  if (Math.min(x, y, w, h) < 0 || Math.max(x, y, w, h) > 1) return false;
  if (x + w > 1.001 || y + h > 1.001) return false;
  return true;
}

function asStringField(
  obj: LocalFieldObj | null | undefined,
  fallback = ''
): ExtractedField<string> {
  const value =
    obj?.value === null || obj?.value === undefined
      ? fallback
      : String(obj.value);
  return {
    value,
    confidence: clamp01(Number(obj?.confidence ?? (value ? 0.7 : 0.3))),
    page: Math.max(1, Number(obj?.page_number ?? 1) || 1),
    bbox: isValidBbox(obj?.bbox) ? obj!.bbox! : undefined,
  };
}

function asNumberField(
  obj: LocalFieldObj | null | undefined,
  fallback = 0
): ExtractedField<number> {
  const raw = obj?.value;
  let value = fallback;
  if (typeof raw === 'number' && Number.isFinite(raw)) value = raw;
  else if (typeof raw === 'string' && raw.trim()) {
    const n = Number(raw.replace(/[^0-9.\-]/g, ''));
    if (Number.isFinite(n)) value = n;
  }
  return {
    value,
    confidence: clamp01(Number(obj?.confidence ?? (raw != null ? 0.7 : 0.3))),
    page: Math.max(1, Number(obj?.page_number ?? 1) || 1),
    bbox: isValidBbox(obj?.bbox) ? obj!.bbox! : undefined,
  };
}

function fieldNum(obj: LocalFieldObj | null | undefined): number | undefined {
  if (!obj || obj.value == null || obj.value === '') return undefined;
  if (typeof obj.value === 'number' && Number.isFinite(obj.value)) return obj.value;
  if (typeof obj.value === 'string') {
    const n = Number(obj.value.replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function buildFlags(
  docId: string,
  fields: Record<string, LocalFieldObj | null | undefined>,
  lineItems: LineItem[],
  overall: number
): ValidationFlag[] {
  const flags: ValidationFlag[] = [];
  const subtotal = fieldNum(fields.subtotal) ?? 0;
  const tax = fieldNum(fields.tax_amount) ?? 0;
  const discount = fieldNum(fields.discount) ?? 0;
  const shipping = fieldNum(fields.shipping) ?? 0;
  const total = fieldNum(fields.total) ?? 0;
  const lineSum = lineItems.reduce((s, li) => s + (li.total || 0), 0);

  if (lineItems.length > 0 && Math.abs(lineSum - subtotal) > 0.05) {
    flags.push({
      id: `flag_${docId}_arith`,
      severity: 'critical',
      type: 'arithmetic_mismatch',
      field: 'subtotal',
      message: `Line items total $${lineSum.toFixed(2)} but extracted subtotal reads $${subtotal.toFixed(2)}.`,
      resolved: false,
    });
  }

  const expected = subtotal - discount + tax + shipping;
  if (total > 0 && Math.abs(expected - total) > 0.05) {
    flags.push({
      id: `flag_${docId}_total`,
      severity: 'warning',
      type: 'arithmetic_mismatch',
      field: 'total',
      message: `Subtotal − discount + tax + shipping ($${expected.toFixed(2)}) does not match total $${total.toFixed(2)}.`,
      resolved: false,
    });
  }

  if (!fields.invoice_number?.value) {
    flags.push({
      id: `flag_${docId}_inv`,
      severity: 'warning',
      type: 'missing_required_field',
      field: 'invoiceNumber',
      message: 'Invoice / receipt number was not found on the document.',
      resolved: false,
    });
  }

  if (overall < 0.75) {
    flags.push({
      id: `flag_${docId}_conf`,
      severity: 'warning',
      type: 'low_confidence',
      message: `Overall extraction confidence is ${(overall * 100).toFixed(0)}%.`,
      resolved: false,
    });
  }

  return flags;
}

export function mapLocalExtractionToDocument(opts: {
  payload: LocalExtractionPayload;
  filename: string;
  fileType: 'pdf' | 'jpg' | 'png';
  fileSize: string;
  previewUrl?: string;
}): DocumentRecord {
  const { payload, filename, fileType, fileSize, previewUrl } = opts;
  const docId = `doc_local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const fields = payload.fields || {};
  const overall = clamp01(Number(payload.overall_confidence ?? 0.75));

  const vendorName = asStringField(fields.vendor_name, 'Unknown Vendor');
  const currencyField = asStringField(fields.currency, 'USD');

  const lineItems: LineItem[] = (payload.line_items || []).map((item, i) => {
    const desc = asStringField(item.description, `Line ${i + 1}`);
    const qty = fieldNum(item.quantity) ?? 1;
    const unitPrice = fieldNum(item.unit_price) ?? 0;
    const lineTotal = fieldNum(item.line_total) ?? qty * unitPrice;
    const unitVal = item.unit?.value != null ? String(item.unit.value) : undefined;
    return {
      id: `li_${docId}_${i + 1}`,
      description: desc.value,
      quantity: qty,
      unit: unitVal,
      unitPrice,
      taxAmount: fieldNum(item.line_tax),
      total: lineTotal,
      confidence: desc.confidence,
      page: desc.page,
      bbox: desc.bbox,
    };
  });

  const flags = buildFlags(docId, fields, lineItems, overall);
  const needsReview = flags.some((f) => f.severity === 'critical') || overall < 0.8;
  const docType = payload.document_type === 'receipt' ? 'receipt' : 'clean';

  const now = new Date().toISOString();

  return {
    id: docId,
    filename,
    fileType,
    fileSize,
    vendor: {
      id: `vendor_local_${vendorName.value.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 24)}`,
      name: vendorName.value,
      address: fields.vendor_address?.value != null ? String(fields.vendor_address.value) : undefined,
      taxId: fields.vendor_tax_id?.value != null ? String(fields.vendor_tax_id.value) : undefined,
      confidence: vendorName.confidence,
    },
    status: needsReview ? 'needs_review' : 'ready',
    source: 'upload',
    pageCount: 1,
    createdAt: now,
    updatedAt: now,
    overallConfidence: overall,
    invoiceNumber: asStringField(fields.invoice_number, '—'),
    invoiceDate: asStringField(fields.invoice_date, now.slice(0, 10)),
    dueDate: fields.due_date?.value != null ? asStringField(fields.due_date) : undefined,
    poNumber: fields.po_number?.value != null ? asStringField(fields.po_number) : undefined,
    currency: currencyField.value || 'USD',
    subtotal: asNumberField(fields.subtotal, 0),
    tax: asNumberField(fields.tax_amount, 0),
    discount: fields.discount?.value != null ? asNumberField(fields.discount) : undefined,
    shipping: fields.shipping?.value != null ? asNumberField(fields.shipping) : undefined,
    total: asNumberField(fields.total, 0),
    lineItems,
    flags,
    history: [
      {
        id: `h_${docId}`,
        timestamp: now,
        action: 'Uploaded and extracted via local mock + Gemini AI',
      },
    ],
    scenarioType: docType === 'receipt' ? 'receipt' : needsReview ? 'low_confidence' : 'clean',
    pageImages: previewUrl
      ? [{ pageNumber: 1, url: previewUrl }]
      : undefined,
  };
}
