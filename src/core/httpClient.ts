/**
 * Shared HTTP client with automatic retry, unified error format, and request logging.
 *
 * All HTTP requests across ALL tools must go through this module.
 * Built on top of the native `fetch` available in Node.js 22+.
 *
 * @module core/httpClient
 */

/** Options accepted by {@link httpRequest}. */
export interface RequestOptions {
  /** HTTP method (default: GET). */
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Additional request headers merged on top of Content-Type: application/json. */
  headers?: Record<string, string>;
  /** Request body — will be JSON-serialised automatically. */
  body?: unknown;
  /** Total number of attempts including the first one (default: 3). */
  retries?: number;
  /** Milliseconds to wait between retry attempts (default: 1000). */
  retryDelay?: number;
}

/**
 * Structured HTTP error that preserves status code and raw response body.
 * Thrown by {@link httpRequest} on non-2xx responses.
 */
export class HttpError extends Error {
  /** @param status    - HTTP status code (e.g. 403) */
  /** @param statusText - HTTP reason phrase (e.g. "Forbidden") */
  /** @param body       - Raw response body text */
  /** @param url        - Request URL for context */
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly body: string,
    public readonly url: string,
  ) {
    super(`HTTP ${status} ${statusText} — ${url}\n${body}`);
    this.name = 'HttpError';
  }
}

/**
 * Performs an HTTP request with automatic retry on 5xx / network errors.
 *
 * Retry policy:
 *  - 4xx client errors are NOT retried — they are thrown immediately.
 *  - 5xx server errors and network failures are retried up to `retries` times.
 *
 * @param url     - Target URL.
 * @param options - Request options.
 * @returns Parsed JSON response body typed as `T`.
 * @throws {HttpError} On non-2xx responses (after retries for 5xx).
 * @throws {Error}     On network failures (after retries).
 */
export async function httpRequest<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', headers = {}, body, retries = 3, retryDelay = 1000 } = options;

  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      log(
        `${method} ${url}` + (attempt > 1 ? ` (retry ${attempt - 1}/${retries - 1})` : ''),
      );

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });

      const responseText = await response.text();

      if (!response.ok) {
        const err = new HttpError(response.status, response.statusText, responseText, url);
        // 4xx: client error — do not retry
        if (response.status >= 400 && response.status < 500) {
          throw err;
        }
        // 5xx: server error — fall through to retry logic
        throw err;
      }

      if (responseText === '') {
        return undefined as T;
      }

      return JSON.parse(responseText) as T;
    } catch (error) {
      lastError = error as Error;

      // Never retry 4xx errors
      if (error instanceof HttpError && error.status >= 400 && error.status < 500) {
        throw error;
      }

      if (attempt < retries) {
        log(
          `Request failed (attempt ${attempt}/${retries}), retrying in ${retryDelay}ms — ${String(lastError)}`,
        );
        await sleep(retryDelay);
      }
    }
  }

  throw lastError ?? new Error(`[httpClient] Unknown error requesting ${url}`);
}

/**
 * Writes a log line to stderr.
 * Respects LOG_LEVEL=silent to suppress output.
 * Reads process.env directly to avoid a circular dependency with config.ts.
 */
function log(message: string): void {
  if ((process.env['LOG_LEVEL'] ?? 'info') !== 'silent') {
    console.error(`[httpClient] ${message}`);
  }
}

/** Returns a Promise that resolves after `ms` milliseconds. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
