import { logger } from './logger';

export interface ApiError {
  message: string;
  statusCode: number;
  path?: string;
  timestamp?: string;
}

/** Builds ?key=val&... from record; skips undefined, empty string, and "all". */
export function buildQueryParams(
  params: Record<string, string | number | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '' && v !== 'all')
      search.set(k, String(v));
  }
  const q = search.toString();
  return q ? `?${q}` : '';
}

/**
 * Extracts payload from API responses.
 * Handles wrapped format: { data: { data, total, page, ... } } and plain { data }.
 */
export function extractResponseData<T>(
  response: { data?: T | { data: T } } | null | undefined,
): T | null {
  if (!response?.data) {
    logger.warn('extractResponseData: response or response.data missing', response);
    return null;
  }

  const raw = response.data;
  if (typeof raw === 'object' && raw !== null && 'data' in raw) {
    return (raw as { data: T }).data;
  }

  return raw as T;
}
