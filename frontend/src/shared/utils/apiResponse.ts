/**
 * Utility function to extract data from API responses
 * Handles both wrapped and unwrapped response formats
 */
export const extractResponseData = <T>(response: { data?: T | { data: T } }): T => {
  // Si response.data es undefined o null, retornar null/undefined según el tipo
  if (!response || !response.data) {
    console.warn('extractResponseData: response or response.data is missing', response);
    return null as T;
  }

  // Si response.data tiene una propiedad 'data', es el formato doble-wrap
  // { data: { data: [...], total, page, ... } }
  if (typeof response.data === 'object' && response.data !== null && 'data' in response.data) {
    return (response.data as { data: T }).data;
  }

  // Si response.data es directamente el objeto esperado
  return response.data as T;
};
