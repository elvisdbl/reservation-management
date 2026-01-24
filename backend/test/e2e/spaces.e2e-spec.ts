import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Space } from '../../src/entities/space.entity';
import { Place } from '../../src/entities/place.entity';

describe('Spaces API (e2e)', () => {
  let app: INestApplication<App>;
  let spaceRepository: Repository<Space>;
  let placeRepository: Repository<Place>;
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

    testApiKey = process.env.API_KEY || 'test-api-key';

    const testPlace = await placeRepository.save({
      name: 'Test Place E2E',
      location: 'Test Location',
      latitude: 8.9824,
      longitude: -79.5199,
      timezone: 'America/Panama',
      isDeleted: false,
    });
    testPlaceId = testPlace.id;
  });

  afterAll(async () => {
    // Eliminar en orden para respetar foreign keys
    await spaceRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await spaceRepository.query('DELETE FROM spaces');
    await spaceRepository.query('SET FOREIGN_KEY_CHECKS = 1');
    await placeRepository.delete({ id: testPlaceId });
    await app.close();
  });

  beforeEach(async () => {
    // Eliminar en orden para respetar foreign keys
    await spaceRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await spaceRepository.query('DELETE FROM spaces');
    await spaceRepository.query('SET FOREIGN_KEY_CHECKS = 1');
  });

  describe('POST /spaces - Crear Espacio', () => {
    it('should create a space successfully (201)', async () => {
      const createSpaceDto = {
        placeId: testPlaceId,
        name: 'Test Space E2E',
        capacity: 10,
        description: 'Test Description',
      };

      const response = await request(app.getHttpServer())
        .post('/spaces')
        .set('x-api-key', testApiKey)
        .send(createSpaceDto)
        .expect(201);

      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.name).toBe(createSpaceDto.name);
      testSpaceId = response.body.data.id;
    });

    it('should return 400 when place does not exist', async () => {
      const createSpaceDto = {
        placeId: 99999,
        name: 'Test Space',
        capacity: 10,
      };

      await request(app.getHttpServer())
        .post('/spaces')
        .set('x-api-key', testApiKey)
        .send(createSpaceDto)
        .expect(400);
    });

    it('should return 401 when API key is missing', async () => {
      const createSpaceDto = {
        placeId: testPlaceId,
        name: 'Test Space',
        capacity: 10,
      };

      await request(app.getHttpServer())
        .post('/spaces')
        .send(createSpaceDto)
        .expect(401);
    });
  });

  describe('GET /spaces - Listar Espacios', () => {
    beforeEach(async () => {
      await spaceRepository.save({
        placeId: testPlaceId,
        name: 'Space 1',
        capacity: 10,
        isDeleted: false,
      });
      await spaceRepository.save({
        placeId: testPlaceId,
        name: 'Space 2',
        capacity: 15,
        isDeleted: false,
      });
    });

    it('should return paginated spaces (200)', async () => {
      const response = await request(app.getHttpServer())
        .get('/spaces?page=1&limit=10')
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('total');
      expect(response.body.data).toHaveProperty('page');
      expect(Array.isArray(response.body.data.data)).toBe(true);
    });

    it('should filter by search term', async () => {
      const response = await request(app.getHttpServer())
        .get('/spaces?search=Space 1')
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data.data.length).toBeGreaterThan(0);
    });

    it('should filter by type', async () => {
      await spaceRepository.save({
        placeId: testPlaceId,
        name: 'Sala de Reuniones A',
        capacity: 10,
        isDeleted: false,
      });

      const response = await request(app.getHttpServer())
        .get('/spaces?type=meeting')
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /spaces/:id - Obtener Espacio por ID', () => {
    it('should return a space by id (200)', async () => {
      const space = await spaceRepository.save({
        placeId: testPlaceId,
        name: 'Test Space',
        capacity: 10,
        isDeleted: false,
      });

      const response = await request(app.getHttpServer())
        .get(`/spaces/${space.id}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data.id).toBe(space.id);
      expect(response.body.data.name).toBe('Test Space');
    });

    it('should return 404 when space not found', async () => {
      await request(app.getHttpServer())
        .get('/spaces/99999')
        .set('x-api-key', testApiKey)
        .expect(404);
    });
  });

  describe('PATCH /spaces/:id - Actualizar Espacio', () => {
    it('should update a space successfully (200)', async () => {
      const space = await spaceRepository.save({
        placeId: testPlaceId,
        name: 'Old Name',
        capacity: 10,
        isDeleted: false,
      });

      const updateDto = { name: 'New Name' };

      const response = await request(app.getHttpServer())
        .patch(`/spaces/${space.id}`)
        .set('x-api-key', testApiKey)
        .send(updateDto)
        .expect(200);

      expect(response.body.data.name).toBe('New Name');
    });
  });

  describe('DELETE /spaces/:id - Eliminar Espacio', () => {
    it('should delete a space successfully (200)', async () => {
      const space = await spaceRepository.save({
        placeId: testPlaceId,
        name: 'Test Space',
        capacity: 10,
        isDeleted: false,
      });

      await request(app.getHttpServer())
        .delete(`/spaces/${space.id}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      const deletedSpace = await spaceRepository.findOne({
        where: { id: space.id },
      });
      expect(deletedSpace?.isDeleted).toBe(true);
    });
  });
});
