export type DocumentStatus =
  | 'queued'
  | 'preprocessing'
  | 'extracting'
  | 'validating'
  | 'ready'
  | 'needs_review'
  | 'approved'
  | 'failed';

export type DocumentSource = 'upload' | 'email' | 'api' | 'scanner';

export interface BoundingBox {
  x: number; // relative 0-1
  y: number; // relative 0-1
  width: number; // relative 0-1
  height: number; // relative 0-1
  page?: number;
}

export interface ExtractedField<T = string | number> {
  value: T;
  confidence: number; // 0.0 - 1.0
  page: number;
  bbox?: BoundingBox;
  isEdited?: boolean;
  originalValue?: T;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit?: string;
  unitPrice: number;
  taxRate?: number;
  taxAmount?: number;
  total: number;
  confidence: number;
  page: number;
  bbox?: BoundingBox;
  isEdited?: boolean;
}

export type FlagSeverity = 'critical' | 'warning' | 'info';

export interface ValidationFlag {
  id: string;
  severity: FlagSeverity;
  type:
    | 'arithmetic_mismatch'
    | 'possible_duplicate'
    | 'low_confidence'
    | 'missing_required_field'
    | 'future_invoice_date'
    | 'tax_rate_unusual'
    | 'po_missing';
  message: string;
  field?: string;
  resolved?: boolean;
  resolutionNote?: string;
}

export interface DocumentHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  user?: string;
  details?: string;
}

export interface DocumentRecord {
  id: string;
  filename: string;
  fileType: 'pdf' | 'jpg' | 'png';
  fileSize: string;
  vendor: {
    id: string;
    name: string;
    address?: string;
    taxId?: string;
    confidence?: number;
  };
  status: DocumentStatus;
  source: DocumentSource;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
  overallConfidence: number; // 0.0 - 1.0

  // Extracted Fields
  invoiceNumber: ExtractedField<string>;
  invoiceDate: ExtractedField<string>;
  dueDate?: ExtractedField<string>;
  poNumber?: ExtractedField<string>;
  currency: string;
  subtotal: ExtractedField<number>;
  tax: ExtractedField<number>;
  discount?: ExtractedField<number>;
  shipping?: ExtractedField<number>;
  total: ExtractedField<number>;

  lineItems: LineItem[];
  flags: ValidationFlag[];
  history: DocumentHistoryEntry[];

  auditor?: string;
  approvedAt?: string;
  scenarioType?:
    | 'clean'
    | 'arithmetic_error'
    | 'duplicate'
    | 'low_confidence'
    | 'multi_page'
    | 'receipt';

  /** Signed page image URLs from backend (API mode). When present, viewer uses real images. */
  pageImages?: {
    pageNumber: number;
    url: string;
    width?: number;
    height?: number;
  }[];
}
