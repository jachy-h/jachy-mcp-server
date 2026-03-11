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
export declare class HttpError extends Error {
    readonly status: number;
    readonly statusText: string;
    readonly body: string;
    readonly url: string;
    /** @param status    - HTTP status code (e.g. 403) */
    /** @param statusText - HTTP reason phrase (e.g. "Forbidden") */
    /** @param body       - Raw response body text */
    /** @param url        - Request URL for context */
    constructor(status: number, statusText: string, body: string, url: string);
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
export declare function httpRequest<T>(url: string, options?: RequestOptions): Promise<T>;
//# sourceMappingURL=httpClient.d.ts.map