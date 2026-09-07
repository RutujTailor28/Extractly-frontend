import { apiClient, apiDelete, apiGet, apiPatch, apiPost } from './client';
import type {
  DocumentListParams,
  DocumentListResponseApi,
  DocumentUploadResponseApi,
  DocumentPageResponseApi,
} from '@/types/api-responses';

const BASE = '/api/v1/documents';

export async function listDocuments(
  params: DocumentListParams = {}
): Promise<DocumentListResponseApi> {
  return apiGet<DocumentListResponseApi>(BASE, { params });
}

export async function getDocumentDetail(id: string) {
  return apiGet(`${BASE}/${id}`);
}

export async function uploadDocuments(files: File[]): Promise<DocumentUploadResponseApi> {
  const form = new FormData();
  files.forEach((file) => form.append('files', file));
  const res = await apiClient.post<DocumentUploadResponseApi>(BASE, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120_000,
  });
  return res.data;
}

export async function updateDocument(
  id: string,
  body: { status?: string; source?: string }
) {
  return apiPatch(`${BASE}/${id}`, body);
}

export async function deleteDocument(id: string) {
  return apiDelete<{ message: string; id: string }>(`${BASE}/${id}`);
}

export async function getDocumentFileUrl(id: string) {
  return apiGet<{
    document_id: string;
    filename: string;
    mime_type: string;
    url: string;
    expires_in: number;
  }>(`${BASE}/${id}/file`);
}

export async function processDocument(id: string) {
  return apiPost(`${BASE}/${id}/process`);
}

export async function getDocumentPages(id: string) {
  return apiGet<{
    document_id: string;
    total_pages: number;
    pages: {
      page_number: number;
      width: number | null;
      height: number | null;
      mime_type: string | null;
      processing_metadata: unknown;
    }[];
  }>(`${BASE}/${id}/pages`);
}

export async function getDocumentPage(
  id: string,
  page: number
): Promise<DocumentPageResponseApi> {
  return apiGet<DocumentPageResponseApi>(`${BASE}/${id}/pages/${page}`);
}

export async function extractDocument(id: string) {
  return apiPost(`${BASE}/${id}/extract`);
}

export async function reextractDocument(id: string) {
  return apiPost(`${BASE}/${id}/reextract`);
}

export async function getExtraction(id: string) {
  return apiGet(`${BASE}/${id}/extraction`);
}
