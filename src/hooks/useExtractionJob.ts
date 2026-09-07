'use client';

/**
 * Reusable polling hook for public extraction jobs.
 * Stops on completed/failed, cleans up on unmount, respects max timeout.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '@/config/app.config';
import { extractionRepository } from '@/lib/repositories/apiKey.repository';
import { getUserFacingErrorMessage } from '@/lib/api/errors';

export function useExtractionJob(options?: {
  intervalMs?: number;
  maxAttempts?: number;
}) {
  const intervalMs = options?.intervalMs ?? APP_CONFIG.POLL_INTERVAL_MS;
  const maxAttempts = options?.maxAttempts ?? APP_CONFIG.POLL_MAX_ATTEMPTS;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;
    return () => {
      cancelledRef.current = true;
    };
  }, []);

  const run = useCallback(
    async (
      file: File | null,
      apiKey: string,
      opts: { includeMetadata?: boolean } = {}
    ) => {
      setIsLoading(true);
      setError(null);
      setResult(null);
      try {
        // Repository handles mock vs API and internal polling for 202 responses
        const data = await extractionRepository.runPlayground(file, apiKey, opts);
        if (!cancelledRef.current) {
          setResult(data);
        }
        return data;
      } catch (err) {
        const msg = getUserFacingErrorMessage(err);
        if (!cancelledRef.current) setError(msg);
        throw err;
      } finally {
        if (!cancelledRef.current) setIsLoading(false);
      }
    },
    []
  );

  const pollJob = useCallback(
    async (jobId: string, apiKey: string, includeMetadata = false) => {
      setIsLoading(true);
      setError(null);
      try {
        for (let i = 0; i < maxAttempts; i++) {
          if (cancelledRef.current) return null;
          const job = await extractionRepository.getJob(jobId, apiKey, includeMetadata);
          if (job.status === 'completed' || job.status === 'failed') {
            setResult(job);
            return job;
          }
          await new Promise((r) => setTimeout(r, intervalMs));
        }
        throw new Error('Extraction job timed out.');
      } catch (err) {
        const msg = getUserFacingErrorMessage(err);
        setError(msg);
        throw err;
      } finally {
        if (!cancelledRef.current) setIsLoading(false);
      }
    },
    [intervalMs, maxAttempts]
  );

  return { run, pollJob, isLoading, error, result, setResult };
}
