import type { VendorDetailResponseApi, VendorListItemApi } from '@/types/api-responses';
import type { Vendor } from '@/types/vendor';

export function mapVendorListItem(item: VendorListItemApi): Vendor {
  const accuracyPct =
    item.accuracy != null
      ? item.accuracy <= 1
        ? Math.round(item.accuracy * 1000) / 10
        : item.accuracy
      : 0;

  return {
    id: item.id,
    name: item.name,
    category: 'General',
    address: '',
    taxId: item.tax_id || '—',
    contactEmail: '',
    totalInvoices: item.invoice_count,
    averageAccuracy: accuracyPct,
    lastSeen: item.last_invoice_at ? item.last_invoice_at.split('T')[0] : '—',
    openIssues: 0,
    fieldAccuracy: [],
    hints: [],
  };
}

export function mapVendorDetail(detail: VendorDetailResponseApi): Vendor {
  const accuracyRaw = detail.statistics.field_accuracy;
  const accuracyPct =
    accuracyRaw != null
      ? accuracyRaw <= 1
        ? Math.round(accuracyRaw * 1000) / 10
        : accuracyRaw
      : 0;

  return {
    id: detail.vendor.id,
    name: detail.vendor.name,
    category: 'General',
    address: '',
    taxId: detail.vendor.tax_id || '—',
    contactEmail: '',
    totalInvoices: detail.vendor.invoice_count,
    averageAccuracy: accuracyPct,
    lastSeen: detail.vendor.last_invoice_at
      ? detail.vendor.last_invoice_at.split('T')[0]
      : '—',
    openIssues: 0,
    fieldAccuracy: detail.field_accuracy.map((f) => ({
      field: f.field_name,
      accuracy:
        f.accuracy != null
          ? f.accuracy <= 1
            ? Math.round(f.accuracy * 1000) / 10
            : f.accuracy
          : 0,
      sampleCount: f.total_reviewed,
    })),
    hints: detail.hints.map((h) => ({
      id: h.id,
      field: h.field || 'general',
      hint: h.message,
      createdAt: h.created_at ? h.created_at.split('T')[0] : '',
    })),
  };
}
