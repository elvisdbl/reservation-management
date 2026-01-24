export interface Space {
  id: number;
  placeId: number;
  name: string;
  reference?: string;
  capacity: number;
  description?: string;
  workingHoursStart?: string;
  workingHoursEnd?: string;
  place?: {
    id: number;
    name: string;
    location?: string;
  };
}

export interface SpaceList {
  data: Space[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
