/**
 * Central application data-mode configuration.
 *
 * Configure via extractly/.env.local only (Next.js loads it automatically):
 *   NEXT_PUBLIC_USE_API=false → mock UI + local Gemini AI + localStorage
 *   NEXT_PUBLIC_USE_API=true  → FastAPI backend
 *
 * Do NOT silently fall back to mock data when USE_API is true.
 */

const envUseApi = process.env.NEXT_PUBLIC_USE_API;

/** Primary toggle. Env wins when set to "true" or "false"; otherwise use this default. */
const DEFAULT_USE_API = false;

export const APP_CONFIG = {
  /**
   * When true, repositories call the FastAPI backend.
   * When false, repositories return mock data from src/data/*.
   */
  USE_API:
    envUseApi === "true"
      ? true
      : envUseApi === "false"
        ? false
        : DEFAULT_USE_API,

  /** Backend base URL (no trailing slash). */
  API_BASE_URL: (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
  ).replace(/\/$/, ""),

  /** Default request timeout in ms. */
  API_TIMEOUT_MS: 30_000,

  /** Polling for document processing / public extract jobs. */
  POLL_INTERVAL_MS: 2_000,
  POLL_MAX_ATTEMPTS: 90,

  /**
   * Browser Gemini key for mock mode (USE_API=false).
   * Exposed to the client — use a restricted key for demos only.
   */
  LOCAL_GEMINI_API_KEY: (process.env.NEXT_PUBLIC_GEMINI_API_KEY || "").trim(),

  /** Model for local mock+AI extraction. */
  LOCAL_GEMINI_MODEL: (
    process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-2.5-flash"
  ).trim(),
} as const;

/** Convenience re-export for short checks. */
export const USE_API = APP_CONFIG.USE_API;
