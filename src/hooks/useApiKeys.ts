'use client';

import { useCallback, useEffect, useState } from 'react';
import { APP_CONFIG } from '@/config/app.config';
import { apiKeyRepository } from '@/lib/repositories/apiKey.repository';
import { getUserFacingErrorMessage } from '@/lib/api/errors';
import { useAppStore } from '@/store/useAppStore';
import type { ApiKey, ApiUsageStats } from '@/types/api';

export function useApiKeys() {
  const storeKeys = useAppStore((s) => s.apiKeys);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>(storeKeys);
  const [usage, setUsage] = useState<ApiUsageStats>(useAppStore.getState().apiUsage);
  const [isLoading, setIsLoading] = useState(APP_CONFIG.USE_API);
  const [error, setError] = useState<string | null>(null);
  const [createdKey, setCreatedKey] = useState<ApiKey | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [keys, usageStats] = await Promise.all([
        apiKeyRepository.listKeys(useAppStore.getState().apiKeys),
        apiKeyRepository.getUsage(30),
      ]);
      setApiKeys(keys);
      setUsage(usageStats);
      useAppStore.setState({ apiKeys: keys, apiUsage: usageStats });
    } catch (err) {
      setError(getUserFacingErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createKey = async (label: string, rateLimit = 60) => {
    const key = await apiKeyRepository.createKey(label, rateLimit);
    setCreatedKey(key);
    const listKey = { ...key, rawKey: undefined };
    setApiKeys((prev) => [key, ...prev]);
    useAppStore.setState({
      apiKeys: [listKey, ...useAppStore.getState().apiKeys.filter((k) => k.id !== key.id)],
    });
    return key;
  };

  const revokeKey = async (keyId: string) => {
    await apiKeyRepository.revokeKey(keyId);
    setApiKeys((prev) => prev.map((k) => (k.id === keyId ? { ...k, revoked: true } : k)));
    useAppStore.setState({
      apiKeys: useAppStore.getState().apiKeys.map((k) =>
        k.id === keyId ? { ...k, revoked: true } : k
      ),
    });
  };

  const clearCreatedKey = () => setCreatedKey(null);

  return {
    apiKeys,
    usage,
    isLoading,
    error,
    createdKey,
    clearCreatedKey,
    createKey,
    revokeKey,
    refresh,
  };
}
