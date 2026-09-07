import axios from 'axios';
import { APP_CONFIG } from '@/config/app.config';
import { toApiError } from './errors';
import type {
  ExtractionCompletedApi,
  ExtractionJobAcceptedApi,
  ExtractionJobStatusApi,
} from '@/types/api-responses';

/**
 * Public extract endpoints require X-API-Key.
 * Uses a dedicated axios call so the key is never attached to the main client.
 */
export async function publicExtract(
  file: File,
  apiKey: string,
  options: {
    include_metadata?: boolean;
    webhook_url?: string;
    metadata?: string;
  } = {}
): Promise<{ status: number; data: ExtractionCompletedApi | ExtractionJobAcceptedApi }> {
  const form = new FormData();
  form.append('file', file);
  if (options.webhook_url) form.append('webhook_url', options.webhook_url);
  if (options.metadata) form.append('metadata', options.metadata);

  try {
    const res = await axios.post<ExtractionCompletedApi | ExtractionJobAcceptedApi>(
      `${APP_CONFIG.API_BASE_URL}/api/v1/extract`,
      form,
      {
        params: { include_metadata: options.include_metadata ?? false },
        headers: {
          'X-API-Key': apiKey,
          Accept: 'application/json',
        },
        timeout: 120_000,
        validateStatus: (s) => s === 200 || s === 202,
      }
    );
    return { status: res.status, data: res.data };
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      throw toApiError(err.response.status, err.response.data);
    }
    throw toApiError(0, null, 'Unable to reach the server.');
  }
}

export async function getExtractionJob(
  jobId: string,
  apiKey: string,
  includeMetadata = false
): Promise<ExtractionJobStatusApi> {
  try {
    const res = await axios.get<ExtractionJobStatusApi>(
      `${APP_CONFIG.API_BASE_URL}/api/v1/extract/${jobId}`,
      {
        params: { include_metadata: includeMetadata },
        headers: { 'X-API-Key': apiKey, Accept: 'application/json' },
        timeout: APP_CONFIG.API_TIMEOUT_MS,
      }
    );
    return res.data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response) {
      throw toApiError(err.response.status, err.response.data);
    }
    throw toApiError(0, null, 'Unable to reach the server.');
  }
}
