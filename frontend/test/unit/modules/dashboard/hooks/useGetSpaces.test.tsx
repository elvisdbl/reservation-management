import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGetSpaces } from '@/modules/dashboard/hooks/useGetSpaces';
import { dashboardService } from '@/modules/dashboard/services';

vi.mock('@/modules/dashboard/services', () => ({
  dashboardService: { getSpaces: vi.fn() },
}));

describe('useGetSpaces', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  it('should fetch spaces successfully', async () => {
    const mockSpaces = [
      { id: 1, name: 'Space 1' },
      { id: 2, name: 'Space 2' },
    ];
    const mockData = {
      data: mockSpaces,
      total: 2,
      page: 1,
      limit: 10,
      totalPages: 1,
    };
    vi.mocked(dashboardService.getSpaces).mockResolvedValue(
      mockData as import('@/shared/utils/interfaces/Spaces').SpaceList,
    );

    const { result } = renderHook(() => useGetSpaces(1, 10), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.spaces).toEqual(mockSpaces);
    expect(result.current.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
    });
  });

  it('should handle loading state', () => {
    vi.mocked(dashboardService.getSpaces).mockImplementation(
      () => new Promise(() => {}),
    );

    const { result } = renderHook(() => useGetSpaces(1, 10), { wrapper });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.spaces).toEqual([]);
  });

  it('should handle error state', async () => {
    vi.mocked(dashboardService.getSpaces).mockRejectedValue(
      new Error('Network error'),
    );

    const { result } = renderHook(() => useGetSpaces(1, 10), { wrapper });

    await waitFor(
      () => expect(result.current.isError).toBe(true),
      { timeout: 3000 },
    );

    expect(result.current.isError).toBe(true);
    expect(result.current.spaces).toEqual([]);
  });

  it('should pass search and type parameters', async () => {
    const mockGetSpaces = vi.fn().mockResolvedValue({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });
    vi.mocked(dashboardService.getSpaces).mockImplementation(mockGetSpaces);

    renderHook(() => useGetSpaces(1, 10, 'test', 'meeting'), { wrapper });

    await waitFor(() => {
      expect(mockGetSpaces).toHaveBeenCalledWith(1, 10, 'test', 'meeting');
    });
  });
});
