/**
 * Document repository — sole switch between mock data and FastAPI.
 * Components/hooks must not branch on USE_API themselves.
 */

import { APP_CONFIG } from '@/config/app.config';
import { INITIAL_DOCUMENTS } from '@/data/documents';
import * as documentsApi from '@/lib/api/documents.api';
import * as reviewApi from '@/lib/api/review.api';
import {
  FRONTEND_TO_BACKEND_FIELD,
  mapHistoryToEntries,
  mapListItemToDocument,
  mapReviewToDocument,
} from '@/lib/mappers/document.mapper';
import type { DocumentListParams } from '@/types/api-responses';
import type { DocumentRecord, LineItem } from '@/types/document';

export interface DocumentListResult {
  items: DocumentRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const TERMINAL_STATUSES = new Set(['ready', 'needs_review', 'approved', 'failed']);

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function filterMockDocuments(
  docs: DocumentRecord[],
  params: DocumentListParams
): DocumentListResult {
  let filtered = [...docs];

  if (params.search?.trim()) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.filename.toLowerCase().includes(q) ||
        d.vendor.name.toLowerCase().includes(q) ||
        d.invoiceNumber.value.toLowerCase().includes(q)
    );
  }

  if (params.status) {
    if (params.status === 'processing') {
      filtered = filtered.filter((d) =>
        ['queued', 'preprocessing', 'extracting', 'validating'].includes(d.status)
      );
    } else {
      filtered = filtered.filter((d) => d.status === params.status);
    }
  }

  if (params.vendor) {
    filtered = filtered.filter((d) => d.vendor.name === params.vendor);
  }

  if (params.flagged) {
    filtered = filtered.filter((d) => d.flags.some((f) => !f.resolved));
  }

  if (params.date_from) {
    const from = new Date(params.date_from).getTime();
    filtered = filtered.filter((d) => new Date(d.createdAt).getTime() >= from);
  }
  if (params.date_to) {
    const to = new Date(params.date_to).getTime() + 86400000;
    filtered = filtered.filter((d) => new Date(d.createdAt).getTime() < to);
  }

  const page = params.page ?? 1;
  const pageSize = params.page_size ?? 20;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return { items, total, page, pageSize, totalPages };
}

