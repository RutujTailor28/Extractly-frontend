'use client';

import { useCallback, useEffect, useState } from 'react';
import { APP_CONFIG } from '@/config/app.config';
import { analyticsRepository } from '@/lib/repositories/analytics.repository';
import { getUserFacingErrorMessage } from '@/lib/api/errors';
import { useAppStore } from '@/store/useAppStore';
import type { AnalyticsSummary } from '@/types/analytics';

export function useAnalytics(days = 30) {
  const storeAnalytics = useAppStore((s) => s.analytics);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(storeAnalytics);
  const [isLoading, setIsLoading] = useState(APP_CONFIG.USE_API);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await analyticsRepository.getSummary(days);
      setAnalytics(data);
      useAppStore.setState({ analytics: data });
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [days]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { analytics, isLoading, error, refresh };
}
