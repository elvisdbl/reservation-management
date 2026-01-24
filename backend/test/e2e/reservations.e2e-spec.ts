/**
 * TEST END-TO-END (E2E) - Reservations API
 * 
 * Este test E2E valida el flujo completo de la API de reservaciones
 * desde la perspectiva del usuario/cliente, haciendo peticiones HTTP reales.
 * 
 * ¿Qué es un test E2E?
 * - Prueba el sistema completo desde el punto de vista del usuario
 * - Hace peticiones HTTP reales al servidor
 * - Valida el flujo completo: request -> validación -> servicio -> respuesta
 * - Puede usar una base de datos de prueba o mocks
 * - Es más lento que los tests unitarios pero valida integraciones reales
 * 
 * IMPORTANTE: Para ejecutar estos tests, necesitas:
 * 1. Una base de datos de prueba configurada
 * 2. O configurar una base de datos en memoria para testing
 * 3. Variables de entorno de prueba (API_KEY, etc.)
 */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation } from '../../src/entities/reservation.entity';
import { Space } from '../../src/entities/space.entity';
import { Place } from '../../src/entities/place.entity';

describe('Reservations API (e2e)', () => {
  let app: INestApplication<App>;
  let reservationRepository: Repository<Reservation>;
  let spaceRepository: Repository<Space>;
  let placeRepository: Repository<Place>;
  let testApiKey: string;
  let testSpaceId: number;
  let testPlaceId: number;

  beforeAll(async () => {
    // Configurar API_KEY para los tests si no está definida
    if (!process.env.API_KEY) {
      process.env.API_KEY = 'test-api-key';
    }
    // Configuramos el módulo de testing con la aplicación completa
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Aplicamos las mismas configuraciones que en producción
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    // Obtenemos los repositorios para limpiar datos de prueba
    reservationRepository = moduleFixture.get<Repository<Reservation>>(
      getRepositoryToken(Reservation),
    );
    spaceRepository = moduleFixture.get<Repository<Space>>(
      getRepositoryToken(Space),
    );
    placeRepository = moduleFixture.get<Repository<Place>>(
      getRepositoryToken(Place),
    );

    // Obtenemos la API key de las variables de entorno
    testApiKey = process.env.API_KEY || 'test-api-key';

    // Creamos datos de prueba necesarios
    const testPlace = await placeRepository.save({
      name: 'Test Place E2E',
      isDeleted: false,
    });
    testPlaceId = testPlace.id;

    const testSpace = await spaceRepository.save({
      name: 'Test Space E2E',
      capacity: 10,
      placeId: testPlaceId,
      isDeleted: false,
    });
    testSpaceId = testSpace.id;
  });

  afterAll(async () => {
    // Limpiamos los datos de prueba
    await reservationRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await reservationRepository.query('DELETE FROM reservations');
    await reservationRepository.query('SET FOREIGN_KEY_CHECKS = 1');
    await spaceRepository.delete({ id: testSpaceId });
    await placeRepository.delete({ id: testPlaceId });
    await app.close();
  });

  beforeEach(async () => {
    // Limpiamos las reservaciones antes de cada test
    await reservationRepository.query('SET FOREIGN_KEY_CHECKS = 0');
    await reservationRepository.query('DELETE FROM reservations');
    await reservationRepository.query('SET FOREIGN_KEY_CHECKS = 1');
  });

  describe('POST /reservations - Crear Reservación', () => {
    it('debería crear una reservación exitosamente (201)', async () => {
      const createReservationDto = {
        spaceId: testSpaceId,
        clientEmail: 'e2e-test@example.com',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T10:00:00Z',
        endTime: '2025-01-25T11:00:00Z',
      };

      const response = await request(app.getHttpServer())
        .post('/reservations')
        .set('x-api-key', testApiKey)
        .send(createReservationDto)
        .expect(201);

      // Validamos la estructura de la respuesta
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.clientEmail).toBe(createReservationDto.clientEmail);
      expect(response.body.data.spaceId).toBe(testSpaceId);
    });

    it('debería retornar 400 cuando faltan campos requeridos', async () => {
      const invalidDto = {
        clientEmail: 'test@example.com',
        // Faltan: spaceId, reservationDate, startTime, endTime
      };

      await request(app.getHttpServer())
        .post('/reservations')
        .set('x-api-key', testApiKey)
        .send(invalidDto)
        .expect(400);
    });

    it('debería retornar 400 cuando el email no es válido', async () => {
      const invalidDto = {
        spaceId: testSpaceId,
        clientEmail: 'email-invalido',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T10:00:00Z',
        endTime: '2025-01-25T11:00:00Z',
      };

      await request(app.getHttpServer())
        .post('/reservations')
        .set('x-api-key', testApiKey)
        .send(invalidDto)
        .expect(400);
    });

    it('debería retornar 404 cuando el espacio no existe', async () => {
      const createReservationDto = {
        spaceId: 99999,
        clientEmail: 'test@example.com',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T10:00:00Z',
        endTime: '2025-01-25T11:00:00Z',
      };

      const response = await request(app.getHttpServer())
        .post('/reservations')
        .set('x-api-key', testApiKey)
        .send(createReservationDto)
        .expect(404);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('not found');
    });

    it('debería retornar 401 cuando falta la API key', async () => {
      const createReservationDto = {
        spaceId: testSpaceId,
        clientEmail: 'test@example.com',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T10:00:00Z',
        endTime: '2025-01-25T11:00:00Z',
      };

      await request(app.getHttpServer())
        .post('/reservations')
        // Sin header x-api-key
        .send(createReservationDto)
        .expect(401);
    });
  });

  describe('GET /reservations - Listar Reservaciones', () => {
    it('debería retornar una lista paginada de reservaciones (200)', async () => {
      // Creamos algunas reservaciones de prueba
      const reservation1 = await reservationRepository.save({
        spaceId: testSpaceId,
        placeId: testPlaceId,
        clientEmail: 'test1@example.com',
        reservationDate: new Date('2025-01-25'),
        startTime: new Date('2025-01-25T10:00:00Z'),
        endTime: new Date('2025-01-25T11:00:00Z'),
        isDeleted: false,
      });

      const reservation2 = await reservationRepository.save({
        spaceId: testSpaceId,
        placeId: testPlaceId,
        clientEmail: 'test2@example.com',
        reservationDate: new Date('2025-01-26'),
        startTime: new Date('2025-01-26T10:00:00Z'),
        endTime: new Date('2025-01-26T11:00:00Z'),
        isDeleted: false,
      });

      const response = await request(app.getHttpServer())
        .get('/reservations?page=1&limit=10')
        .set('x-api-key', testApiKey)
        .expect(200);

      // Validamos la estructura de la respuesta
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('total');
      expect(response.body.data).toHaveProperty('page');
      expect(response.body.data).toHaveProperty('limit');
      expect(response.body.data).toHaveProperty('totalPages');
      expect(Array.isArray(response.body.data.data)).toBe(true);
      expect(response.body.data.total).toBeGreaterThanOrEqual(2);
    });

    it('debería retornar una lista vacía cuando no hay reservaciones', async () => {
      const response = await request(app.getHttpServer())
        .get('/reservations')
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data.data).toEqual([]);
      expect(response.body.data.total).toBe(0);
    });
  });

  describe('GET /reservations/:id - Obtener Reservación por ID', () => {
    it('debería retornar una reservación específica (200)', async () => {
      // Creamos una reservación de prueba
      const reservation = await reservationRepository.save({
        spaceId: testSpaceId,
        placeId: testPlaceId,
        clientEmail: 'test@example.com',
        reservationDate: new Date('2025-01-25'),
        startTime: new Date('2025-01-25T10:00:00Z'),
        endTime: new Date('2025-01-25T11:00:00Z'),
        isDeleted: false,
      });

      const response = await request(app.getHttpServer())
        .get(`/reservations/${reservation.id}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(response.body.data.id).toBe(reservation.id);
      expect(response.body.data.clientEmail).toBe('test@example.com');
    });

    it('debería retornar 404 cuando la reservación no existe', async () => {
      await request(app.getHttpServer())
        .get('/reservations/99999')
        .set('x-api-key', testApiKey)
        .expect(404);
    });
  });

  describe('PATCH /reservations/:id - Actualizar Reservación', () => {
    it('debería actualizar una reservación exitosamente (200)', async () => {
      // Creamos una reservación de prueba
      const reservation = await reservationRepository.save({
        spaceId: testSpaceId,
        placeId: testPlaceId,
        clientEmail: 'old@example.com',
        reservationDate: new Date('2025-01-25'),
        startTime: new Date('2025-01-25T10:00:00Z'),
        endTime: new Date('2025-01-25T11:00:00Z'),
        isDeleted: false,
      });

      const updateDto = {
        clientEmail: 'updated@example.com',
      };

      const response = await request(app.getHttpServer())
        .patch(`/reservations/${reservation.id}`)
        .set('x-api-key', testApiKey)
        .send(updateDto)
        .expect(200);

      expect(response.body.data.clientEmail).toBe('updated@example.com');
    });
  });

  describe('DELETE /reservations/:id - Eliminar Reservación', () => {
    it('debería eliminar una reservación exitosamente (200)', async () => {
      // Creamos una reservación de prueba
      const reservation = await reservationRepository.save({
        spaceId: testSpaceId,
        placeId: testPlaceId,
        clientEmail: 'test@example.com',
        reservationDate: new Date('2025-01-25'),
        startTime: new Date('2025-01-25T10:00:00Z'),
        endTime: new Date('2025-01-25T11:00:00Z'),
        isDeleted: false,
      });

      await request(app.getHttpServer())
        .delete(`/reservations/${reservation.id}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      // Verificamos que la reservación fue marcada como eliminada (soft delete)
      const deletedReservation = await reservationRepository.findOne({
        where: { id: reservation.id },
      });
      expect(deletedReservation?.isDeleted).toBe(true);
    });

    it('debería retornar 404 cuando la reservación no existe', async () => {
      await request(app.getHttpServer())
        .delete('/reservations/99999')
        .set('x-api-key', testApiKey)
        .expect(404);
    });
  });

  describe('Flujo Completo E2E - CRUD de Reservaciones', () => {
    it('debería completar el flujo completo: Crear -> Leer -> Actualizar -> Eliminar', async () => {
      // 1. CREAR (Create)
      const createDto = {
        spaceId: testSpaceId,
        clientEmail: 'e2e-flow@example.com',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T14:00:00Z',
        endTime: '2025-01-25T15:00:00Z',
      };

      const createResponse = await request(app.getHttpServer())
        .post('/reservations')
        .set('x-api-key', testApiKey)
        .send(createDto)
        .expect(201);

      const reservationId = createResponse.body.data.id;
      expect(reservationId).toBeDefined();

      // 2. LEER (Read) - Obtener la reservación creada
      const getResponse = await request(app.getHttpServer())
        .get(`/reservations/${reservationId}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      expect(getResponse.body.data.id).toBe(reservationId);
      expect(getResponse.body.data.clientEmail).toBe(createDto.clientEmail);

      // 3. ACTUALIZAR (Update)
      const updateDto = {
        clientEmail: 'updated-e2e@example.com',
      };

      const updateResponse = await request(app.getHttpServer())
        .patch(`/reservations/${reservationId}`)
        .set('x-api-key', testApiKey)
        .send(updateDto)
        .expect(200);

      expect(updateResponse.body.data.clientEmail).toBe(updateDto.clientEmail);

      // 4. ELIMINAR (Delete)
      await request(app.getHttpServer())
        .delete(`/reservations/${reservationId}`)
        .set('x-api-key', testApiKey)
        .expect(200);

      // 5. Verificar que ya no existe (soft delete)
      await request(app.getHttpServer())
        .get(`/reservations/${reservationId}`)
        .set('x-api-key', testApiKey)
        .expect(404);
    });
  });
});
