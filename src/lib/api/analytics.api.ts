import { apiGet } from './client';
import type {
  AccuracyAnalyticsApi,
  AnalyticsOverviewApi,
  TrendAnalyticsApi,
} from '@/types/api-responses';

const BASE = '/api/v1/analytics';

export async function getOverview(days = 30): Promise<AnalyticsOverviewApi> {
  return apiGet<AnalyticsOverviewApi>(`${BASE}/overview`, { params: { days } });
}

export async function getAccuracy(params: {
  days?: number;
  vendor_id?: string;
  field_name?: string;
  group_by?: string;
} = {}): Promise<AccuracyAnalyticsApi> {
  return apiGet<AccuracyAnalyticsApi>(`${BASE}/accuracy`, { params });
}

export async function getVendorAnalytics(params: {
  limit?: number;
  sort_by?: string;
  sort_order?: string;
} = {}) {
  return apiGet(`${BASE}/vendors`, { params });
}

export async function getTrends(params: {
  days?: number;
  metric?: string;
  group_by?: string;
} = {}): Promise<TrendAnalyticsApi> {
  return apiGet<TrendAnalyticsApi>(`${BASE}/trends`, { params });
}
