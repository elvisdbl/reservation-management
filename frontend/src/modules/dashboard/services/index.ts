import { http } from '../../../shared/libs/Axios';
import { extractResponseData, buildQueryParams } from '../../../shared/utils/apiResponse';
import type { SpaceList } from '../../../shared/utils/interfaces/Spaces';

export class DashboardService {
  async getSpaces(
    page = 1,
    limit = 10,
    search?: string,
    type?: string,
  ): Promise<SpaceList | null> {
    const query = buildQueryParams({ page, limit, search, type });
    const response = await http.get(`/spaces${query}`);
    return extractResponseData<SpaceList>(response);
  }
}

export const dashboardService = new DashboardService();
