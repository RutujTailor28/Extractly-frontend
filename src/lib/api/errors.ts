/**
 * Centralized API error mapping → user-friendly messages.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly raw?: unknown;

  constructor(message: string, status: number, code?: string, raw?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.raw = raw;
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Invalid request. Please check your input and try again.',
  401: 'Authentication required. Please provide a valid API key.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  409: 'This action conflicts with the current state. Refresh and try again.',
  422: 'Validation failed. Please check the submitted data.',
  429: 'Rate limit exceeded. Please try again later.',
  500: 'Something went wrong on the server. Please try again.',
  503: 'The service is temporarily unavailable. Please try again shortly.',
};

function extractDetail(data: unknown): { message?: string; code?: string } {
  if (!data || typeof data !== 'object') return {};
  const d = data as Record<string, unknown>;

  // {"detail":"string"}
  if (typeof d.detail === 'string') {
    return { message: d.detail, code: typeof d.code === 'string' ? d.code : undefined };
  }

  // {"detail":{"detail":"...","code":"..."}}
  if (d.detail && typeof d.detail === 'object') {
    const nested = d.detail as Record<string, unknown>;
    if (typeof nested.detail === 'string') {
      return {
        message: nested.detail,
        code: typeof nested.code === 'string' ? nested.code : undefined,
      };
    }
    // {"detail":{"error":{"code","message"}}}
    if (nested.error && typeof nested.error === 'object') {
      const err = nested.error as Record<string, unknown>;
      return {
        message: typeof err.message === 'string' ? err.message : undefined,
        code: typeof err.code === 'string' ? err.code : undefined,
      };
    }
  }

  if (typeof d.message === 'string') return { message: d.message };
  return {};
}

export function toApiError(status: number, data: unknown, fallback?: string): ApiError {
  const { message, code } = extractDetail(data);
  const friendly =
    message ||
    STATUS_MESSAGES[status] ||
    fallback ||
    (status === 0
      ? 'Unable to reach the server. Check that the backend is running.'
      : `Request failed (${status}).`);
  return new ApiError(friendly, status, code, data);
}

export function getUserFacingErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred.';
}
