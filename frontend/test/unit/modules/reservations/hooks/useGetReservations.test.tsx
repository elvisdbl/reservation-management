import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGetReservations } from '@/modules/reservations/hooks/useGetReservations';
import { ReservationsService } from '@/modules/reservations/services';

vi.mock('@/modules/reservations/services', () => ({
  ReservationsService: vi.fn(),
}));

describe('useGetReservations', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  it('should fetch reservations successfully', async () => {
    const mockReservations = [
      { id: 1, clientEmail: 'test@example.com' },
    ];
    const mockData = {
      data: mockReservations,
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    };

    const mockGetReservations = vi.fn().mockResolvedValue(mockData);
    vi.mocked(ReservationsService).mockImplementation(() => ({
      getReservations: mockGetReservations,
    } as any));

    const { result } = renderHook(() => useGetReservations(1, 10), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.reservations).toEqual(mockReservations);
    expect(result.current.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
  });

  it('should pass search and status filters', async () => {
    const mockData = {
      data: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    };

    const mockGetReservations = vi.fn().mockResolvedValue(mockData);
    vi.mocked(ReservationsService).mockImplementation(() => ({
      getReservations: mockGetReservations,
    } as any));

    renderHook(() => useGetReservations(1, 10, 'test', 'active'), { wrapper });

    await waitFor(
      () => {
        expect(mockGetReservations).toHaveBeenCalledWith(1, 10, 'test', 'active');
      },
      { timeout: 2000 },
    );
  });
});
