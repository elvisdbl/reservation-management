import { describe, it, expect } from 'vitest';
import { extractResponseData, buildQueryParams } from '@/shared/utils/apiResponse';

describe('extractResponseData', () => {
  it('should extract data from wrapped response', () => {
    const response = {
      data: { data: { id: 1, name: 'Test' } },
    };
    expect(extractResponseData(response)).toEqual({ id: 1, name: 'Test' });
  });

  it('should return data directly when not wrapped', () => {
    const response = { data: { id: 1, name: 'Test' } };
    expect(extractResponseData(response)).toEqual({ id: 1, name: 'Test' });
  });

  it('should handle array data', () => {
    const response = {
      data: { data: [{ id: 1 }, { id: 2 }] },
    };
    expect(extractResponseData(response)).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it('should return null when response or data missing', () => {
    expect(extractResponseData(null)).toBeNull();
    expect(extractResponseData(undefined)).toBeNull();
    expect(extractResponseData({})).toBeNull();
    expect(extractResponseData({ data: null })).toBeNull();
  });
});

describe('buildQueryParams', () => {
  it('should build query string from params', () => {
    expect(buildQueryParams({ page: 1, limit: 10 })).toBe('?page=1&limit=10');
  });

  it('should skip undefined, empty string, and "all"', () => {
    expect(
      buildQueryParams({ page: 1, search: '', type: 'all', status: 'active' }),
    ).toBe('?page=1&status=active');
  });
});
