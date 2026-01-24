import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ReservationsService } from '@/modules/reservations/services';
import { http } from '@/shared/libs/Axios';

vi.mock('@/shared/libs/Axios', () => ({
  http: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('ReservationsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getReservations', () => {
    it('should fetch reservations with pagination', async () => {
      const mockData = {
        data: [
          { id: 1, clientEmail: 'test@example.com' },
        ],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };
      const mockResponse = {
        data: { data: mockData },
      };

      vi.mocked(http.get).mockResolvedValue(mockResponse);

      const service = new ReservationsService();
      const result = await service.getReservations(1, 10);

      expect(http.get).toHaveBeenCalledWith('/reservations?page=1&limit=10');
      expect(result).toEqual(mockData);
    });

    it('should include search and status filters when provided', async () => {
      const mockResponse = { data: { data: [], total: 0, page: 1, limit: 10, totalPages: 0 } };
      vi.mocked(http.get).mockResolvedValue(mockResponse);

      const service = new ReservationsService();
      await service.getReservations(1, 10, 'test', 'active');

      expect(http.get).toHaveBeenCalledWith('/reservations?page=1&limit=10&search=test&status=active');
    });
  });

  describe('createReservation', () => {
    it('should create a reservation', async () => {
      const mockReservation = {
        spaceId: 1,
        clientEmail: 'test@example.com',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T10:00:00Z',
        endTime: '2025-01-25T11:00:00Z',
      };

      const mockResponse = { data: { data: { id: 1, ...mockReservation } } };
      vi.mocked(http.post).mockResolvedValue(mockResponse);

      const service = new ReservationsService();
      const result = await service.createReservation(mockReservation);

      expect(http.post).toHaveBeenCalledWith('/reservations', mockReservation);
      expect(result).toEqual(mockResponse.data.data);
    });
  });

  describe('updateReservation', () => {
    it('should update a reservation', async () => {
      const updateData = { clientEmail: 'updated@example.com' };
      const mockResponse = { data: { data: { id: 1, ...updateData } } };
      vi.mocked(http.patch).mockResolvedValue(mockResponse);

      const service = new ReservationsService();
      const result = await service.updateReservation(1, updateData);

      expect(http.patch).toHaveBeenCalledWith('/reservations/1', updateData);
      expect(result).toEqual(mockResponse.data.data);
    });
  });

  describe('deleteReservation', () => {
    it('should delete a reservation', async () => {
      vi.mocked(http.delete).mockResolvedValue({ data: { data: { success: true } } });

      const service = new ReservationsService();
      await service.deleteReservation(1);

      expect(http.delete).toHaveBeenCalledWith('/reservations/1');
    });
  });

  describe('checkSpacesAvailability', () => {
    it('should check availability for multiple spaces', async () => {
      const mockResponse = {
        data: {
          data: {
            1: [{ id: 1, spaceId: 1 }],
            2: [],
          },
        },
      };
      vi.mocked(http.get).mockResolvedValue(mockResponse);

      const service = new ReservationsService();
      const result = await service.checkSpacesAvailability([1, 2]);

      expect(http.get).toHaveBeenCalledWith('/reservations/spaces/availability?spaceIds=1,2');
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should return empty object when no spaceIds provided', async () => {
      const service = new ReservationsService();
      const result = await service.checkSpacesAvailability([]);

      expect(result).toEqual({});
      expect(http.get).not.toHaveBeenCalled();
    });
  });
});
