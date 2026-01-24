import { http } from '../../../shared/libs/Axios';
import { extractResponseData } from '../../../shared/utils/apiResponse';
import type { Space } from '../../../shared/utils/interfaces/Spaces';

export class DetailService {
  async getSpace(id: number): Promise<Space> {
    const response = await http.get(`/spaces/${id}`);
    return extractResponseData<Space>(response);
  }
}
