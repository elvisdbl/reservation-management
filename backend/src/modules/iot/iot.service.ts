import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { DeviceDesired } from '../../entities/device-desired.entity';
import { DeviceReported } from '../../entities/device-reported.entity';
import { TelemetryAggregation } from '../../entities/telemetry-aggregation.entity';
import { Alert, AlertKind } from '../../entities/alert.entity';
import { Reservation } from '../../entities/reservation.entity';

@Injectable()
export class IotService {
  private readonly logger = new Logger(IotService.name);
  private readonly CO2_ALERT_DURATION_MINUTES = 5; // CO2 alert: 5 minutes consecutive
  private readonly CO2_RESOLVE_DURATION_MINUTES = 2; // CO2 resolve: 2 minutes consecutive
  private readonly OCCUPANCY_MAX_DURATION_MINUTES = 2; // OCCUPANCY_MAX: 2 minutes consecutive
  private readonly OCCUPANCY_MAX_RESOLVE_DURATION_MINUTES = 1; // OCCUPANCY_MAX resolve: 1 minute consecutive
  private readonly OCCUPANCY_UNEXPECTED_DURATION_MINUTES = 10; // OCCUPANCY_UNEXPECTED: 10 minutes consecutive
  private readonly OCCUPANCY_UNEXPECTED_RESOLVE_DURATION_MINUTES = 5; // OCCUPANCY_UNEXPECTED resolve: 5 minutes
  private telemetryBuffer: Map<number, any[]> = new Map();

  constructor(
    @InjectRepository(Space)
    private spacesRepository: Repository<Space>,
    @InjectRepository(DeviceDesired)
    private deviceDesiredRepository: Repository<DeviceDesired>,
    @InjectRepository(DeviceReported)
    private deviceReportedRepository: Repository<DeviceReported>,
    @InjectRepository(TelemetryAggregation)
    private telemetryAggregationRepository: Repository<TelemetryAggregation>,
    @InjectRepository(Alert)
    private alertsRepository: Repository<Alert>,
    @InjectRepository(Reservation)
    private reservationsRepository: Repository<Reservation>,
  ) {}

  async handleTelemetry(spaceId: number, placeId: number, payload: any) {
    const space = await this.spacesRepository.findOne({
      where: { id: spaceId, isDeleted: false },
      relations: ['place'],
    });

    if (!space) {
      this.logger.warn(`Space ${spaceId} not found`);
      return;
    }

    if (!this.telemetryBuffer.has(spaceId)) {
      this.telemetryBuffer.set(spaceId, []);
    }
    this.telemetryBuffer.get(spaceId)!.push({
      ...payload,
      timestamp: new Date(payload.ts || Date.now()),
    });

    await this.createAggregation(spaceId);
    await this.checkAlerts(spaceId, payload, space);
  }

  async handleDesired(spaceId: number, placeId: number, payload: any) {
    const space = await this.spacesRepository.findOne({
      where: { id: spaceId, isDeleted: false },
    });

    if (!space) {
      this.logger.warn(`Space ${spaceId} not found, skipping desired state update`);
      return;
    }

    let deviceDesired = await this.deviceDesiredRepository.findOne({
      where: { spaceId },
    });

    if (!deviceDesired) {
      deviceDesired = this.deviceDesiredRepository.create({
        spaceId,
        samplingIntervalSec: payload.samplingIntervalSec,
        co2AlertThreshold: payload.co2_alert_threshold,
      });
    } else {
      deviceDesired.samplingIntervalSec = payload.samplingIntervalSec;
      deviceDesired.co2AlertThreshold = payload.co2_alert_threshold;
    }

    await this.deviceDesiredRepository.save(deviceDesired);
    this.logger.log(`Updated desired state for space ${spaceId}`);
  }

  async handleReported(spaceId: number, placeId: number, payload: any) {
    const space = await this.spacesRepository.findOne({
      where: { id: spaceId, isDeleted: false },
    });

    if (!space) {
      this.logger.warn(`Space ${spaceId} not found, skipping reported state update`);
      return;
    }

    let deviceReported = await this.deviceReportedRepository.findOne({
      where: { spaceId },
    });

    if (!deviceReported) {
      deviceReported = this.deviceReportedRepository.create({
        spaceId,
        timestamp: new Date(payload.ts || Date.now()),
        samplingIntervalSec: payload.samplingIntervalSec,
        co2AlertThreshold: payload.co2_alert_threshold,
        firmwareVersion: payload.firmwareVersion,
      });
    } else {
      deviceReported.timestamp = new Date(payload.ts || Date.now());
      deviceReported.samplingIntervalSec = payload.samplingIntervalSec;
      deviceReported.co2AlertThreshold = payload.co2_alert_threshold;
      deviceReported.firmwareVersion = payload.firmwareVersion;
    }

    await this.deviceReportedRepository.save(deviceReported);
    this.logger.log(`Updated reported state for space ${spaceId}`);
  }

