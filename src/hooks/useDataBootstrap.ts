'use client';

import { useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '@/config/app.config';
import { documentRepository } from '@/lib/repositories/document.repository';
import { vendorRepository } from '@/lib/repositories/vendor.repository';
import { analyticsRepository } from '@/lib/repositories/analytics.repository';
import { apiKeyRepository } from '@/lib/repositories/apiKey.repository';
import { getUserFacingErrorMessage } from '@/lib/api/errors';
import {
  loadDocumentsFromStorage,
  saveDocumentsToStorage,
} from '@/lib/local/documentStorage';
import { useAppStore } from '@/store/useAppStore';

/**
 * Bootstraps Zustand from repositories when USE_API=true.
 * In mock mode: hydrate documents from localStorage and persist edits.
 */
export function useDataBootstrap() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    let cancelled = false;
    let unsub: (() => void) | undefined;

    (async () => {
      // Mock + local AI: restore uploaded/edited docs from localStorage
      if (!APP_CONFIG.USE_API) {
        const stored = loadDocumentsFromStorage();
        if (stored?.length) {
          useAppStore.setState({ documents: stored });
        }
        unsub = useAppStore.subscribe((state, prev) => {
          if (state.documents !== prev.documents) {
            saveDocumentsToStorage(state.documents);
          }
        });
        // Persist current seed (or restored) set once
        saveDocumentsToStorage(useAppStore.getState().documents);
        if (!cancelled) setIsReady(true);
        return;
      }

      try {
        const [docs, vendors, analytics, keys, usage] = await Promise.all([
          documentRepository.getDocuments({ page: 1, page_size: 100 }),
          vendorRepository.getVendors({ page_size: 100 }),
          analyticsRepository.getSummary(30),
          apiKeyRepository.listKeys(),
          apiKeyRepository.getUsage(30),
        ]);

        if (cancelled) return;

        useAppStore.setState({
          documents: docs.items,
          vendors: vendors.items,
          analytics,
          apiKeys: keys,
          apiUsage: usage,
        });
        setIsReady(true);
      } catch (err) {
        if (cancelled) return;
        setError(getUserFacingErrorMessage(err));
        setIsReady(true); // allow UI to show error/empty rather than hang
      }
    })();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, []);

  return { isReady, error, useApi: APP_CONFIG.USE_API };
}
