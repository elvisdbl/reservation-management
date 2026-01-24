import { http } from '../../../shared/libs/Axios';
import { extractResponseData } from '../../../shared/utils/apiResponse';
import type { ApiError } from '../../../shared/utils/apiResponse';

export interface TelemetryData {
  id: number;
  spaceId: number;
  aggregatedAt: string;
  avgTempC: number | string;
  avgHumidityPct: number | string;
  avgCo2Ppm: number | string;
  maxCo2Ppm: number;
  avgOccupancy: number;
  maxOccupancy: number;
  avgPowerW: number | string;
  sampleCount: number;
}

export interface DigitalTwinDesired {
  id: number;
  spaceId: number;
  samplingIntervalSec: number;
  co2AlertThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface DigitalTwinReported {
  id: number;
  spaceId: number;
  timestamp: string;
  samplingIntervalSec: number;
  co2AlertThreshold: number;
  firmwareVersion: string;
  createdAt: string;
  updatedAt: string;
}

export interface DigitalTwin {
  desired: DigitalTwinDesired | null;
  reported: DigitalTwinReported | null;
}

export type AlertKind = 'CO2' | 'OCCUPANCY_MAX' | 'OCCUPANCY_UNEXPECTED';

export interface Alert {
  id: number;
  spaceId: number;
  kind: AlertKind;
  startedAt: string;
  resolvedAt: string | null;
  metaJson: Record<string, unknown>;
}

export interface UpdateDesiredPayload {
  samplingIntervalSec?: number;
  co2_alert_threshold?: number;
}

export class AdminService {
  async getTelemetry(spaceId: number): Promise<TelemetryData | null> {
    try {
      const res = await http.get(`/iot/spaces/${spaceId}/telemetry`);
      return extractResponseData<TelemetryData>(res);
    } catch (e) {
      if ((e as ApiError)?.statusCode === 404) return null;
      throw e;
    }
  }

  async getDigitalTwin(spaceId: number): Promise<DigitalTwin | null> {
    const res = await http.get(`/iot/spaces/${spaceId}/digital-twin`);
    return extractResponseData<DigitalTwin>(res);
  }

  async getAlerts(spaceId: number): Promise<Alert[]> {
    try {
      const res = await http.get(`/iot/spaces/${spaceId}/alerts`);
      const data = extractResponseData<Alert[]>(res);
      return Array.isArray(data) ? data : [];
    } catch (e) {
      if ((e as ApiError)?.statusCode === 404) return [];
      throw e;
    }
  }

  async updateDesired(spaceId: number, payload: UpdateDesiredPayload): Promise<void> {
    await http.post(`/iot/spaces/${spaceId}/desired`, payload);
  }
}

export const adminService = new AdminService();
