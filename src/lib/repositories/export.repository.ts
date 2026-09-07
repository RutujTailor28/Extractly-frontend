import { APP_CONFIG } from '@/config/app.config';
import * as exportApi from '@/lib/api/export.api';
import type { ExportParams } from '@/lib/api/export.api';
import type { DocumentRecord } from '@/types/document';

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function mockDownloadJson(docs: DocumentRecord[], filename: string) {
  const dataStr =
    'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(docs, null, 2));
  const a = document.createElement('a');
  a.href = dataStr;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function mockDownloadCsv(docs: DocumentRecord[], filename: string) {
  const headers = [
    'ID',
    'Filename',
    'Vendor',
    'InvoiceNumber',
    'Date',
    'Total',
    'Currency',
    'Status',
    'Confidence',
  ];
  const rows = docs.map((d) => [
    d.id,
    d.filename,
    `"${d.vendor.name}"`,
    d.invoiceNumber.value,
    d.invoiceDate.value,
    d.total.value,
    d.currency,
    d.status,
    (d.overallConfidence * 100).toFixed(1),
  ]);
  const csv =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const a = document.createElement('a');
  a.href = encodeURI(csv);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export const exportRepository = {
  async exportDocuments(
    params: ExportParams,
    mockDocs: DocumentRecord[] = []
  ): Promise<void> {
    if (!APP_CONFIG.USE_API) {
      await delay(200);
      const format = params.format ?? 'csv';
      if (format === 'json') {
        mockDownloadJson(mockDocs, `extractly-documents-${Date.now()}.json`);
      } else {
        mockDownloadCsv(mockDocs, `extractly-documents-${Date.now()}.csv`);
      }
      return;
    }
    await exportApi.downloadExport(params);
  },

  async exportQuickBooks(): Promise<void> {
    if (!APP_CONFIG.USE_API) {
      await delay(200);
      mockDownloadCsv([], `extractly-quickbooks-${Date.now()}.csv`);
      return;
    }
    await exportApi.downloadQuickBooksExport();
  },

  async getQuickBooksPreview() {
    if (!APP_CONFIG.USE_API) {
      return {
        document_count: 0,
        row_count: 0,
        columns: ['DocNumber', 'Vendor', 'TxnDate', 'TotalAmt'],
        rows: [],
      };
    }
    return exportApi.getQuickBooksPreview();
  },
};
