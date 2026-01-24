import { http } from '../../../shared/libs/Axios';
import { extractResponseData } from '../../../shared/utils/apiResponse';
import type { ReservationList, Reservation } from '../../../shared/utils/interfaces/Reservations';

export class ReservationsService {
  async getReservations(
    page = 1,
    limit = 10,
    search?: string,
    status?: string,
  ): Promise<ReservationList> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    if (status && status !== 'all') params.append('status', status);

    const response = await http.get(`/reservations?${params.toString()}`);
    return extractResponseData<ReservationList>(response);
  }

  async getReservation(id: number): Promise<Reservation> {
    const response = await http.get(`/reservations/${id}`);
    return extractResponseData<Reservation>(response);
  }

  async createReservation(data: {
    spaceId: number;
    clientEmail: string;
    reservationDate: string;
    startTime: string;
    endTime: string;
    placeId?: number;
  }): Promise<Reservation> {
    const response = await http.post('/reservations', data);
    return extractResponseData<Reservation>(response);
  }

  async updateReservation(
    id: number,
    data: {
      spaceId?: number;
      clientEmail?: string;
      reservationDate?: string;
      startTime?: string;
      endTime?: string;
      placeId?: number;
    },
  ): Promise<Reservation> {
    const response = await http.patch(`/reservations/${id}`, data);
    return extractResponseData<Reservation>(response);
  }

  async deleteReservation(id: number): Promise<void> {
    await http.delete(`/reservations/${id}`);
  }

  async getActiveReservationsForSpace(spaceId: number): Promise<Reservation[]> {
    const response = await http.get(`/reservations/space/${spaceId}/active`);
    const data = extractResponseData<Reservation[]>(response);
    return Array.isArray(data) ? data : [];
  }

  async checkSpacesAvailability(spaceIds: number[]): Promise<Record<number, Reservation[]>> {
    if (spaceIds.length === 0) return {};
    const spaceIdsParam = spaceIds.join(',');
    const response = await http.get(`/reservations/spaces/availability?spaceIds=${spaceIdsParam}`);
    const data = extractResponseData<Record<number, Reservation[]>>(response);
    return data || {};
  }
}
