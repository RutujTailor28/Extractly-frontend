import { apiDelete, apiGet, apiPost } from './client';
import type {
  ApiKeyCreateResponseApi,
  ApiKeyListItemApi,
  ApiUsageResponseApi,
} from '@/types/api-responses';

export async function createApiKey(body: {
  label: string;
  rate_limit?: number;
}): Promise<ApiKeyCreateResponseApi> {
  return apiPost<ApiKeyCreateResponseApi>('/api/v1/api-keys', body);
}

export async function listApiKeys(): Promise<{ api_keys: ApiKeyListItemApi[] }> {
  return apiGet('/api/v1/api-keys');
}

export async function revokeApiKey(keyId: string) {
  return apiDelete<{ success: boolean; message: string }>(`/api/v1/api-keys/${keyId}`);
}

export async function getApiUsage(days = 30): Promise<ApiUsageResponseApi> {
  return apiGet<ApiUsageResponseApi>('/api/v1/api-usage', { params: { days } });
}
