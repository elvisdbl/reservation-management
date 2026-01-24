/**
 * Utility function to extract data from API responses
 * Handles both wrapped and unwrapped response formats
 */
export const extractResponseData = <T>(response: { data?: T | { data: T } }): T => {
  if (response.data && typeof response.data === 'object' && 'data' in response.data) {
    return (response.data as { data: T }).data;
  }
  return response.data as T;
};
