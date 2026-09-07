import { DocumentRecord } from '../types/document';

export const INITIAL_DOCUMENTS: DocumentRecord[] = [
  // Scenario 1: Clean Invoice
  {
    id: 'doc_001',
    filename: 'acme-office-supplies-sept-2026.pdf',
    fileType: 'pdf',
    fileSize: '1.4 MB',
    vendor: {
      id: 'vendor_001',
      name: 'Acme Office Supplies',
      address: '742 Evergreen Terrace, Springfield, OR 97477',
      taxId: 'XX-XXXXX4921',
      confidence: 0.99
    },
    status: 'ready',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-02T10:14:00Z',
    updatedAt: '2026-09-02T10:14:12Z',
    overallConfidence: 0.98,
    invoiceNumber: {
      value: 'INV-2041',
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-09-01',
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    dueDate: {
      value: '2026-10-01',
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.65, y: 0.21, width: 0.26, height: 0.035 }
    },
    poNumber: {
      value: 'PO-88410',
      confidence: 0.96,
      page: 1,
      bbox: { x: 0.65, y: 0.25, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 1240.0,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.69, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 86.8,
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.68, y: 0.73, width: 0.24, height: 0.035 }
    },
    discount: {
      value: 0.0,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.77, width: 0.24, height: 0.035 }
    },
    shipping: {
      value: 0.0,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.81, width: 0.24, height: 0.035 }
    },
    total: {
      value: 1326.8,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.86, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_001_1',
        description: 'Ergonomic Mesh Task Chair (Black)',
        quantity: 2,
        unit: 'ea',
        unitPrice: 320.0,
        taxAmount: 44.8,
        total: 640.0,
        confidence: 0.98,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_001_2',
        description: 'Electric Standing Desk Converter 36"',
        quantity: 1,
        unit: 'ea',
        unitPrice: 420.0,
        taxAmount: 29.4,
        total: 420.0,
        confidence: 0.97,
        page: 1,
        bbox: { x: 0.08, y: 0.44, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_001_3',
        description: 'Heavy Duty Dual Monitor Arm Clamp',
        quantity: 2,
        unit: 'ea',
        unitPrice: 90.0,
        taxAmount: 12.6,
        total: 180.0,
        confidence: 0.98,
        page: 1,
        bbox: { x: 0.08, y: 0.50, width: 0.84, height: 0.045 }
      }
    ],
    flags: [],
    history: [
      { id: 'h_1', timestamp: '2026-09-02T10:14:00Z', action: 'Document uploaded via web portal', user: 'Alex Morgan' },
      { id: 'h_2', timestamp: '2026-09-02T10:14:06Z', action: 'Optical Character Recognition completed', details: 'Engine: Enterprise OCR v3.4' },
      { id: 'h_3', timestamp: '2026-09-02T10:14:12Z', action: 'Validation rules passed with 0 flags' }
    ],
    scenarioType: 'clean'
  },

  // Scenario 2: Arithmetic Validation Error (Needs Review)
  {
    id: 'doc_002',
    filename: 'vertex-tech-solutions-inv8821.pdf',
    fileType: 'pdf',
    fileSize: '890 KB',
    vendor: {
      id: 'vendor_003',
      name: 'Vertex Technologies',
      address: '500 Howard St, Suite 400, San Francisco, CA 94105',
      taxId: 'XX-XXXXX3301',
      confidence: 0.94
    },
    status: 'needs_review',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-02T10:02:00Z',
    updatedAt: '2026-09-02T10:02:15Z',
    overallConfidence: 0.74,
    invoiceNumber: {
      value: 'INV-8821',
      confidence: 0.91,
      page: 1,
      bbox: { x: 0.64, y: 0.13, width: 0.27, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-09-01',
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.64, y: 0.18, width: 0.27, height: 0.035 }
    },
    dueDate: {
      value: '2026-09-30',
      confidence: 0.92,
      page: 1,
      bbox: { x: 0.64, y: 0.22, width: 0.27, height: 0.035 }
    },
    poNumber: {
      value: 'PO-2026-441',
      confidence: 0.88,
      page: 1,
      bbox: { x: 0.64, y: 0.26, width: 0.27, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 1240.0, // Digit transposition error in OCR extraction: should be 1180.0
      confidence: 0.62,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.04 }
    },
    tax: {
      value: 94.4,
      confidence: 0.89,
      page: 1,
      bbox: { x: 0.68, y: 0.73, width: 0.24, height: 0.035 }
    },
    discount: {
      value: 0.0,
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.68, y: 0.77, width: 0.24, height: 0.035 }
    },
    shipping: {
      value: 0.0,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.81, width: 0.24, height: 0.035 }
    },
    total: {
      value: 1274.4, // Inconsistent with subtotal 1240!
      confidence: 0.68,
      page: 1,
      bbox: { x: 0.68, y: 0.86, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_002_1',
        description: 'Developer Seat License (Annual Pro Tier)',
        quantity: 2,
        unit: 'seats',
        unitPrice: 450.0,
        taxAmount: 72.0,
        total: 900.0,
        confidence: 0.94,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_002_2',
        description: 'Dedicated Cloud Storage Volume Add-on (1TB)',
        quantity: 2,
        unit: 'TB',
        unitPrice: 140.0,
        taxAmount: 22.4,
        total: 280.0,
        confidence: 0.91,
        page: 1,
        bbox: { x: 0.08, y: 0.44, width: 0.84, height: 0.045 }
      }
    ],
    flags: [
      {
        id: 'flag_002_1',
        severity: 'critical',
        type: 'arithmetic_mismatch',
        field: 'subtotal',
        message: 'Line items sum to $1,180.00 but extracted subtotal reads $1,240.00 (difference of $60.00). Possible OCR digit transposition.',
        resolved: false
      },
      {
        id: 'flag_002_2',
        severity: 'warning',
        type: 'low_confidence',
        field: 'subtotal',
        message: 'Subtotal confidence score is 62%, below 75% automated threshold.',
        resolved: false
      }
    ],
    history: [
      { id: 'h_21', timestamp: '2026-09-02T10:02:00Z', action: 'Document uploaded via batch dropzone', user: 'Alex Morgan' },
      { id: 'h_22', timestamp: '2026-09-02T10:02:08Z', action: 'Extraction finished with 2 arithmetic anomalies' },
      { id: 'h_23', timestamp: '2026-09-02T10:02:15Z', action: 'Routed to human review queue', details: 'Reason: Arithmetic mismatch' }
    ],
    scenarioType: 'arithmetic_error'
  },

  // Scenario 3: Duplicate Invoice (Needs Review)
  {
    id: 'doc_003',
    filename: 'acme-office-supplies-inv2041-duplicate.pdf',
    fileType: 'pdf',
    fileSize: '1.4 MB',
    vendor: {
      id: 'vendor_001',
      name: 'Acme Office Supplies',
      address: '742 Evergreen Terrace, Springfield, OR 97477',
      taxId: 'XX-XXXXX4921',
      confidence: 0.98
    },
    status: 'needs_review',
    source: 'email',
    pageCount: 1,
    createdAt: '2026-09-02T09:40:00Z',
    updatedAt: '2026-09-02T09:40:10Z',
    overallConfidence: 0.95,
    invoiceNumber: {
      value: 'INV-2041',
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-09-01',
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    dueDate: {
      value: '2026-10-01',
      confidence: 0.96,
      page: 1,
      bbox: { x: 0.65, y: 0.21, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 1240.0,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.69, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 86.8,
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.68, y: 0.73, width: 0.24, height: 0.035 }
    },
    total: {
      value: 1326.8,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.86, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_003_1',
        description: 'Ergonomic Mesh Task Chair (Black)',
        quantity: 2,
        unit: 'ea',
        unitPrice: 320.0,
        taxAmount: 44.8,
        total: 640.0,
        confidence: 0.98,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_003_2',
        description: 'Electric Standing Desk Converter 36"',
        quantity: 1,
        unit: 'ea',
        unitPrice: 420.0,
        taxAmount: 29.4,
        total: 420.0,
        confidence: 0.97,
        page: 1,
        bbox: { x: 0.08, y: 0.44, width: 0.84, height: 0.045 }
      }
    ],
    flags: [
      {
        id: 'flag_003_1',
        severity: 'warning',
        type: 'possible_duplicate',
        field: 'invoiceNumber',
        message: 'An existing document with vendor "Acme Office Supplies" and invoice number "INV-2041" was already processed today.',
        resolved: false
      }
    ],
    history: [
      { id: 'h_31', timestamp: '2026-09-02T09:40:00Z', action: 'Ingested via email attachment (inbox@extractly.ai)' },
      { id: 'h_32', timestamp: '2026-09-02T09:40:05Z', action: 'Duplicate check triggered match with doc_001' }
    ],
    scenarioType: 'duplicate'
  },

  // Scenario 4: Low-confidence phone photo receipt
  {
    id: 'doc_004',
    filename: 'apex-courier-driver-slip-photo.jpg',
    fileType: 'jpg',
    fileSize: '3.2 MB',
    vendor: {
      id: 'vendor_008',
      name: 'Apex Courier & Freight',
      address: '410 Airport Way, Memphis, TN 38118',
      taxId: 'XX-XXXXX6633',
      confidence: 0.62
    },
    status: 'needs_review',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-02T09:12:00Z',
    updatedAt: '2026-09-02T09:12:20Z',
    overallConfidence: 0.61,
    invoiceNumber: {
      value: 'REC-4091',
      confidence: 0.72,
      page: 1,
      bbox: { x: 0.52, y: 0.16, width: 0.38, height: 0.05 }
    },
    invoiceDate: {
      value: '2026-08-28',
      confidence: 0.84,
      page: 1,
      bbox: { x: 0.52, y: 0.22, width: 0.38, height: 0.04 }
    },
    dueDate: {
      value: '2026-08-28',
      confidence: 0.79,
      page: 1,
      bbox: { x: 0.52, y: 0.27, width: 0.38, height: 0.04 }
    },
    currency: 'USD',
    subtotal: {
      value: 145.5,
      confidence: 0.58,
      page: 1,
      bbox: { x: 0.60, y: 0.65, width: 0.32, height: 0.04 }
    },
    tax: {
      value: 11.64,
      confidence: 0.54,
      page: 1,
      bbox: { x: 0.60, y: 0.70, width: 0.32, height: 0.04 }
    },
    total: {
      value: 157.14,
      confidence: 0.68,
      page: 1,
      bbox: { x: 0.60, y: 0.78, width: 0.32, height: 0.05 }
    },
    lineItems: [
      {
        id: 'li_004_1',
        description: 'Express Same-Day Courier Delivery (Zone 4)',
        quantity: 1,
        unit: 'drop',
        unitPrice: 145.5,
        taxAmount: 11.64,
        total: 145.5,
        confidence: 0.61,
        page: 1,
        bbox: { x: 0.08, y: 0.40, width: 0.84, height: 0.06 }
      }
    ],
    flags: [
      {
        id: 'flag_004_1',
        severity: 'warning',
        type: 'low_confidence',
        field: 'vendor',
        message: 'Vendor name confidence is 62% due to wrinkled thermal receipt paper.',
        resolved: false
      },
      {
        id: 'flag_004_2',
        severity: 'warning',
        type: 'low_confidence',
        field: 'tax',
        message: 'Tax extraction confidence is 54% due to faint ink.',
        resolved: false
      }
    ],
    history: [
      { id: 'h_41', timestamp: '2026-09-02T09:12:00Z', action: 'Uploaded mobile camera capture', user: 'Field Driver #12' },
      { id: 'h_42', timestamp: '2026-09-02T09:12:12Z', action: 'Auto-perspective correction & deskewing applied' }
    ],
    scenarioType: 'receipt'
  },

  // Scenario 5: Multi-page Invoice (Horizon Manufacturing, 3 pages)
  {
    id: 'doc_005',
    filename: 'horizon-manufacturing-hm9004-multipage.pdf',
    fileType: 'pdf',
    fileSize: '4.8 MB',
    vendor: {
      id: 'vendor_006',
      name: 'Horizon Manufacturing',
      address: '8800 Commerce Way, Detroit, MI 48226',
      taxId: 'XX-XXXXX7744',
      confidence: 0.97
    },
    status: 'needs_review',
    source: 'upload',
    pageCount: 3,
    createdAt: '2026-09-02T08:45:00Z',
    updatedAt: '2026-09-02T08:45:22Z',
    overallConfidence: 0.88,
    invoiceNumber: {
      value: 'HM-9004',
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.64, y: 0.12, width: 0.28, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-09-01',
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.64, y: 0.17, width: 0.28, height: 0.035 }
    },
    dueDate: {
      value: '2026-10-15',
      confidence: 0.96,
      page: 1,
      bbox: { x: 0.64, y: 0.21, width: 0.28, height: 0.035 }
    },
    poNumber: {
      value: 'PO-66290',
      confidence: 0.93,
      page: 1,
      bbox: { x: 0.64, y: 0.25, width: 0.28, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 6850.0,
      confidence: 0.84,
      page: 3,
      bbox: { x: 0.65, y: 0.65, width: 0.28, height: 0.04 }
    },
    tax: {
      value: 411.0,
      confidence: 0.88,
      page: 3,
      bbox: { x: 0.65, y: 0.70, width: 0.28, height: 0.035 }
    },
    shipping: {
      value: 120.0,
      confidence: 0.86,
      page: 3,
      bbox: { x: 0.65, y: 0.74, width: 0.28, height: 0.035 }
    },
    total: {
      value: 7381.0,
      confidence: 0.92,
      page: 3,
      bbox: { x: 0.65, y: 0.82, width: 0.28, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_005_1',
        description: 'CNC Machined Aluminum Brackets 6061-T6',
        quantity: 100,
        unit: 'pcs',
        unitPrice: 24.5,
        taxAmount: 147.0,
        total: 2450.0,
        confidence: 0.93,
        page: 1,
        bbox: { x: 0.08, y: 0.45, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_005_2',
        description: 'Precision Stainless Steel Bushings 12mm',
        quantity: 250,
        unit: 'pcs',
        unitPrice: 8.8,
        taxAmount: 132.0,
        total: 2200.0,
        confidence: 0.87,
        page: 2,
        bbox: { x: 0.08, y: 0.25, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_005_3',
        description: 'High-Temperature Silicone Gasket Kits',
        quantity: 50,
        unit: 'sets',
        unitPrice: 44.0,
        taxAmount: 132.0,
        total: 2200.0,
        confidence: 0.85,
        page: 2,
        bbox: { x: 0.08, y: 0.35, width: 0.84, height: 0.045 }
      }
    ],
    flags: [
      {
        id: 'flag_005_1',
        severity: 'warning',
        type: 'missing_required_field',
        field: 'poNumber',
        message: 'Multi-page document: Please confirm page 3 totals reconcile with page 1 and page 2 line items.',
        resolved: false
      }
    ],
    history: [
      { id: 'h_51', timestamp: '2026-09-02T08:45:00Z', action: 'Multi-page document uploaded (3 pages)' },
      { id: 'h_52', timestamp: '2026-09-02T08:45:15Z', action: 'Cross-page table stitching executed' }
    ],
    scenarioType: 'multi_page'
  },

  // Document 6: Global Logistics (Ready)
  {
    id: 'doc_006',
    filename: 'global-logistics-ocean-freight-gl4821.pdf',
    fileType: 'pdf',
    fileSize: '1.8 MB',
    vendor: {
      id: 'vendor_002',
      name: 'Global Logistics Inc.',
      address: '100 Terminal Island Blvd, Long Beach, CA 90802',
      taxId: 'XX-XXXXX8812',
      confidence: 0.99
    },
    status: 'ready',
    source: 'api',
    pageCount: 1,
    createdAt: '2026-09-02T08:15:00Z',
    updatedAt: '2026-09-02T08:15:10Z',
    overallConfidence: 0.96,
    invoiceNumber: {
      value: 'GL-4821',
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-09-01',
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    dueDate: {
      value: '2026-09-21',
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.65, y: 0.21, width: 0.26, height: 0.035 }
    },
    poNumber: {
      value: 'BOL-99412',
      confidence: 0.94,
      page: 1,
      bbox: { x: 0.65, y: 0.25, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 3450.0,
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 0.0,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.72, width: 0.24, height: 0.035 }
    },
    shipping: {
      value: 150.0,
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.68, y: 0.76, width: 0.24, height: 0.035 }
    },
    total: {
      value: 3600.0,
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.68, y: 0.85, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_006_1',
        description: 'FCL Container Drayage - Long Beach to Inland Hub',
        quantity: 1,
        unit: 'container',
        unitPrice: 2800.0,
        total: 2800.0,
        confidence: 0.97,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_006_2',
        description: 'Port Congestion & Terminal Chassis Surcharge',
        quantity: 1,
        unit: 'fee',
        unitPrice: 650.0,
        total: 650.0,
        confidence: 0.96,
        page: 1,
        bbox: { x: 0.08, y: 0.44, width: 0.84, height: 0.045 }
      }
    ],
    flags: [],
    history: [
      { id: 'h_61', timestamp: '2026-09-02T08:15:00Z', action: 'Received through REST API endpoint (/api/v1/extract)' },
      { id: 'h_62', timestamp: '2026-09-02T08:15:08Z', action: 'Auto-validated: High confidence match' }
    ],
    scenarioType: 'clean'
  },

  // Document 7: CloudCore Systems (Approved)
  {
    id: 'doc_007',
    filename: 'cloudcore-systems-cc7721.pdf',
    fileType: 'pdf',
    fileSize: '720 KB',
    vendor: {
      id: 'vendor_007',
      name: 'CloudCore Systems',
      address: '2500 CityGate Dr, Columbus, OH 43219',
      taxId: 'XX-XXXXX1190',
      confidence: 1.0
    },
    status: 'approved',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-01T16:20:00Z',
    updatedAt: '2026-09-01T17:05:00Z',
    overallConfidence: 0.99,
    invoiceNumber: {
      value: 'CC-7721',
      confidence: 1.0,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-09-01',
      confidence: 1.0,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    dueDate: {
      value: '2026-10-01',
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.65, y: 0.21, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 2840.0,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 198.8,
      confidence: 0.99,
      page: 1,
      bbox: { x: 0.68, y: 0.72, width: 0.24, height: 0.035 }
    },
    total: {
      value: 3038.8,
      confidence: 1.0,
      page: 1,
      bbox: { x: 0.68, y: 0.85, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_007_1',
        description: 'Virtual Private Cloud Nodes (Managed Kubernetes)',
        quantity: 4,
        unit: 'nodes',
        unitPrice: 560.0,
        taxAmount: 156.8,
        total: 2240.0,
        confidence: 0.99,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_007_2',
        description: 'Enterprise SSD Distributed Block Storage (2TB)',
        quantity: 2,
        unit: 'TB',
        unitPrice: 300.0,
        taxAmount: 42.0,
        total: 600.0,
        confidence: 0.98,
        page: 1,
        bbox: { x: 0.08, y: 0.44, width: 0.84, height: 0.045 }
      }
    ],
    flags: [],
    history: [
      { id: 'h_71', timestamp: '2026-09-01T16:20:00Z', action: 'Document processed' },
      { id: 'h_72', timestamp: '2026-09-01T17:05:00Z', action: 'Document approved', user: 'Alex Morgan' }
    ],
    auditor: 'Alex Morgan',
    approvedAt: '2026-09-01T17:05:00Z',
    scenarioType: 'clean'
  },

  // Document 8: BluePeak Consulting (Needs Review - Missing PO)
  {
    id: 'doc_008',
    filename: 'bluepeak-consulting-august-bpc3310.pdf',
    fileType: 'pdf',
    fileSize: '1.1 MB',
    vendor: {
      id: 'vendor_005',
      name: 'BluePeak Consulting',
      address: '1201 3rd Ave, Seattle, WA 98101',
      taxId: 'XX-XXXXX5521',
      confidence: 0.99
    },
    status: 'needs_review',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-01T14:10:00Z',
    updatedAt: '2026-09-01T14:10:14Z',
    overallConfidence: 0.86,
    invoiceNumber: {
      value: 'BPC-3310',
      confidence: 0.96,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-08-31',
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    dueDate: {
      value: '2026-09-30',
      confidence: 0.96,
      page: 1,
      bbox: { x: 0.65, y: 0.21, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 5200.0,
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 0.0,
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.68, y: 0.72, width: 0.24, height: 0.035 }
    },
    total: {
      value: 5200.0,
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.68, y: 0.85, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_008_1',
        description: 'Senior Cloud Architecture Review (32 hrs)',
        quantity: 32,
        unit: 'hrs',
        unitPrice: 150.0,
        total: 4800.0,
        confidence: 0.94,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_008_2',
        description: 'Security Compliance Documentation Sign-off',
        quantity: 1,
        unit: 'item',
        unitPrice: 400.0,
        total: 400.0,
        confidence: 0.92,
        page: 1,
        bbox: { x: 0.08, y: 0.44, width: 0.84, height: 0.045 }
      }
    ],
    flags: [
      {
        id: 'flag_008_1',
        severity: 'warning',
        type: 'missing_required_field',
        field: 'poNumber',
        message: 'Vendor engagement policy requires an approved PO or Client Engagement code.',
        resolved: false
      }
    ],
    history: [
      { id: 'h_81', timestamp: '2026-09-01T14:10:00Z', action: 'Uploaded document' },
      { id: 'h_82', timestamp: '2026-09-01T14:10:14Z', action: 'Flagged for missing PO authorization' }
    ],
    scenarioType: 'clean'
  },

  // Document 9: Northstar Industrial (Ready)
  {
    id: 'doc_009',
    filename: 'northstar-industrial-po9912.pdf',
    fileType: 'pdf',
    fileSize: '2.1 MB',
    vendor: {
      id: 'vendor_004',
      name: 'Northstar Industrial',
      address: '1400 Industrial Pkwy, Cleveland, OH 44135',
      taxId: 'XX-XXXXX9910',
      confidence: 0.98
    },
    status: 'ready',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-01T11:05:00Z',
    updatedAt: '2026-09-01T11:05:12Z',
    overallConfidence: 0.94,
    invoiceNumber: {
      value: 'NS-1092',
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-08-30',
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    dueDate: {
      value: '2026-09-30',
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.65, y: 0.21, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 3840.0,
      confidence: 0.96,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 268.8,
      confidence: 0.94,
      page: 1,
      bbox: { x: 0.68, y: 0.72, width: 0.24, height: 0.035 }
    },
    total: {
      value: 4108.8,
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.68, y: 0.85, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_009_1',
        description: 'Hydraulic Seals & O-Ring Industrial Overhaul Pack',
        quantity: 12,
        unit: 'packs',
        unitPrice: 320.0,
        taxAmount: 268.8,
        total: 3840.0,
        confidence: 0.94,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      }
    ],
    flags: [],
    history: [
      { id: 'h_91', timestamp: '2026-09-01T11:05:00Z', action: 'Document processed successfully' }
    ],
    scenarioType: 'clean'
  },

  // Document 10: Vertex Technologies (Approved)
  {
    id: 'doc_010',
    filename: 'vertex-tech-services-august.pdf',
    fileType: 'pdf',
    fileSize: '950 KB',
    vendor: {
      id: 'vendor_003',
      name: 'Vertex Technologies',
      address: '500 Howard St, Suite 400, San Francisco, CA 94105',
      taxId: 'XX-XXXXX3301',
      confidence: 0.98
    },
    status: 'approved',
    source: 'scanner',
    pageCount: 1,
    createdAt: '2026-08-31T15:20:00Z',
    updatedAt: '2026-08-31T16:00:00Z',
    overallConfidence: 0.97,
    invoiceNumber: {
      value: 'VT-4401',
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-08-29',
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    dueDate: {
      value: '2026-09-29',
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.65, y: 0.21, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 2100.0,
      confidence: 0.97,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 168.0,
      confidence: 0.96,
      page: 1,
      bbox: { x: 0.68, y: 0.72, width: 0.24, height: 0.035 }
    },
    total: {
      value: 2268.0,
      confidence: 0.98,
      page: 1,
      bbox: { x: 0.68, y: 0.85, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_010_1',
        description: 'Database Backup Infrastructure & Cold Storage',
        quantity: 1,
        unit: 'tier',
        unitPrice: 2100.0,
        taxAmount: 168.0,
        total: 2100.0,
        confidence: 0.97,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      }
    ],
    flags: [],
    history: [
      { id: 'h_101', timestamp: '2026-08-31T15:20:00Z', action: 'Uploaded from network scanner' },
      { id: 'h_102', timestamp: '2026-08-31T16:00:00Z', action: 'Approved by finance reviewer', user: 'Alex Morgan' }
    ],
    auditor: 'Alex Morgan',
    approvedAt: '2026-08-31T16:00:00Z',
    scenarioType: 'clean'
  },

  // Document 11: Highland Equipment (Needs Review - Arithmetic mismatch)
  {
    id: 'doc_011',
    filename: 'highland-equipment-he4491.pdf',
    fileType: 'pdf',
    fileSize: '1.6 MB',
    vendor: {
      id: 'vendor_004',
      name: 'Northstar Industrial',
      address: '1400 Industrial Pkwy, Cleveland, OH 44135',
      taxId: 'XX-XXXXX9910',
      confidence: 0.92
    },
    status: 'needs_review',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-08-30T10:15:00Z',
    updatedAt: '2026-08-30T10:15:15Z',
    overallConfidence: 0.79,
    invoiceNumber: {
      value: 'HE-4491',
      confidence: 0.90,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-08-29',
      confidence: 0.94,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 1850.0,
      confidence: 0.72,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 129.5,
      confidence: 0.85,
      page: 1,
      bbox: { x: 0.68, y: 0.72, width: 0.24, height: 0.035 }
    },
    total: {
      value: 1979.5,
      confidence: 0.78,
      page: 1,
      bbox: { x: 0.68, y: 0.85, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_011_1',
        description: 'Pneumatic Actuator Assembly 24V',
        quantity: 2,
        unit: 'ea',
        unitPrice: 650.0,
        total: 1300.0,
        confidence: 0.88,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      },
      {
        id: 'li_011_2',
        description: 'Mounting Flange Hardware & Seals',
        quantity: 4,
        unit: 'sets',
        unitPrice: 110.0,
        total: 440.0, // 1300 + 440 = 1740, but subtotal is 1850 ($110 missing!)
        confidence: 0.82,
        page: 1,
        bbox: { x: 0.08, y: 0.44, width: 0.84, height: 0.045 }
      }
    ],
    flags: [
      {
        id: 'flag_011_1',
        severity: 'critical',
        type: 'arithmetic_mismatch',
        field: 'subtotal',
        message: 'Line items sum to $1,740.00 but subtotal reads $1,850.00 (discrepancy of $110.00).',
        resolved: false
      }
    ],
    history: [
      { id: 'h_111', timestamp: '2026-08-30T10:15:00Z', action: 'Document uploaded' },
      { id: 'h_112', timestamp: '2026-08-30T10:15:15Z', action: 'Arithmetic validation alert triggered' }
    ],
    scenarioType: 'arithmetic_error'
  },

  // Document 12: Apex Courier (Ready)
  {
    id: 'doc_012',
    filename: 'apex-courier-batch-9011.pdf',
    fileType: 'pdf',
    fileSize: '880 KB',
    vendor: {
      id: 'vendor_008',
      name: 'Apex Courier & Freight',
      address: '410 Airport Way, Memphis, TN 38118',
      taxId: 'XX-XXXXX6633',
      confidence: 0.94
    },
    status: 'ready',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-08-29T14:40:00Z',
    updatedAt: '2026-08-29T14:40:10Z',
    overallConfidence: 0.93,
    invoiceNumber: {
      value: 'AC-9011',
      confidence: 0.95,
      page: 1,
      bbox: { x: 0.65, y: 0.12, width: 0.26, height: 0.04 }
    },
    invoiceDate: {
      value: '2026-08-28',
      confidence: 0.94,
      page: 1,
      bbox: { x: 0.65, y: 0.17, width: 0.26, height: 0.035 }
    },
    currency: 'USD',
    subtotal: {
      value: 620.0,
      confidence: 0.93,
      page: 1,
      bbox: { x: 0.68, y: 0.68, width: 0.24, height: 0.035 }
    },
    tax: {
      value: 49.6,
      confidence: 0.92,
      page: 1,
      bbox: { x: 0.68, y: 0.72, width: 0.24, height: 0.035 }
    },
    total: {
      value: 669.6,
      confidence: 0.94,
      page: 1,
      bbox: { x: 0.68, y: 0.85, width: 0.24, height: 0.045 }
    },
    lineItems: [
      {
        id: 'li_012_1',
        description: 'Priority Air Freight Direct Dispatch',
        quantity: 2,
        unit: 'shipments',
        unitPrice: 310.0,
        taxAmount: 49.6,
        total: 620.0,
        confidence: 0.93,
        page: 1,
        bbox: { x: 0.08, y: 0.38, width: 0.84, height: 0.045 }
      }
    ],
    flags: [],
    history: [
      { id: 'h_121', timestamp: '2026-08-29T14:40:00Z', action: 'Validated cleanly' }
    ],
    scenarioType: 'clean'
  },

  // Document 13: Pipeline in progress - Extracting
  {
    id: 'doc_013',
    filename: 'acme-office-supplies-inv3108.pdf',
    fileType: 'pdf',
    fileSize: '1.2 MB',
    vendor: {
      id: 'vendor_001',
      name: 'Acme Office Supplies',
      confidence: 0.95
    },
    status: 'extracting',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-02T10:24:00Z',
    updatedAt: '2026-09-02T10:24:05Z',
    overallConfidence: 0.85,
    invoiceNumber: { value: 'INV-3108', confidence: 0.92, page: 1 },
    invoiceDate: { value: '2026-09-02', confidence: 0.90, page: 1 },
    currency: 'USD',
    subtotal: { value: 740.0, confidence: 0.85, page: 1 },
    tax: { value: 51.8, confidence: 0.82, page: 1 },
    total: { value: 791.8, confidence: 0.88, page: 1 },
    lineItems: [],
    flags: [],
    history: [
      { id: 'h_131', timestamp: '2026-09-02T10:24:00Z', action: 'Document uploaded' },
      { id: 'h_132', timestamp: '2026-09-02T10:24:04Z', action: 'Running deep OCR token extraction' }
    ],
    scenarioType: 'clean'
  },

  // Document 14: Pipeline in progress - Preprocessing
  {
    id: 'doc_014',
    filename: 'datastream-networks-receipt-dsn2281.png',
    fileType: 'png',
    fileSize: '2.4 MB',
    vendor: {
      id: 'vendor_007',
      name: 'CloudCore Systems',
      confidence: 0.78
    },
    status: 'preprocessing',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-02T10:26:00Z',
    updatedAt: '2026-09-02T10:26:02Z',
    overallConfidence: 0.75,
    invoiceNumber: { value: 'DSN-2281', confidence: 0.80, page: 1 },
    invoiceDate: { value: '2026-09-02', confidence: 0.85, page: 1 },
    currency: 'USD',
    subtotal: { value: 450.0, confidence: 0.70, page: 1 },
    tax: { value: 36.0, confidence: 0.72, page: 1 },
    total: { value: 486.0, confidence: 0.75, page: 1 },
    lineItems: [],
    flags: [],
    history: [
      { id: 'h_141', timestamp: '2026-09-02T10:26:00Z', action: 'Normalizing image resolution & color contrast' }
    ],
    scenarioType: 'clean'
  },

  // Document 15: Failed Document
  {
    id: 'doc_015',
    filename: 'unreadable-blurred-scan-ftl1102.jpg',
    fileType: 'jpg',
    fileSize: '510 KB',
    vendor: {
      id: 'unknown',
      name: 'Unidentified Vendor',
      confidence: 0.22
    },
    status: 'failed',
    source: 'upload',
    pageCount: 1,
    createdAt: '2026-09-02T07:10:00Z',
    updatedAt: '2026-09-02T07:10:18Z',
    overallConfidence: 0.24,
    invoiceNumber: { value: 'UNKNOWN', confidence: 0.2, page: 1 },
    invoiceDate: { value: '2026-09-01', confidence: 0.3, page: 1 },
    currency: 'USD',
    subtotal: { value: 0.0, confidence: 0.2, page: 1 },
    tax: { value: 0.0, confidence: 0.1, page: 1 },
    total: { value: 0.0, confidence: 0.2, page: 1 },
    lineItems: [],
    flags: [
      {
        id: 'flag_015_1',
        severity: 'critical',
        type: 'missing_required_field',
        message: 'Image resolution too low (< 100 DPI) and motion blur prevented reliable optical text recognition.',
        resolved: false
      }
    ],
    history: [
      { id: 'h_151', timestamp: '2026-09-02T07:10:00Z', action: 'File ingestion attempted' },
      { id: 'h_152', timestamp: '2026-09-02T07:10:18Z', action: 'Extraction failed: Insufficient optical contrast' }
    ],
    scenarioType: 'low_confidence'
  }
];
