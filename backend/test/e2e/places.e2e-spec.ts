import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Place } from '../../src/entities/place.entity';

describe('Places API (e2e)', () => {
  let app: INestApplication<App>;
  let placeRepository: Repository<Place>;
  let testApiKey: string;
  let testPlaceId: number;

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

    placeRepository = moduleFixture.get<Repository<Place>>(
      getRepositoryToken(Place),
    );

    testApiKey = process.env.API_KEY || 'test-api-key';
  });

  afterAll(async () => {
    // Eliminar en orden para respetar foreign keys
    await placeRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await placeRepository.query('DELETE FROM places');
    await placeRepository.query('SET FOREIGN_KEY_CHECKS = 1');
    await app.close();
  });

  beforeEach(async () => {
    // Eliminar en orden para respetar foreign keys
    await placeRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await placeRepository.query('DELETE FROM places');
    await placeRepository.query('SET FOREIGN_KEY_CHECKS = 1');
  });

  describe('POST /places - Crear Lugar', () => {
    it('should create a place successfully (201)', async () => {
      const createPlaceDto = {
        name: 'Test Place E2E',
        location: 'Test Location',
        latitude: 8.9824,
        longitude: -79.5199,
        timezone: 'America/Panama',
      };

      const response = await request(app.getHttpServer())
        .post('/places')
        .set('x-api-key', testApiKey)
        .send(createPlaceDto)
        .expect(201);

      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe(createPlaceDto.name);
      testPlaceId = response.body.data.id;
    });

    it('should return 400 when required fields are missing', async () => {
      const invalidDto = {
        // Missing: name (required field)
        location: 'Test Location',
      };

      await request(app.getHttpServer())
        .post('/places')
        .set('x-api-key', testApiKey)
        .send(invalidDto)
        .expect(400);
    });

    it('should return 401 when API key is missing', async () => {
      const createPlaceDto = {
        name: 'Test Place',
        location: 'Test Location',
        latitude: 8.9824,
        longitude: -79.5199,
        timezone: 'America/Panama',
      };

      await request(app.getHttpServer())
        .post('/places')
        .send(createPlaceDto)
        .expect(401);
    });
  });

  describe('GET /places - Listar Lugares', () => {
    beforeEach(async () => {
      await placeRepository.save({
        name: 'Place 1',
        location: 'Location 1',
        latitude: 8.9824,
        longitude: -79.5199,
        timezone: 'America/Panama',
        isDeleted: false,
      });
      await placeRepository.save({
        name: 'Place 2',
        location: 'Location 2',
        latitude: 8.9907,
        longitude: -79.5190,
        timezone: 'America/Panama',
        isDeleted: false,
      });
    });

    it('should return all places (200)', async () => {
      const response = await request(app.getHttpServer())
        .get('/places')
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('GET /places/:id - Obtener Lugar por ID', () => {
    it('should return a place by id (200)', async () => {
      const place = await placeRepository.save({
        name: 'Test Place',
        location: 'Test Location',
        latitude: 8.9824,
        longitude: -79.5199,
        timezone: 'America/Panama',
        isDeleted: false,
      });

      const response = await request(app.getHttpServer())
        .get(`/places/${place.id}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data.id).toBe(place.id);
      expect(response.body.data.name).toBe('Test Place');
    });

    it('should return 404 when place not found', async () => {
      await request(app.getHttpServer())
        .get('/places/99999')
        .set('x-api-key', testApiKey)
        .expect(404);
    });
  });

  describe('PATCH /places/:id - Actualizar Lugar', () => {
    it('should update a place successfully (200)', async () => {
      const place = await placeRepository.save({
        name: 'Old Name',
        location: 'Old Location',
        latitude: 8.9824,
        longitude: -79.5199,
        timezone: 'America/Panama',
        isDeleted: false,
      });

      const updateDto = { name: 'New Name' };

      const response = await request(app.getHttpServer())
        .patch(`/places/${place.id}`)
        .set('x-api-key', testApiKey)
        .send(updateDto)
        .expect(200);

      expect(response.body.data.name).toBe('New Name');
    });
  });

  describe('DELETE /places/:id - Eliminar Lugar', () => {
    it('should delete a place successfully (200)', async () => {
      const place = await placeRepository.save({
        name: 'Test Place',
        location: 'Test Location',
        latitude: 8.9824,
        longitude: -79.5199,
        timezone: 'America/Panama',
        isDeleted: false,
      });

      await request(app.getHttpServer())
        .delete(`/places/${place.id}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      const deletedPlace = await placeRepository.findOne({
        where: { id: place.id },
      });
      expect(deletedPlace?.isDeleted).toBe(true);
    });
  });
});
