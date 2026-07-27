/**
 * Network Utility Layer with Exponential Backoff Retry & Resilient Connectivity Monitoring
 * Provides graceful management of transient connection failures to prevent premature offline states.
 */

export interface FetchWithRetryOptions {
  /** Maximum number of retry attempts (default: 3) */
  maxRetries?: number;
  /** Initial delay in milliseconds before first retry (default: 500) */
  initialDelayMs?: number;
  /** Maximum delay cap in milliseconds between retries (default: 8000) */
  maxDelayMs?: number;
  /** Exponential backoff multiplier factor (default: 2) */
  backoffFactor?: number;
  /** Add randomized jitter (±20%) to prevent synchronized retry storms (default: true) */
  jitter?: boolean;
  /** Timeout in milliseconds per attempt before aborting request (default: 10000) */
  timeoutMs?: number;
  /** HTTP status codes that trigger a retry (default: [408, 429, 500, 502, 503, 504]) */
  retryOnStatus?: number[];
  /** Callback fired before each retry attempt */
  onRetry?: (attempt: number, delayMs: number, errorOrStatus: any) => void;
}

const DEFAULT_RETRY_STATUSES = [408, 429, 500, 502, 503, 504];

/**
 * Calculates exponential backoff delay with optional randomized jitter.
 */
export function calculateBackoffDelay(
  attempt: number,
  initialDelayMs = 500,
  backoffFactor = 2,
  maxDelayMs = 8000,
  useJitter = true
): number {
  const exponentialDelay = initialDelayMs * Math.pow(backoffFactor, attempt - 1);
  const cappedDelay = Math.min(exponentialDelay, maxDelayMs);

  if (!useJitter) {
    return cappedDelay;
  }

  // Add jitter between -20% and +20%
  const jitterFactor = 0.8 + Math.random() * 0.4;
  return Math.round(cappedDelay * jitterFactor);
}

/**
 * Helper to pause execution for a given duration.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Enhanced `fetch` wrapper with built-in exponential backoff retry mechanism.
 * Handles transient network failures, HTTP 5xx server glitches, rate limits (429), and request timeouts.
 */
export async function fetchWithRetry(
  input: RequestInfo | URL,
  init?: RequestInit,
  options: FetchWithRetryOptions = {}
): Promise<Response> {
  const maxRetries = options.maxRetries ?? 3;
  const initialDelayMs = options.initialDelayMs ?? 500;
  const maxDelayMs = options.maxDelayMs ?? 8000;
  const backoffFactor = options.backoffFactor ?? 2;
  const useJitter = options.jitter ?? true;
  const timeoutMs = options.timeoutMs ?? 10000;
  const retryStatuses = options.retryOnStatus ?? DEFAULT_RETRY_STATUSES;

  let attempt = 0;
  let lastError: any = null;

  while (attempt <= maxRetries) {
    attempt++;

    // Setup abort controller for request timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    // Merge abort signal with existing signal if present
    const combinedSignal = init?.signal
      ? combineSignals(init.signal, controller.signal)
      : controller.signal;

    try {
      const response = await fetch(input, {
        ...init,
        signal: combinedSignal,
      });

      clearTimeout(timeoutId);

      // Check if response status indicates a transient failure that should be retried
      if (!response.ok && retryStatuses.includes(response.status) && attempt <= maxRetries) {
        const delayMs = calculateBackoffDelay(
          attempt,
          initialDelayMs,
          backoffFactor,
          maxDelayMs,
          useJitter
        );

        if (options.onRetry) {
          options.onRetry(attempt, delayMs, response.status);
        } else {
          console.warn(
            `[Network Retry] Request to ${input.toString()} failed with status ${response.status}. Retrying in ${delayMs}ms (Attempt ${attempt}/${maxRetries})...`
          );
        }

        await sleep(delayMs);
        continue;
      }

      return response;
    } catch (err: any) {
      clearTimeout(timeoutId);
      lastError = err;

      // Don't retry if manually aborted by caller (not by our timeout)
      if (err.name === "AbortError" && init?.signal?.aborted) {
        throw err;
      }

      if (attempt <= maxRetries) {
        const delayMs = calculateBackoffDelay(
          attempt,
          initialDelayMs,
          backoffFactor,
          maxDelayMs,
          useJitter
        );

        if (options.onRetry) {
          options.onRetry(attempt, delayMs, err);
        } else {
          console.warn(
            `[Network Retry] Request to ${input.toString()} encountered transient error: ${err.message || err}. Retrying in ${delayMs}ms (Attempt ${attempt}/${maxRetries})...`
          );
        }

        await sleep(delayMs);
      } else {
        console.error(
          `[Network Error] All ${maxRetries} retries exhausted for ${input.toString()}. Last error:`,
          err
        );
        throw err;
      }
    }
  }

  throw lastError || new Error(`Failed to complete fetch to ${input.toString()}`);
}

/**
 * Combines two AbortSignals into a single signal.
 */
function combineSignals(signal1: AbortSignal, signal2: AbortSignal): AbortSignal {
  const controller = new AbortController();
  const onAbort = () => controller.abort();

  if (signal1.aborted || signal2.aborted) {
    controller.abort();
  } else {
    signal1.addEventListener("abort", onAbort, { once: true });
    signal2.addEventListener("abort", onAbort, { once: true });
  }

  return controller.signal;
}

/**
 * Performs a resilient connectivity ping using exponential backoff retry
 * to confirm whether live internet / server access is operational prior to triggering offline UI state.
 */
export async function checkLiveConnectivityWithRetry(
  pingUrl = "/favicon.jpg",
  options: FetchWithRetryOptions = {}
): Promise<boolean> {
  // First verify browser navigator status
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return false;
  }

  try {
    const url = `${pingUrl}?ping=${Date.now()}`;
    const res = await fetchWithRetry(
      url,
      { method: "HEAD", cache: "no-store" },
      {
        maxRetries: options.maxRetries ?? 2,
        initialDelayMs: options.initialDelayMs ?? 400,
        backoffFactor: 2,
        timeoutMs: options.timeoutMs ?? 4000,
        ...options,
      }
    );

    return res.ok || res.status < 500;
  } catch (err) {
    console.warn("[Connectivity Check] All backoff retries failed. Device is offline or server unreachable.");
    return false;
  }
}
