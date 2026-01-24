import { http } from '../../../shared/libs/Axios';
import { extractResponseData } from '../../../shared/utils/apiResponse';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

export class DetailService {
  async getSpace(id: number): Promise<Space | null> {
    const res = await http.get(`/spaces/${id}`);
    return extractResponseData<Space>(res);
  }
}

export const detailService = new DetailService();
