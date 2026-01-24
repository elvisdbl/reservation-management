import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Space } from '../../src/entities/space.entity';
import { Place } from '../../src/entities/place.entity';
import { DeviceDesired } from '../../src/entities/device-desired.entity';
import { DeviceReported } from '../../src/entities/device-reported.entity';
import { TelemetryAggregation } from '../../src/entities/telemetry-aggregation.entity';

describe('IoT API (e2e)', () => {
  let app: INestApplication<App>;
  let spaceRepository: Repository<Space>;
  let placeRepository: Repository<Place>;
  let deviceDesiredRepository: Repository<DeviceDesired>;
  let testApiKey: string;
  let testPlaceId: number;
  let testSpaceId: number;

  beforeAll(async () => {
    // Configurar API_KEY para los tests si no está definida
    if (!process.env.API_KEY) {
      process.env.API_KEY = 'test-api-key';
    }
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    spaceRepository = moduleFixture.get<Repository<Space>>(
      getRepositoryToken(Space),
    );
    placeRepository = moduleFixture.get<Repository<Place>>(
      getRepositoryToken(Place),
    );
    deviceDesiredRepository = moduleFixture.get<Repository<DeviceDesired>>(
      getRepositoryToken(DeviceDesired),
    );

    testApiKey = process.env.API_KEY || 'test-api-key';

    const testPlace = await placeRepository.save({
      name: 'Test Place IoT',
      location: 'Test Location',
      latitude: 8.9824,
      longitude: -79.5199,
      timezone: 'America/Panama',
      isDeleted: false,
    });
    testPlaceId = testPlace.id;

    const testSpace = await spaceRepository.save({
      name: 'Test Space IoT',
      capacity: 10,
      placeId: testPlaceId,
      isDeleted: false,
    });
    testSpaceId = testSpace.id;
  });

  afterAll(async () => {
    // Eliminar en orden para respetar foreign keys
    await deviceDesiredRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await deviceDesiredRepository.query('DELETE FROM device_desired');
    await deviceDesiredRepository.query('SET FOREIGN_KEY_CHECKS = 1');
    await spaceRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await spaceRepository.query('DELETE FROM spaces WHERE id = ?', [testSpaceId]);
    await spaceRepository.query('SET FOREIGN_KEY_CHECKS = 1');
    await placeRepository.delete({ id: testPlaceId });
    await app.close();
  });

  describe('GET /iot/spaces/:spaceId/telemetry', () => {
    it('should return 404 when space does not exist', async () => {
      await request(app.getHttpServer())
        .get('/iot/spaces/99999/telemetry')
        .set('x-api-key', testApiKey)
        .expect(404);
    });

    it('should return telemetry data when available', async () => {
      const response = await request(app.getHttpServer())
        .get(`/iot/spaces/${testSpaceId}/telemetry`)
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body).toHaveProperty('data');
    });
  });

  describe('GET /iot/spaces/:spaceId/digital-twin', () => {
    it('should return digital twin state', async () => {
      const response = await request(app.getHttpServer())
        .get(`/iot/spaces/${testSpaceId}/digital-twin`)
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data).toHaveProperty('desired');
      expect(response.body.data).toHaveProperty('reported');
    });

    it('should return 404 when space does not exist', async () => {
      await request(app.getHttpServer())
        .get('/iot/spaces/99999/digital-twin')
        .set('x-api-key', testApiKey)
        .expect(404);
    });
  });

  describe('GET /iot/spaces/:spaceId/alerts', () => {
    it('should return alerts for a space', async () => {
      const response = await request(app.getHttpServer())
        .get(`/iot/spaces/${testSpaceId}/alerts`)
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('POST /iot/spaces/:spaceId/desired', () => {
    it('should update desired state', async () => {
      const updateDto = {
        samplingIntervalSec: 15,
        co2AlertThreshold: 1200,
      };

      const response = await request(app.getHttpServer())
        .post(`/iot/spaces/${testSpaceId}/desired`)
        .set('x-api-key', testApiKey)
        .send(updateDto)
        .expect(201);

      expect(response.body.data).toHaveProperty('spaceId');
      if (response.body.data.samplingIntervalSec !== undefined) {
        expect(response.body.data.samplingIntervalSec).toBe(15);
      }
    });

    it('should return 404 when space does not exist', async () => {
      const updateDto = {
        samplingIntervalSec: 15,
        co2AlertThreshold: 1200,
      };

      await request(app.getHttpServer())
        .post('/iot/spaces/99999/desired')
        .set('x-api-key', testApiKey)
        .send(updateDto)
        .expect(404);
    });

    it('should return 400 when validation fails', async () => {
      const invalidDto = {
        samplingIntervalSec: -1, // Invalid: must be >= 1
      };

      await request(app.getHttpServer())
        .post(`/iot/spaces/${testSpaceId}/desired`)
        .set('x-api-key', testApiKey)
        .send(invalidDto)
        .expect(400);
    });
  });
});
