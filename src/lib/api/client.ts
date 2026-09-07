/**
 * Central Axios API client for Extractly backend.
 * Components must not call fetch/axios directly — use repositories → api modules.
 */

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { APP_CONFIG } from '@/config/app.config';
import { ApiError, toApiError } from './errors';

export const apiClient: AxiosInstance = axios.create({
  baseURL: APP_CONFIG.API_BASE_URL,
  timeout: APP_CONFIG.API_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(
        new ApiError('Request timed out. Please try again.', 0, 'TIMEOUT')
      );
    }
    if (!error.response) {
      return Promise.reject(
        toApiError(0, null, 'Unable to reach the server. Check that the backend is running.')
      );
    }
    return Promise.reject(toApiError(error.response.status, error.response.data));
  }
);

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.get<T>(url, config);
  return res.data;
}

export async function apiPost<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const res = await apiClient.post<T>(url, data, config);
  return res.data;
}

export async function apiPatch<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  const res = await apiClient.patch<T>(url, data, config);
  return res.data;
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.delete<T>(url, config);
  return res.data;
}

/** Download binary responses (export CSV/XLSX/JSON). */
export async function apiDownload(
  url: string,
  params?: Record<string, string | number | boolean | undefined | null>
): Promise<{ blob: Blob; filename: string }> {
  const res = await apiClient.get(url, {
    params,
    responseType: 'blob',
  });

  const disposition = res.headers['content-disposition'] as string | undefined;
  let filename = 'download';
  if (disposition) {
    const match = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
    if (match?.[1]) {
      filename = match[1].replace(/['"]/g, '');
    }
  }

  return { blob: res.data as Blob, filename };
}

/** Trigger a browser download from a Blob. */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
