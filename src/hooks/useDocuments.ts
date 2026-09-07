'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '@/config/app.config';
import { documentRepository } from '@/lib/repositories/document.repository';
import { getUserFacingErrorMessage } from '@/lib/api/errors';
import { useAppStore } from '@/store/useAppStore';
import type { DocumentListParams } from '@/types/api-responses';
import type { DocumentRecord } from '@/types/document';

export function useDocuments(params: DocumentListParams = {}) {
  const storeDocs = useAppStore((s) => s.documents);
  const [items, setItems] = useState<DocumentRecord[]>(storeDocs);
  const [total, setTotal] = useState(storeDocs.length);
  const [page, setPage] = useState(params.page ?? 1);
  const [pageSize] = useState(params.page_size ?? 20);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(APP_CONFIG.USE_API);
  const [error, setError] = useState<string | null>(null);
  const paramsKey = JSON.stringify(params);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await documentRepository.getDocuments(
        { ...params, page: params.page ?? page, page_size: params.page_size ?? pageSize },
        useAppStore.getState().documents
      );
      setItems(result.items);
      setTotal(result.total);
      setPage(result.page);
      setTotalPages(result.totalPages);

      // Keep Zustand in sync for other screens (review queue, etc.)
      if (APP_CONFIG.USE_API) {
        // Merge fetched list items into store without wiping richer review payloads
        const current = useAppStore.getState().documents;
        const byId = new Map(current.map((d) => [d.id, d]));
        result.items.forEach((item) => {
          const existing = byId.get(item.id);
          if (!existing || existing.lineItems.length === 0) {
            byId.set(item.id, item);
          } else {
            byId.set(item.id, { ...existing, ...item, lineItems: existing.lineItems, flags: existing.flags.length ? existing.flags : item.flags, pageImages: existing.pageImages });
          }
        });
        useAppStore.setState({ documents: Array.from(byId.values()) });
      }
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
      if (APP_CONFIG.USE_API) {
        setItems([]);
        setTotal(0);
      }
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, page, pageSize]);

  useEffect(() => {
    if (!APP_CONFIG.USE_API) {
      // Client-side filter over store (preserves existing mock UX)
      documentRepository
        .getDocuments(params, storeDocs)
        .then((result) => {
          setItems(result.items);
          setTotal(result.total);
          setPage(result.page);
          setTotalPages(result.totalPages);
          setIsLoading(false);
        });
      return;
    }
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, storeDocs.length, APP_CONFIG.USE_API]);

  return {
    documents: items,
    total,
    page,
    pageSize,
    totalPages,
    isLoading,
    error,
    refresh,
    setPage,
  };
}

export function useDocument(id: string | undefined) {
  const storeDocs = useAppStore((s) => s.documents);
  const selectDocument = useAppStore((s) => s.selectDocument);
  const [document, setDocument] = useState<DocumentRecord | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(id) && APP_CONFIG.USE_API);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const doc = await documentRepository.getDocument(id, useAppStore.getState().documents);
      setDocument(doc);
      if (doc) {
        // Upsert into store
        const docs = useAppStore.getState().documents;
        const idx = docs.findIndex((d) => d.id === id);
        if (idx >= 0) {
          const next = [...docs];
          next[idx] = doc;
          useAppStore.setState({ documents: next, currentDocument: doc });
        } else {
          useAppStore.setState({ documents: [doc, ...docs], currentDocument: doc });
        }
        selectDocument(id);
      }
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
      setDocument(null);
    } finally {
      setIsLoading(false);
    }
  }, [id, selectDocument]);

  useEffect(() => {
    if (!id) return;
    if (!APP_CONFIG.USE_API) {
      const doc = storeDocs.find((d) => d.id === id) ?? null;
      setDocument(doc);
      selectDocument(id);
      setIsLoading(false);
      return;
    }
    void refresh();
  }, [id, storeDocs, refresh, selectDocument]);

  return { document, isLoading, error, refresh };
}

/** Poll processing documents until terminal status. */
export function useDocumentStatusPolling(documentIds: string[]) {
  const timers = useRef<ReturnType<typeof setInterval>[]>([]);

  useEffect(() => {
    if (!APP_CONFIG.USE_API || documentIds.length === 0) return;

    const ids = [...documentIds];
    const interval = setInterval(async () => {
      for (const id of ids) {
        try {
          const doc = await documentRepository.getDocument(id);
          if (!doc) continue;
          const docs = useAppStore.getState().documents;
          const idx = docs.findIndex((d) => d.id === id);
          if (idx >= 0) {
            const next = [...docs];
            next[idx] = { ...next[idx], ...doc };
            useAppStore.setState({ documents: next });
          }
          if (['ready', 'needs_review', 'approved', 'failed'].includes(doc.status)) {
            // stop tracking this id
            const pos = ids.indexOf(id);
            if (pos >= 0) ids.splice(pos, 1);
          }
        } catch {
          // keep polling
        }
      }
      if (ids.length === 0) clearInterval(interval);
    }, APP_CONFIG.POLL_INTERVAL_MS);

    timers.current.push(interval);
    return () => {
      clearInterval(interval);
    };
  }, [documentIds.join(',')]);
}
