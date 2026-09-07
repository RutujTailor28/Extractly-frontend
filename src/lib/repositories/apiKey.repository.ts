import { APP_CONFIG } from '@/config/app.config';
import { INITIAL_API_KEYS, INITIAL_API_USAGE, SAMPLE_PLAYGROUND_RESPONSES } from '@/data/api';
import * as apiKeysApi from '@/lib/api/apiKeys.api';
import * as publicExtractionApi from '@/lib/api/publicExtraction.api';
import { mapApiKeyCreate, mapApiKeyListItem, mapApiUsage } from '@/lib/mappers/apiKey.mapper';
import type { ApiKey, ApiUsageStats } from '@/types/api';

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export const apiKeyRepository = {
  async listKeys(mockKeys: ApiKey[] = INITIAL_API_KEYS): Promise<ApiKey[]> {
    if (!APP_CONFIG.USE_API) {
      await delay(80);
      return mockKeys;
    }
    const res = await apiKeysApi.listApiKeys();
    return res.api_keys.map(mapApiKeyListItem);
  },

  async createKey(label: string, rateLimit = 60): Promise<ApiKey> {
    if (!APP_CONFIG.USE_API) {
      const rand =
        Math.random().toString(36).substring(2, 10) +
        Math.random().toString(36).substring(2, 10);
      const prefix = 'ex_live_';
      const rawKey = prefix + rand;
      return {
        id: 'key_' + Date.now(),
        name: label,
        keyPrefix: prefix,
        maskedKey: `${prefix}••••••••••••${rand.slice(-4)}`,
        rawKey,
        environment: 'production',
        createdAt: new Date().toISOString().split('T')[0],
        lastUsedAt: 'Never',
        revoked: false,
      };
    }
    const res = await apiKeysApi.createApiKey({ label, rate_limit: rateLimit });
    return mapApiKeyCreate(res);
  },

  async revokeKey(keyId: string): Promise<void> {
    if (!APP_CONFIG.USE_API) return;
    await apiKeysApi.revokeApiKey(keyId);
  },

  async getUsage(days = 30): Promise<ApiUsageStats> {
    if (!APP_CONFIG.USE_API) {
      await delay(80);
      return { ...INITIAL_API_USAGE };
    }
    const res = await apiKeysApi.getApiUsage(days);
    return mapApiUsage(res);
  },
};

export const extractionRepository = {
  async runPlayground(
    file: File | null,
    apiKey: string,
    options: { includeMetadata?: boolean } = {}
  ): Promise<unknown> {
    if (!APP_CONFIG.USE_API) {
      await delay(900);
      return SAMPLE_PLAYGROUND_RESPONSES.invoice;
    }

    if (!file) {
      throw new Error('Select a file to extract.');
    }
    if (!apiKey.trim()) {
      throw new Error('Enter an API key to call the public extract endpoint.');
    }

    const { status, data } = await publicExtractionApi.publicExtract(file, apiKey.trim(), {
      include_metadata: options.includeMetadata,
    });

    if (status === 200) return data;

    // 202 — poll job
    const accepted = data as { job_id: string };
    const max = APP_CONFIG.POLL_MAX_ATTEMPTS;
    for (let i = 0; i < max; i++) {
      await delay(APP_CONFIG.POLL_INTERVAL_MS);
      const job = await publicExtractionApi.getExtractionJob(
        accepted.job_id,
        apiKey.trim(),
        options.includeMetadata
      );
      if (job.status === 'completed' || job.status === 'failed') {
        return job;
      }
    }
    throw new Error('Extraction job timed out. Check job status later.');
  },

  async getJob(jobId: string, apiKey: string, includeMetadata = false) {
    if (!APP_CONFIG.USE_API) {
      return {
        job_id: jobId,
        status: 'completed' as const,
        document_id: 'doc_mock',
        created_at: new Date().toISOString(),
        result: SAMPLE_PLAYGROUND_RESPONSES.invoice,
        metadata: null,
        error: null,
        webhook: null,
      };
    }
    return publicExtractionApi.getExtractionJob(jobId, apiKey, includeMetadata);
  },
};
