/**
 * Base path of the Movies API.
 * In development, `ng serve` forwards every `/api` request to http://localhost:3000
 * (see proxy.conf.json), so the browser never makes a cross-origin request and the
 * API does not need CORS.
 */
export const API_BASE = '/api';

/** Pulls the API's `{ message }` text out of an HTTP error, with a fallback. */
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const body = (error as { error?: { message?: unknown } } | null)?.error;
  if (body && typeof body.message === 'string') {
    return body.message;
  }
  if ((error as { status?: number } | null)?.status === 0) {
    return 'Cannot reach the Movies API. Is it running on port 3000?';
  }
  return fallback;
}
