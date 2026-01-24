import { http } from '../../../shared/libs/Axios';
import { extractResponseData, buildQueryParams } from '../../../shared/utils/apiResponse';
import type { ReservationList, Reservation } from '../../../shared/utils/interfaces/Reservations';

export interface CreateReservationInput {
  spaceId: number;
  clientEmail: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  placeId?: number;
}

export interface UpdateReservationInput {
  spaceId?: number;
  clientEmail?: string;
  reservationDate?: string;
  startTime?: string;
  endTime?: string;
  placeId?: number;
}

export class ReservationsService {
  async getReservations(
    page = 1,
    limit = 10,
    search?: string,
    status?: string,
  ): Promise<ReservationList | null> {
    const query = buildQueryParams({ page, limit, search, status });
    const res = await http.get(`/reservations${query}`);
    return extractResponseData<ReservationList>(res);
  }

  async getReservation(id: number): Promise<Reservation | null> {
    const res = await http.get(`/reservations/${id}`);
    return extractResponseData<Reservation>(res);
  }

  async createReservation(data: CreateReservationInput): Promise<Reservation | null> {
    const res = await http.post('/reservations', data);
    return extractResponseData<Reservation>(res);
  }

  async updateReservation(id: number, data: UpdateReservationInput): Promise<Reservation | null> {
    const res = await http.patch(`/reservations/${id}`, data);
    return extractResponseData<Reservation>(res);
  }

  async deleteReservation(id: number): Promise<void> {
    await http.delete(`/reservations/${id}`);
  }

  async getActiveReservationsForSpace(spaceId: number): Promise<Reservation[]> {
    const res = await http.get(`/reservations/space/${spaceId}/active`);
    const data = extractResponseData<Reservation[]>(res);
    return Array.isArray(data) ? data : [];
  }

  async checkSpacesAvailability(spaceIds: number[]): Promise<Record<number, Reservation[]>> {
    if (spaceIds.length === 0) return {};
    const res = await http.get(
      `/reservations/spaces/availability?spaceIds=${spaceIds.join(',')}`,
    );
    const data = extractResponseData<Record<number, Reservation[]>>(res);
    return data ?? {};
  }
}

export const reservationsService = new ReservationsService();
