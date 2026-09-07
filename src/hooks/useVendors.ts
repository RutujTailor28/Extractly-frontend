'use client';

import { useCallback, useEffect, useState } from 'react';
import { APP_CONFIG } from '@/config/app.config';
import { vendorRepository } from '@/lib/repositories/vendor.repository';
import { getUserFacingErrorMessage } from '@/lib/api/errors';
import { useAppStore } from '@/store/useAppStore';
import type { Vendor } from '@/types/vendor';

export function useVendors(search = '') {
  const storeVendors = useAppStore((s) => s.vendors);
  const [vendors, setVendors] = useState<Vendor[]>(storeVendors);
  const [isLoading, setIsLoading] = useState(APP_CONFIG.USE_API);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await vendorRepository.getVendors(
        { search: search || undefined, page_size: 100 },
        useAppStore.getState().vendors
      );
      setVendors(result.items);
      if (APP_CONFIG.USE_API) {
        useAppStore.setState({ vendors: result.items });
      }
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
      if (APP_CONFIG.USE_API) setVendors([]);
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { vendors, isLoading, error, refresh };
}
