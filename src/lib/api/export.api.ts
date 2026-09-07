import { apiDownload, triggerBlobDownload } from './client';
import { apiGet } from './client';

const BASE = '/api/v1/export';

export interface ExportParams {
  format?: 'csv' | 'xlsx' | 'json';
  status?: string;
  vendor_id?: string;
  date_from?: string;
  date_to?: string;
  document_ids?: string;
  include_line_items?: boolean;
}

export async function downloadExport(params: ExportParams = {}): Promise<void> {
  const { blob, filename } = await apiDownload(BASE, {
    format: params.format ?? 'csv',
    status: params.status ?? 'approved',
    vendor_id: params.vendor_id,
    date_from: params.date_from,
    date_to: params.date_to,
    document_ids: params.document_ids,
    include_line_items: params.include_line_items ?? true,
  });
  triggerBlobDownload(blob, filename);
}

export async function downloadQuickBooksExport(): Promise<void> {
  const { blob, filename } = await apiDownload(`${BASE}/quickbooks`);
  triggerBlobDownload(blob, filename);
}

export async function getQuickBooksPreview() {
  return apiGet(`${BASE}/quickbooks/preview`);
}
