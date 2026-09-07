import { APP_CONFIG } from '@/config/app.config';
import { INITIAL_VENDORS } from '@/data/vendors';
import * as vendorsApi from '@/lib/api/vendors.api';
import { mapVendorDetail, mapVendorListItem } from '@/lib/mappers/vendor.mapper';
import type { Vendor, VendorExtractionHint } from '@/types/vendor';

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export const vendorRepository = {
  async getVendors(
    params: { page?: number; page_size?: number; search?: string } = {},
    mockVendors: Vendor[] = INITIAL_VENDORS
  ): Promise<{ items: Vendor[]; total: number }> {
    if (!APP_CONFIG.USE_API) {
      await delay(100);
      let items = [...mockVendors];
      if (params.search?.trim()) {
        const q = params.search.toLowerCase();
        items = items.filter(
          (v) =>
            v.name.toLowerCase().includes(q) ||
            v.taxId.toLowerCase().includes(q) ||
            v.category.toLowerCase().includes(q)
        );
      }
      return { items, total: items.length };
    }

    const res = await vendorsApi.listVendors({
      page: params.page ?? 1,
      page_size: params.page_size ?? 100,
      search: params.search,
    });

    return {
      items: res.items.map(mapVendorListItem),
      total: res.pagination.total,
    };
  },

  async getVendor(
    id: string,
    mockVendors: Vendor[] = INITIAL_VENDORS
  ): Promise<Vendor | null> {
    if (!APP_CONFIG.USE_API) {
      return mockVendors.find((v) => v.id === id) ?? null;
    }
    const detail = await vendorsApi.getVendor(id);
    return mapVendorDetail(detail);
  },

  async addHint(
    vendorId: string,
    hint: Omit<VendorExtractionHint, 'id' | 'createdAt'>
  ): Promise<VendorExtractionHint | null> {
    if (!APP_CONFIG.USE_API) {
      return {
        id: 'hint_' + Date.now(),
        ...hint,
        createdAt: new Date().toISOString().split('T')[0],
      };
    }

    await vendorsApi.patchVendorHints(vendorId, {
      operation: 'add',
      hint: {
        type: 'manual',
        source: 'manual',
        field: hint.field,
        message: hint.hint,
        priority: 'medium',
        evidence_count: 1,
        value: hint.pattern ?? null,
      },
    });
    return null;
  },

  async deleteHint(vendorId: string, hintId: string): Promise<void> {
    if (!APP_CONFIG.USE_API) return;
    await vendorsApi.patchVendorHints(vendorId, {
      operation: 'delete',
      hint_id: hintId,
    });
  },
};
