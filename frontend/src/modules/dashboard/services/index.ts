import { http } from '../../../shared/libs/Axios';
import { extractResponseData } from '../../../shared/utils/apiResponse';
import type { SpaceList } from '../../../shared/utils/interfaces/Spaces';

export class DashboardService {
  async getSpaces(page = 1, limit = 10): Promise<SpaceList> {
    const response = await http.get(`/spaces?page=${page}&limit=${limit}`);
    return extractResponseData<SpaceList>(response);
  }
}
