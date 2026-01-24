import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FetchingError } from '@/shared/components/ui/FetchingError';

// Mock i18n
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('FetchingError', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render error message', () => {
    render(<FetchingError message="Test error message" />);
    
    expect(screen.getByText('common.error')).toBeInTheDocument();
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('should render retry button when onRetry is provided', () => {
    const mockRetry = vi.fn();
    
    render(<FetchingError message="Test error" onRetry={mockRetry} />);
    
    const retryButton = screen.getByText(/retry|reintentar/i);
    expect(retryButton).toBeInTheDocument();
    
    retryButton.click();
    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('should not render retry button when onRetry is not provided', () => {
    render(<FetchingError message="Test error" />);
    
    const retryButton = screen.queryByText(/retry|reintentar/i);
    expect(retryButton).not.toBeInTheDocument();
  });
});