  private async createAggregation(spaceId: number) {
    try {
      const buffer = this.telemetryBuffer.get(spaceId);
      if (!buffer || buffer.length === 0) return;

      const now = new Date();
      const lastMinute = new Date(now.getTime() - 60000);

      const recentData = buffer.filter(
        (item) => item.timestamp >= lastMinute,
      );

      if (recentData.length === 0) return;

      const aggregation = this.telemetryAggregationRepository.create({
        spaceId,
        aggregatedAt: now,
        avgTempC:
          recentData.reduce((sum, item) => sum + (item.temp_c || 0), 0) /
          recentData.length,
        avgHumidityPct:
          recentData.reduce((sum, item) => sum + (item.humidity_pct || 0), 0) /
          recentData.length,
        avgCo2Ppm:
          recentData.reduce((sum, item) => sum + (item.co2_ppm || 0), 0) /
          recentData.length,
        maxCo2Ppm: Math.round(Math.max(...recentData.map((item) => item.co2_ppm || 0))),
        avgOccupancy:
          recentData.reduce((sum, item) => sum + (item.occupancy || 0), 0) /
          recentData.length,
        maxOccupancy: Math.max(...recentData.map((item) => item.occupancy || 0)),
        avgPowerW:
          recentData.reduce((sum, item) => sum + (item.power_w || 0), 0) /
          recentData.length,
        sampleCount: recentData.length,
      });

      await this.telemetryAggregationRepository.save(aggregation);

      this.telemetryBuffer.set(
        spaceId,
        buffer.filter((item) => item.timestamp >= lastMinute),
      );
    } catch (error) {
      this.logger.error(`Error creating aggregation for space ${spaceId}:`, error.message);
      // No lanzar el error para evitar bloquear el procesamiento de mensajes MQTT
    }
  }

  private async checkAlerts(spaceId: number, payload: any, space: Space) {
    const now = new Date(payload.ts ? new Date(payload.ts) : Date.now());
    await this.checkCo2Alert(spaceId, payload, space, now);
    await this.checkOccupancyAlerts(spaceId, payload, space, now);
  }

  private async checkCo2Alert(
    spaceId: number,
    payload: any,
    space: Space,
    timestamp: Date,
  ) {
    const deviceDesired = await this.deviceDesiredRepository.findOne({
      where: { spaceId },
    });

    if (!deviceDesired || !deviceDesired.co2AlertThreshold) return;

    const co2Ppm = payload.co2_ppm;
    if (!co2Ppm || co2Ppm <= deviceDesired.co2AlertThreshold) {
      await this.resolveAlert(spaceId, AlertKind.CO2);
      return;
    }

    const activeAlert = await this.alertsRepository.findOne({
      where: {
        spaceId,
        kind: AlertKind.CO2,
        resolvedAt: IsNull(),
      },
    });

    if (activeAlert) {
      const alertStart = new Date(activeAlert.startedAt);
      const durationMinutes =
        (timestamp.getTime() - alertStart.getTime()) / 60000;

      if (durationMinutes >= this.CO2_ALERT_DURATION_MINUTES) {
        activeAlert.metaJson = {
          ...activeAlert.metaJson,
          co2Ppm,
          threshold: deviceDesired.co2AlertThreshold,
          durationMinutes,
        };
        await this.alertsRepository.save(activeAlert);
      }
    } else {
      const alert = this.alertsRepository.create({
        spaceId,
        kind: AlertKind.CO2,
        startedAt: timestamp,
        metaJson: {
          co2Ppm,
          threshold: deviceDesired.co2AlertThreshold,
        },
      });
      await this.alertsRepository.save(alert);
      this.logger.warn(
        `CO2 alert created for space ${spaceId}: ${co2Ppm} ppm > ${deviceDesired.co2AlertThreshold} ppm`,
      );
    }
  }