export const documentRepository = {
  async getDocuments(
    params: DocumentListParams = {},
    /** Mock-mode source of truth from Zustand (keeps upload/approve mutations). */
    mockDocuments: DocumentRecord[] = INITIAL_DOCUMENTS
  ): Promise<DocumentListResult> {
    if (!APP_CONFIG.USE_API) {
      await delay(120);
      return filterMockDocuments(mockDocuments, params);
    }

    const apiParams = { ...params };
    // Backend does not accept "processing" as a single status — fetch all and filter client-side
    // only for that composite tab; otherwise pass through.
    if (apiParams.status === 'processing') {
      delete apiParams.status;
    }

    const res = await documentsApi.listDocuments(apiParams);
    let items = res.items.map(mapListItemToDocument);

    if (params.status === 'processing') {
      items = items.filter((d) =>
        ['queued', 'preprocessing', 'extracting', 'validating'].includes(d.status)
      );
    }

    return {
      items,
      total: res.pagination.total,
      page: res.pagination.page,
      pageSize: res.pagination.page_size,
      totalPages: res.pagination.total_pages,
    };
  },

  async getDocument(
    id: string,
    mockDocuments: DocumentRecord[] = INITIAL_DOCUMENTS
  ): Promise<DocumentRecord | null> {
    if (!APP_CONFIG.USE_API) {
      await delay(80);
      return mockDocuments.find((d) => d.id === id) ?? null;
    }

    const review = await reviewApi.getReviewDocument(id);
    const doc = mapReviewToDocument(review);

    try {
      const history = await reviewApi.getReviewHistory(id);
      doc.history = mapHistoryToEntries(history.history);
    } catch {
      // history is optional enrichment
    }

    return doc;
  },

  async upload(files: File[]): Promise<DocumentRecord[]> {
    if (!APP_CONFIG.USE_API) {
      // Mock upload is handled by UploadModal simulation; repository returns placeholders.
      return files.map((file, i) => {
        const base = INITIAL_DOCUMENTS[i % INITIAL_DOCUMENTS.length];
        return {
          ...base,
          id: `doc_uploaded_${Date.now()}_${i}`,
          filename: file.name,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'queued' as const,
          source: 'upload' as const,
        };
      });
    }

    const uploadRes = await documentsApi.uploadDocuments(files);
    const created: DocumentRecord[] = [];

    for (const item of uploadRes.documents) {
      // Pipeline: process → extract → validate
      // Validation is what sets status to needs_review when error flags exist.
      // Without validate, documents stay "ready" and never appear in Review Queue.
      let finalStatus = item.status;
      try {
        await documentsApi.processDocument(item.id);
        await documentsApi.extractDocument(item.id);
        try {
          const validation = (await reviewApi.runValidation(item.id)) as {
            status?: string;
          };
          if (validation?.status) {
            finalStatus = validation.status;
          } else {
            finalStatus = 'ready';
          }
        } catch {
          // Extract succeeded; validation optional failure → keep ready
          finalStatus = 'ready';
        }
      } catch {
        // Pipeline may fail; document still exists — surface status via poll.
        finalStatus = 'failed';
      }

      created.push(
        mapListItemToDocument({
          id: item.id,
          filename: item.filename,
          mime_type: item.mime_type,
          file_size: item.file_size,
          page_count: 1,
          status: finalStatus,
          source: item.source,
          created_at: item.created_at,
          vendor_name: null,
          invoice_number: null,
          total: null,
          overall_confidence: null,
          has_flags: finalStatus === 'needs_review',
        })
      );
    }

    return created;
  },

  async delete(id: string): Promise<void> {
    if (!APP_CONFIG.USE_API) return;
    await documentsApi.deleteDocument(id);
  },

  async approve(
    id: string,
    options?: { force?: boolean; approvedBy?: string }
  ): Promise<{ status: string; approvedAt?: string; approvedBy?: string }> {
    if (!APP_CONFIG.USE_API) {
      return {
        status: 'approved',
        approvedAt: new Date().toISOString(),
        approvedBy: options?.approvedBy || 'Alex Morgan',
      };
    }
    const res = await reviewApi.approveDocument(id, {
      force: options?.force,
      approved_by: options?.approvedBy,
    });
    return {
      status: res.status,
      approvedAt: res.approved_at ?? undefined,
      approvedBy: res.approved_by ?? undefined,
    };
  },

  async reextract(id: string): Promise<DocumentRecord | null> {
    if (!APP_CONFIG.USE_API) {
      await delay(2500);
      return null; // caller applies mock status transition
    }
    await documentsApi.reextractDocument(id);
    return this.getDocument(id);
  },

  async saveFields(
    id: string,
    corrections: { field: string; value: unknown }[]
  ): Promise<void> {
    if (!APP_CONFIG.USE_API) return;

    const fields = corrections
      .map((c) => ({
        field_name: FRONTEND_TO_BACKEND_FIELD[c.field] || c.field,
        value: c.value,
      }))
      .filter((f) => Boolean(f.field_name));

    if (fields.length === 0) return;
    await reviewApi.correctFields(id, fields);
  },

  async saveLineItems(id: string, lineItems: LineItem[]): Promise<void> {
    if (!APP_CONFIG.USE_API) return;

    await reviewApi.updateLineItems(
      id,
      lineItems.map((item, index) => ({
        index,
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unit_price: item.unitPrice,
        line_tax: item.taxAmount,
        line_total: item.total,
      }))
    );
  },

  async resolveFlag(id: string, flagId: string): Promise<void> {
    if (!APP_CONFIG.USE_API) return;
    await reviewApi.resolveValidationFlag(id, flagId, true);
  },

  async getPageImageUrl(id: string, page: number): Promise<string | null> {
    if (!APP_CONFIG.USE_API) return null;
    const res = await documentsApi.getDocumentPage(id, page);
    return res.url;
  },

  /** Poll until terminal status or max attempts. */
  async pollUntilSettled(
    id: string,
    onUpdate?: (doc: DocumentRecord) => void
  ): Promise<DocumentRecord | null> {
    if (!APP_CONFIG.USE_API) return null;

    for (let i = 0; i < APP_CONFIG.POLL_MAX_ATTEMPTS; i++) {
      let doc: DocumentRecord | null = null;
      try {
        const detail = await documentsApi.getDocumentDetail(id);
        const d = detail as {
          document: {
            id: string;
            filename: string;
            mime_type: string;
            file_size: number | null;
            page_count: number | null;
            status: string;
            source: string;
            created_at: string | null;
          };
          extraction: { overall_confidence: number | null } | null;
          validation_flags: unknown[];
        };
        doc = mapListItemToDocument({
          id: d.document.id,
          filename: d.document.filename,
          mime_type: d.document.mime_type,
          file_size: d.document.file_size,
          page_count: d.document.page_count,
          status: d.document.status,
          source: d.document.source,
          created_at: d.document.created_at,
          vendor_name: null,
          invoice_number: null,
          total: null,
          overall_confidence: d.extraction?.overall_confidence ?? null,
          has_flags: (d.validation_flags?.length ?? 0) > 0,
        });
      } catch {
        // keep trying
      }

      if (doc) {
        onUpdate?.(doc);
        if (TERMINAL_STATUSES.has(doc.status)) {
          // Enrich with review payload when available
          try {
            const full = await this.getDocument(id);
            if (full) {
              onUpdate?.(full);
              return full;
            }
          } catch {
            return doc;
          }
          return doc;
        }
      }

      await delay(APP_CONFIG.POLL_INTERVAL_MS);
    }

    try {
      return await this.getDocument(id);
    } catch {
      return null;
    }
  },
};
