import { apiGet, apiPost } from './client';
import type {
  IntegrationHistoryApi,
  IntegrationPreviewApi,
  IntegrationSendResponseApi,
} from '@/types/api-responses';

const doc = (id: string) => `/api/v1/documents/${id}`;

export async function getIntegrationPreview(id: string): Promise<IntegrationPreviewApi> {
  return apiGet<IntegrationPreviewApi>(`${doc(id)}/integration-preview`);
}

export async function sendToAccounting(
  id: string,
  provider: string = 'mock'
): Promise<IntegrationSendResponseApi> {
  return apiPost<IntegrationSendResponseApi>(`${doc(id)}/send-to-accounting`, { provider });
}

export async function getIntegrationHistory(id: string): Promise<IntegrationHistoryApi> {
  return apiGet<IntegrationHistoryApi>(`${doc(id)}/integration-history`);
}
