export interface Reservation {
  id: number;
  spaceId: number;
  placeId?: number;
  clientEmail: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  space?: {
    id: number;
    name: string;
    place?: {
      id: number;
      name: string;
    };
  };
}

export interface ReservationList {
  data: Reservation[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
