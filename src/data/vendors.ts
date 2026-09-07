import { Vendor } from '../types/vendor';

export const INITIAL_VENDORS: Vendor[] = [
  {
    id: 'vendor_001',
    name: 'Acme Office Supplies',
    category: 'Office & Facilities',
    address: '742 Evergreen Terrace, Springfield, OR 97477',
    taxId: 'XX-XXXXX4921',
    contactEmail: 'billing@acmesupplies.com',
    totalInvoices: 42,
    averageAccuracy: 96.4,
    lastSeen: 'Today at 10:24 AM',
    openIssues: 1,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 99.2, sampleCount: 42 },
      { field: 'Invoice Number', accuracy: 94.1, sampleCount: 42 },
      { field: 'Invoice Date', accuracy: 98.5, sampleCount: 42 },
      { field: 'Subtotal', accuracy: 87.4, sampleCount: 42 },
      { field: 'Tax Amount', accuracy: 91.0, sampleCount: 42 },
      { field: 'Grand Total', accuracy: 99.0, sampleCount: 42 },
      { field: 'Line Items', accuracy: 89.2, sampleCount: 168 }
    ],
    hints: [
      {
        id: 'hint_01',
        field: 'Invoice Number',
        hint: 'Invoice number usually appears in the upper-right section under "INVOICE".',
        pattern: 'INV-\\d{4}',
        createdAt: '2026-08-15'
      },
      {
        id: 'hint_02',
        field: 'Tax Amount',
        hint: 'State sales tax is listed on line labeled "State Tax (7%)".',
        pattern: '\\$\\d+\\.\\d{2}',
        createdAt: '2026-08-20'
      }
    ]
  },
  {
    id: 'vendor_002',
    name: 'Global Logistics Inc.',
    category: 'Shipping & Freight',
    address: '100 Terminal Island Blvd, Long Beach, CA 90802',
    taxId: 'XX-XXXXX8812',
    contactEmail: 'ar@globallogistics.io',
    totalInvoices: 38,
    averageAccuracy: 97.8,
    lastSeen: 'Yesterday',
    openIssues: 0,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 99.8, sampleCount: 38 },
      { field: 'Invoice Number', accuracy: 98.2, sampleCount: 38 },
      { field: 'Invoice Date', accuracy: 99.0, sampleCount: 38 },
      { field: 'Subtotal', accuracy: 96.5, sampleCount: 38 },
      { field: 'Tax Amount', accuracy: 95.0, sampleCount: 38 },
      { field: 'Grand Total', accuracy: 99.5, sampleCount: 38 },
      { field: 'Line Items', accuracy: 94.1, sampleCount: 114 }
    ],
    hints: [
      {
        id: 'hint_03',
        field: 'Bill of Lading',
        hint: 'BOL number maps to PO Number field in the review form.',
        pattern: 'BOL-[A-Z0-9]+',
        createdAt: '2026-08-10'
      }
    ]
  },
  {
    id: 'vendor_003',
    name: 'Vertex Technologies',
    category: 'Software & Cloud',
    address: '500 Howard St, Suite 400, San Francisco, CA 94105',
    taxId: 'XX-XXXXX3301',
    contactEmail: 'invoices@vertextech.dev',
    totalInvoices: 29,
    averageAccuracy: 91.2,
    lastSeen: '2 days ago',
    openIssues: 2,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 98.0, sampleCount: 29 },
      { field: 'Invoice Number', accuracy: 91.4, sampleCount: 29 },
      { field: 'Invoice Date', accuracy: 95.0, sampleCount: 29 },
      { field: 'Subtotal', accuracy: 81.2, sampleCount: 29 },
      { field: 'Tax Amount', accuracy: 88.0, sampleCount: 29 },
      { field: 'Grand Total', accuracy: 96.0, sampleCount: 29 },
      { field: 'Line Items', accuracy: 82.5, sampleCount: 95 }
    ],
    hints: [
      {
        id: 'hint_04',
        field: 'Subtotal',
        hint: 'Subscription tiers have tiered discounts that may affect subtotal calculation.',
        createdAt: '2026-08-25'
      }
    ]
  },
  {
    id: 'vendor_004',
    name: 'Northstar Industrial',
    category: 'Hardware & Machinery',
    address: '1400 Industrial Pkwy, Cleveland, OH 44135',
    taxId: 'XX-XXXXX9910',
    contactEmail: 'accounts@northstar-ind.com',
    totalInvoices: 24,
    averageAccuracy: 94.8,
    lastSeen: '3 days ago',
    openIssues: 1,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 97.5, sampleCount: 24 },
      { field: 'Invoice Number', accuracy: 95.0, sampleCount: 24 },
      { field: 'Invoice Date', accuracy: 98.0, sampleCount: 24 },
      { field: 'Subtotal', accuracy: 91.0, sampleCount: 24 },
      { field: 'Tax Amount', accuracy: 93.0, sampleCount: 24 },
      { field: 'Grand Total', accuracy: 98.0, sampleCount: 24 },
      { field: 'Line Items', accuracy: 89.0, sampleCount: 88 }
    ],
    hints: []
  },
  {
    id: 'vendor_005',
    name: 'BluePeak Consulting',
    category: 'Professional Services',
    address: '1201 3rd Ave, Seattle, WA 98101',
    taxId: 'XX-XXXXX5521',
    contactEmail: 'finance@bluepeak.co',
    totalInvoices: 18,
    averageAccuracy: 95.2,
    lastSeen: '4 days ago',
    openIssues: 1,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 99.0, sampleCount: 18 },
      { field: 'Invoice Number', accuracy: 96.0, sampleCount: 18 },
      { field: 'Invoice Date', accuracy: 97.0, sampleCount: 18 },
      { field: 'Subtotal', accuracy: 92.0, sampleCount: 18 },
      { field: 'Tax Amount', accuracy: 94.0, sampleCount: 18 },
      { field: 'Grand Total', accuracy: 98.5, sampleCount: 18 },
      { field: 'Line Items', accuracy: 91.0, sampleCount: 54 }
    ],
    hints: [
      {
        id: 'hint_05',
        field: 'PO Number',
        hint: 'Client Engagement Code corresponds to PO field.',
        pattern: 'ENG-\\d{4}',
        createdAt: '2026-07-30'
      }
    ]
  },
  {
    id: 'vendor_006',
    name: 'Horizon Manufacturing',
    category: 'Raw Materials & Parts',
    address: '8800 Commerce Way, Detroit, MI 48226',
    taxId: 'XX-XXXXX7744',
    contactEmail: 'invoicing@horizonmfg.net',
    totalInvoices: 31,
    averageAccuracy: 93.5,
    lastSeen: 'Sep 01, 2026',
    openIssues: 1,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 96.0, sampleCount: 31 },
      { field: 'Invoice Number', accuracy: 94.0, sampleCount: 31 },
      { field: 'Invoice Date', accuracy: 97.0, sampleCount: 31 },
      { field: 'Subtotal', accuracy: 88.0, sampleCount: 31 },
      { field: 'Tax Amount', accuracy: 89.0, sampleCount: 31 },
      { field: 'Grand Total', accuracy: 96.5, sampleCount: 31 },
      { field: 'Line Items', accuracy: 86.0, sampleCount: 140 }
    ],
    hints: [
      {
        id: 'hint_06',
        field: 'Multi-Page Totals',
        hint: 'Line items span multiple pages. Grand total appears on the final page.',
        createdAt: '2026-08-01'
      }
    ]
  },
  {
    id: 'vendor_007',
    name: 'CloudCore Systems',
    category: 'IT Infrastructure',
    address: '2500 CityGate Dr, Columbus, OH 43219',
    taxId: 'XX-XXXXX1190',
    contactEmail: 'billing@cloudcore.io',
    totalInvoices: 22,
    averageAccuracy: 98.9,
    lastSeen: 'Aug 30, 2026',
    openIssues: 0,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 100.0, sampleCount: 22 },
      { field: 'Invoice Number', accuracy: 99.0, sampleCount: 22 },
      { field: 'Invoice Date', accuracy: 100.0, sampleCount: 22 },
      { field: 'Subtotal', accuracy: 97.5, sampleCount: 22 },
      { field: 'Tax Amount', accuracy: 98.0, sampleCount: 22 },
      { field: 'Grand Total', accuracy: 100.0, sampleCount: 22 },
      { field: 'Line Items', accuracy: 96.0, sampleCount: 66 }
    ],
    hints: []
  },
  {
    id: 'vendor_008',
    name: 'Apex Courier & Freight',
    category: 'Logistics & Delivery',
    address: '410 Airport Way, Memphis, TN 38118',
    taxId: 'XX-XXXXX6633',
    contactEmail: 'dispatch@apexcourier.com',
    totalInvoices: 19,
    averageAccuracy: 88.6,
    lastSeen: 'Aug 29, 2026',
    openIssues: 1,
    fieldAccuracy: [
      { field: 'Vendor Name', accuracy: 91.0, sampleCount: 19 },
      { field: 'Invoice Number', accuracy: 89.0, sampleCount: 19 },
      { field: 'Invoice Date', accuracy: 93.0, sampleCount: 19 },
      { field: 'Subtotal', accuracy: 82.0, sampleCount: 19 },
      { field: 'Tax Amount', accuracy: 84.0, sampleCount: 19 },
      { field: 'Grand Total', accuracy: 92.0, sampleCount: 19 },
      { field: 'Line Items', accuracy: 78.0, sampleCount: 45 }
    ],
    hints: [
      {
        id: 'hint_07',
        field: 'Thermal Receipts',
        hint: 'Often submits thermal driver slips; check bottom right for total sum.',
        createdAt: '2026-08-18'
      }
    ]
  }
];
