import { apiDelete, apiGet, apiPatch, apiPost } from './client';
import type {
  ApprovalResponseApi,
  BulkFieldCorrectionResponseApi,
  LineItemRecalculationResponseApi,
  ReviewDocumentResponseApi,
  ReviewHistoryApi,
} from '@/types/api-responses';

const doc = (id: string) => `/api/v1/documents/${id}`;

export async function getReviewDocument(id: string): Promise<ReviewDocumentResponseApi> {
  return apiGet<ReviewDocumentResponseApi>(`${doc(id)}/review`);
}

export async function correctFields(
  id: string,
  fields: { field_name: string; value: unknown }[]
): Promise<BulkFieldCorrectionResponseApi> {
  return apiPatch<BulkFieldCorrectionResponseApi>(`${doc(id)}/fields`, { fields });
}

export async function updateLineItems(
  id: string,
  line_items: {
    index: number;
    description?: unknown;
    quantity?: unknown;
    unit?: unknown;
    unit_price?: unknown;
    line_tax?: unknown;
    line_total?: unknown;
  }[]
): Promise<LineItemRecalculationResponseApi> {
  return apiPatch<LineItemRecalculationResponseApi>(`${doc(id)}/line-items`, { line_items });
}

export async function addLineItem(
  id: string,
  body: {
    description?: unknown;
    quantity?: unknown;
    unit?: unknown;
    unit_price?: unknown;
    line_tax?: unknown;
    line_total?: unknown;
  }
): Promise<LineItemRecalculationResponseApi> {
  return apiPost<LineItemRecalculationResponseApi>(`${doc(id)}/line-items`, body);
}

export async function deleteLineItem(
  id: string,
  itemIndex: number
): Promise<LineItemRecalculationResponseApi> {
  return apiDelete<LineItemRecalculationResponseApi>(`${doc(id)}/line-items/${itemIndex}`);
}

export async function approveDocument(
  id: string,
  options?: { force?: boolean; approved_by?: string }
): Promise<ApprovalResponseApi> {
  return apiPost<ApprovalResponseApi>(`${doc(id)}/approve`, {
    force: Boolean(options?.force),
    approved_by: options?.approved_by ?? undefined,
  });
}

export async function unapproveDocument(id: string): Promise<ApprovalResponseApi> {
  return apiPost<ApprovalResponseApi>(`${doc(id)}/unapprove`);
}

export async function getReviewHistory(id: string): Promise<ReviewHistoryApi> {
  return apiGet<ReviewHistoryApi>(`${doc(id)}/review-history`);
}

export async function getValidation(id: string, includeResolved = false) {
  return apiGet(`${doc(id)}/validation`, {
    params: { include_resolved: includeResolved },
  });
}

export async function resolveValidationFlag(id: string, flagId: string, resolved = true) {
  return apiPatch(`${doc(id)}/validation-flags/${flagId}`, { resolved });
}

export async function runValidation(id: string) {
  return apiPost(`${doc(id)}/validate`);
}
