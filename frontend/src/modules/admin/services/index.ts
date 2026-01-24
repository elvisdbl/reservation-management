import { http } from '../../../shared/libs/Axios';
import { extractResponseData } from '../../../shared/utils/apiResponse';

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

export type TelemetryDataOrNull = TelemetryData | null;

export interface DigitalTwin {
  desired: {
    id: number;
    spaceId: number;
    samplingIntervalSec: number;
    co2AlertThreshold: number;
    createdAt: string;
    updatedAt: string;
  } | null;
  reported: {
    id: number;
    spaceId: number;
    timestamp: string;
    samplingIntervalSec: number;
    co2AlertThreshold: number;
    firmwareVersion: string;
    createdAt: string;
    updatedAt: string;
  } | null;
}

export interface Alert {
  id: number;
  spaceId: number;
  kind: 'CO2' | 'OCCUPANCY_MAX' | 'OCCUPANCY_UNEXPECTED';
  startedAt: string;
  resolvedAt: string | null;
  metaJson: Record<string, any>;
}

export class AdminService {
  async getTelemetry(spaceId: number): Promise<TelemetryData | null> {
    try {
      const response = await http.get(`/iot/spaces/${spaceId}/telemetry`);
      return extractResponseData<TelemetryData>(response);
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async getDigitalTwin(spaceId: number): Promise<DigitalTwin> {
    const response = await http.get(`/iot/spaces/${spaceId}/digital-twin`);
    return extractResponseData<DigitalTwin>(response);
  }

  async getAlerts(spaceId: number): Promise<Alert[]> {
    try {
      const response = await http.get(`/iot/spaces/${spaceId}/alerts`);
      const data = extractResponseData<Alert[]>(response);
      return Array.isArray(data) ? data : [];
    } catch (error: any) {
      if (error?.response?.status === 404) {
        return [];
      }
      throw error;
    }
  }

  async updateDesired(spaceId: number, payload: {
    samplingIntervalSec?: number;
    co2_alert_threshold?: number;
  }): Promise<void> {
    await http.post(`/iot/spaces/${spaceId}/desired`, payload);
  }
}
