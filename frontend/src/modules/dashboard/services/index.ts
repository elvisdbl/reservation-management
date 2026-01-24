import { http } from '../../../shared/libs/Axios';
import { extractResponseData } from '../../../shared/utils/apiResponse';
import type { SpaceList } from '../../../shared/utils/interfaces/Spaces';

export class DashboardService {
  async getSpaces(
    page = 1,
    limit = 10,
    search?: string,
    type?: string,
  ): Promise<SpaceList> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (type && type !== 'all') params.append('type', type);

    try {
      const response = await http.get(`/spaces?${params.toString()}`);
      
      // Debug logging (solo en desarrollo)
      if (import.meta.env.DEV) {
        console.log('DashboardService.getSpaces - Raw response:', response);
        console.log('DashboardService.getSpaces - Response data:', response.data);
      }
      
      const extracted = extractResponseData<SpaceList>(response);
      
      if (import.meta.env.DEV) {
        console.log('DashboardService.getSpaces - Extracted data:', extracted);
      }
      
      return extracted;
    } catch (error) {
      console.error('DashboardService.getSpaces - Error:', error);
      throw error;
    }
  }
}
