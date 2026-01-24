import { describe, it, expect } from 'vitest';
import { extractResponseData } from '@/shared/utils/apiResponse';

describe('extractResponseData', () => {
  it('should extract data from wrapped response', () => {
    const response = {
      data: {
        data: { id: 1, name: 'Test' },
      },
    };

    const result = extractResponseData(response);
    expect(result).toEqual({ id: 1, name: 'Test' });
  });

  it('should return data directly when not wrapped', () => {
    const response = {
      data: { id: 1, name: 'Test' },
    };

    const result = extractResponseData(response);
    expect(result).toEqual({ id: 1, name: 'Test' });
  });

  it('should handle array data', () => {
    const response = {
      data: {
        data: [{ id: 1 }, { id: 2 }],
      },
    };

    const result = extractResponseData(response);
    expect(result).toEqual([{ id: 1 }, { id: 2 }]);
  });
});
