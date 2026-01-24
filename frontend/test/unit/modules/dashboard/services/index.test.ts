import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DashboardService } from '@/modules/dashboard/services';
import { http } from '@/shared/libs/Axios';

vi.mock('@/shared/libs/Axios', () => ({
  http: {
    get: vi.fn(),
  },
}));

describe('DashboardService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getSpaces', () => {
    it('should fetch spaces with pagination', async () => {
      const mockData = {
        data: [
          { id: 1, name: 'Space 1' },
          { id: 2, name: 'Space 2' },
        ],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      };
      const mockResponse = {
        data: { data: mockData },
      };

      vi.mocked(http.get).mockResolvedValue(mockResponse);

      const service = new DashboardService();
      const result = await service.getSpaces(1, 10);

      expect(http.get).toHaveBeenCalledWith('/spaces?page=1&limit=10');
      expect(result).toEqual(mockData);
    });

    it('should include search parameter when provided', async () => {
      const mockResponse = { data: { data: [], total: 0, page: 1, limit: 10, totalPages: 0 } };
      vi.mocked(http.get).mockResolvedValue(mockResponse);

      const service = new DashboardService();
      await service.getSpaces(1, 10, 'test search');

      // URLSearchParams encodes spaces as +
      expect(http.get).toHaveBeenCalledWith('/spaces?page=1&limit=10&search=test+search');
    });

    it('should include type parameter when provided', async () => {
      const mockResponse = { data: { data: [], total: 0, page: 1, limit: 10, totalPages: 0 } };
      vi.mocked(http.get).mockResolvedValue(mockResponse);

      const service = new DashboardService();
      await service.getSpaces(1, 10, undefined, 'meeting');

      expect(http.get).toHaveBeenCalledWith('/spaces?page=1&limit=10&type=meeting');
    });
  });
});