  private async checkOccupancyAlerts(
    spaceId: number,
    payload: any,
    space: Space,
    timestamp: Date,
  ) {
    const occupancy = payload.occupancy || 0;

    if (occupancy > space.capacity) {
      const activeAlert = await this.alertsRepository.findOne({
        where: {
          spaceId,
          kind: AlertKind.OCCUPANCY_MAX,
          resolvedAt: IsNull(),
        },
      });

      if (activeAlert) {
        const alertStart = new Date(activeAlert.startedAt);
        const durationMinutes =
          (timestamp.getTime() - alertStart.getTime()) / 60000;

        if (durationMinutes >= this.OCCUPANCY_MAX_DURATION_MINUTES) {
          activeAlert.metaJson = {
            ...activeAlert.metaJson,
            occupancy,
            capacity: space.capacity,
            durationMinutes,
          };
          await this.alertsRepository.save(activeAlert);
        }
      } else {
        const alert = this.alertsRepository.create({
          spaceId,
          kind: AlertKind.OCCUPANCY_MAX,
          startedAt: timestamp,
          metaJson: {
            occupancy,
            capacity: space.capacity,
          },
        });
        await this.alertsRepository.save(alert);
        this.logger.warn(
          `OCCUPANCY_MAX alert created for space ${spaceId}: ${occupancy} > ${space.capacity}`,
        );
      }
    } else {
      const activeAlert = await this.alertsRepository.findOne({
        where: {
          spaceId,
          kind: AlertKind.OCCUPANCY_MAX,
          resolvedAt: IsNull(),
        },
      });

      if (activeAlert) {
        await this.resolveAlert(spaceId, AlertKind.OCCUPANCY_MAX);
      }
    }

    if (occupancy > 0) {
      const isWithinWorkingHours = this.isWithinWorkingHours(space, timestamp);
      const hasReservation = await this.hasActiveReservation(
        spaceId,
        timestamp,
      );

      if (!isWithinWorkingHours || !hasReservation) {
        const activeAlert = await this.alertsRepository.findOne({
          where: {
            spaceId,
            kind: AlertKind.OCCUPANCY_UNEXPECTED,
            resolvedAt: IsNull(),
          },
        });

        if (activeAlert) {
          const alertStart = new Date(activeAlert.startedAt);
          const durationMinutes =
            (timestamp.getTime() - alertStart.getTime()) / 60000;

          if (durationMinutes >= this.OCCUPANCY_UNEXPECTED_DURATION_MINUTES) {
            activeAlert.metaJson = {
              ...activeAlert.metaJson,
              occupancy,
              isWithinWorkingHours,
              hasReservation,
              durationMinutes,
            };
            await this.alertsRepository.save(activeAlert);
          }
        } else {
          const alert = this.alertsRepository.create({
            spaceId,
            kind: AlertKind.OCCUPANCY_UNEXPECTED,
            startedAt: timestamp,
            metaJson: {
              occupancy,
              isWithinWorkingHours,
              hasReservation,
            },
          });
          await this.alertsRepository.save(alert);
          this.logger.warn(
            `OCCUPANCY_UNEXPECTED alert created for space ${spaceId}`,
          );
        }
      } else {
        await this.resolveAlert(spaceId, AlertKind.OCCUPANCY_UNEXPECTED);
      }
    } else {
      await this.resolveAlert(spaceId, AlertKind.OCCUPANCY_UNEXPECTED);
    }
  }

  private async resolveAlert(spaceId: number, kind: AlertKind) {
    const activeAlert = await this.alertsRepository.findOne({
      where: {
        spaceId,
        kind,
        resolvedAt: IsNull(),
      },
    });

    if (activeAlert) {
      activeAlert.resolvedAt = new Date();
      await this.alertsRepository.save(activeAlert);
      this.logger.log(`Alert ${kind} resolved for space ${spaceId}`);
    }
  }

  private isWithinWorkingHours(space: Space, timestamp: Date): boolean {
    if (!space.workingHoursStart || !space.workingHoursEnd) {
      return true; // No working hours defined, assume always open
    }

    try {
      const [startHour, startMin] = space.workingHoursStart.split(':').map(Number);
      const [endHour, endMin] = space.workingHoursEnd.split(':').map(Number);

      const currentHour = timestamp.getHours();
      const currentMin = timestamp.getMinutes();
      const currentTime = currentHour * 60 + currentMin;
      const startTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      return currentTime >= startTime && currentTime <= endTime;
    } catch (error) {
      this.logger.error(`Error parsing working hours: ${error.message}`);
      return true;
    }
  }

  private async hasActiveReservation(
    spaceId: number,
    timestamp: Date,
  ): Promise<boolean> {
    const reservations = await this.reservationsRepository.find({
      where: {
        spaceId,
        isDeleted: false,
      },
    });

    if (!reservations || reservations.length === 0) return false;

    return reservations.some(
      (reservation) =>
        timestamp >= reservation.startTime && timestamp <= reservation.endTime,
    );
  }

  async getLatestTelemetry(spaceId: number) {
    const space = await this.spacesRepository.findOne({
      where: { id: spaceId, isDeleted: false },
    });

    if (!space) {
      throw new NotFoundException(`Space with ID ${spaceId} not found`);
    }

    const telemetry = await this.telemetryAggregationRepository.findOne({
      where: { spaceId },
      order: { aggregatedAt: 'DESC' },
      relations: ['space'],
    });

    return telemetry;
  }

  async getDigitalTwin(spaceId: number) {
    const space = await this.spacesRepository.findOne({
      where: { id: spaceId, isDeleted: false },
    });

    if (!space) {
      throw new NotFoundException(`Space with ID ${spaceId} not found`);
    }

    const [desired, reported] = await Promise.all([
      this.deviceDesiredRepository.findOne({ where: { spaceId } }),
      this.deviceReportedRepository.findOne({ where: { spaceId } }),
    ]);

    return {
      desired: desired || null,
      reported: reported || null,
    };
  }

  async getAlerts(spaceId: number) {
    return this.alertsRepository.find({
      where: { spaceId },
      order: { startedAt: 'DESC' },
      take: 50,
    });
  }

  async getSpace(spaceId: number) {
    const space = await this.spacesRepository.findOne({
      where: { id: spaceId, isDeleted: false },
      relations: ['place'],
    });

    if (!space) {
      throw new NotFoundException(`Space with ID ${spaceId} not found`);
    }

    return space;
  }
}
