import { apiGet, apiPatch, apiPost } from './client';
import type { VendorDetailResponseApi, VendorListResponseApi } from '@/types/api-responses';

const BASE = '/api/v1/vendors';

export async function listVendors(params: {
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
} = {}): Promise<VendorListResponseApi> {
  return apiGet<VendorListResponseApi>(BASE, { params });
}

export async function getVendor(id: string): Promise<VendorDetailResponseApi> {
  return apiGet<VendorDetailResponseApi>(`${BASE}/${id}`);
}

export async function getVendorHints(id: string, source?: string) {
  return apiGet(`${BASE}/${id}/hints`, { params: source ? { source } : undefined });
}

export async function patchVendorHints(
  id: string,
  body: {
    operation: 'add' | 'update' | 'delete';
    hint?: Record<string, unknown>;
    hint_id?: string;
  }
) {
  return apiPatch(`${BASE}/${id}/hints`, body);
}

export async function analyzeVendorCorrections(id: string) {
  return apiPost(`${BASE}/${id}/analyze-corrections`);
}
