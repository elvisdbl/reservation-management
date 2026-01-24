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

    const response = await http.get(`/spaces?${params.toString()}`);
    return extractResponseData<SpaceList>(response);
  }
}
