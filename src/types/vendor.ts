export interface VendorExtractionHint {
  id: string;
  field: string;
  hint: string;
  pattern?: string;
  createdAt: string;
}

export interface VendorFieldAccuracy {
  field: string;
  accuracy: number; // 0 - 100
  sampleCount: number;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  address: string;
  taxId: string;
  contactEmail: string;
  totalInvoices: number;
  averageAccuracy: number; // 0 - 100
  lastSeen: string;
  openIssues: number;
  fieldAccuracy: VendorFieldAccuracy[];
  hints: VendorExtractionHint[];
}
