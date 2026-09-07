import type { ApiKeyCreateResponseApi, ApiKeyListItemApi, ApiUsageResponseApi } from '@/types/api-responses';
import type { ApiKey, ApiUsageStats } from '@/types/api';

export function mapApiKeyListItem(item: ApiKeyListItemApi): ApiKey {
  const prefix = item.prefix || 'ext_live_';
  return {
    id: item.id,
    name: item.label,
    keyPrefix: prefix,
    maskedKey: `${prefix}••••••••••••`,
    environment: prefix.includes('test') ? 'sandbox' : 'production',
    createdAt: item.created_at ? item.created_at.split('T')[0] : '',
    lastUsedAt: item.last_used_at
      ? new Date(item.last_used_at).toLocaleString()
      : 'Never',
    revoked: Boolean(item.revoked_at),
  };
}

export function mapApiKeyCreate(res: ApiKeyCreateResponseApi): ApiKey {
  return {
    id: res.id,
    name: res.label,
    keyPrefix: res.prefix,
    maskedKey: `${res.prefix}••••••••••••`,
    rawKey: res.api_key,
    environment: res.prefix.includes('test') ? 'sandbox' : 'production',
    createdAt: res.created_at ? res.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
    lastUsedAt: 'Never',
    revoked: false,
  };
}

export function mapApiUsage(res: ApiUsageResponseApi): ApiUsageStats & {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  rateLimitedRequests: number;
  requestsByDay: { date: string; count: number }[];
  requestsByEndpoint: { endpoint: string; count: number }[];
} {
  const today = res.requests_by_day[res.requests_by_day.length - 1];
  const failedPct =
    res.total_requests > 0
      ? Math.round((res.failed_requests / res.total_requests) * 10000) / 100
      : 0;

  return {
    requestsToday: today?.count ?? res.total_requests,
    dailyLimit: 10_000,
    averageResponseTimeMs: Math.round(res.average_latency_ms ?? 0),
    errorRatePercentage: failedPct,
    totalRequests: res.total_requests,
    successfulRequests: res.successful_requests,
    failedRequests: res.failed_requests,
    rateLimitedRequests: res.rate_limited_requests,
    requestsByDay: res.requests_by_day,
    requestsByEndpoint: res.requests_by_endpoint,
  };
}
