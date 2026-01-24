/**
 * TEST DE INTEGRACIÓN - ReservationsController
 * 
 * Este test de integración valida la interacción entre el controlador,
 * el servicio, y las validaciones de DTOs. A diferencia del test unitario,
 * aquí probamos cómo trabajan juntos los componentes.
 * 
 * ¿Qué es un test de integración?
 * - Prueba la integración entre múltiples componentes (controlador + servicio)
 * - Valida el flujo completo de una petición HTTP
 * - Usa mocks del servicio pero prueba la estructura real del controlador
 * - Valida transformaciones de datos, validaciones, y respuestas HTTP
 */
import { Test, TestingModule } from '@nestjs/testing';
import { ReservationsController } from '../../../../src/modules/reservations/reservations.controller';
import { ReservationsService } from '../../../../src/modules/reservations/reservations.service';
import { CreateReservationDto } from '../../../../src/modules/reservations/dto/create-reservation.dto';
import { UpdateReservationDto } from '../../../../src/modules/reservations/dto/update-reservation.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ApiKeyGuard } from '../../../../src/common/guards/api-key.guard';

describe('ReservationsController (Integration Test)', () => {
  let controller: ReservationsController;
  let service: ReservationsService;

  // Mock del servicio: Simulamos el servicio real pero controlamos su comportamiento
  const mockReservationsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    // Configuramos el módulo de testing con el servicio mockeado
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReservationsController],
      providers: [
        {
          provide: ReservationsService,
          useValue: mockReservationsService,
        },
      ],
    })
      .overrideGuard(ApiKeyGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ReservationsController>(ReservationsController);
    service = module.get<ReservationsService>(ReservationsService);

    // Limpiamos los mocks antes de cada test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /reservations - Crear Reservación', () => {
    it('debería crear una reservación y retornar los datos correctamente', async () => {
      // Arrange: Preparamos los datos de entrada y la respuesta esperada
      const createDto: CreateReservationDto = {
        spaceId: 1,
        clientEmail: 'test@example.com',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T10:00:00Z',
        endTime: '2025-01-25T11:00:00Z',
      };

      const expectedReservation = {
        id: 1,
        ...createDto,
        placeId: 1,
      };

      mockReservationsService.create.mockResolvedValue(expectedReservation);

      // Act: Llamamos al método del controlador
      const result = await controller.create(createDto);

      // Assert: Verificamos que el servicio fue llamado correctamente y el resultado
      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(service.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedReservation);
    });

    it('debería propagar errores del servicio (ej: espacio no encontrado)', async () => {
      // Arrange: El servicio lanza una excepción
      const createDto: CreateReservationDto = {
        spaceId: 999,
        clientEmail: 'test@example.com',
        reservationDate: '2025-01-25',
        startTime: '2025-01-25T10:00:00Z',
        endTime: '2025-01-25T11:00:00Z',
      };

      mockReservationsService.create.mockRejectedValue(
        new NotFoundException('Space with ID 999 not found'),
      );

      // Act & Assert: El error debe propagarse
      await expect(controller.create(createDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('GET /reservations - Listar Reservaciones', () => {
    it('debería retornar una lista paginada de reservaciones', async () => {
      // Arrange
      const expectedResponse = {
        data: [
          {
            id: 1,
            clientEmail: 'test1@example.com',
            space: { id: 1, name: 'Sala A' },
          },
          {
            id: 2,
            clientEmail: 'test2@example.com',
            space: { id: 2, name: 'Sala B' },
          },
        ],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockReservationsService.findAll.mockResolvedValue(expectedResponse);

      // Act
      const result = await controller.findAll(1, 10);

      // Assert
      expect(service.findAll).toHaveBeenCalledWith(1, 10, undefined, undefined);
      expect(result).toEqual(expectedResponse);
    });

    it('debería usar valores por defecto cuando no se proporcionan parámetros', async () => {
      // Arrange
      mockReservationsService.findAll.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      });

      // Act: Sin parámetros
      await controller.findAll();

      // Assert: Debe usar valores por defecto (page=1, limit=10)
      expect(service.findAll).toHaveBeenCalledWith(1, 10, undefined, undefined);
    });

    it('debería pasar parámetros de búsqueda y estado', async () => {
      // Arrange
      mockReservationsService.findAll.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      });

      // Act
      await controller.findAll(1, 10, 'test@example.com', 'active');

      // Assert
      expect(service.findAll).toHaveBeenCalledWith(1, 10, 'test@example.com', 'active');
    });
  });

  describe('GET /reservations/:id - Obtener Reservación por ID', () => {
    it('debería retornar una reservación cuando existe', async () => {
      // Arrange
      const expectedReservation = {
        id: 1,
        clientEmail: 'test@example.com',
        space: { id: 1, name: 'Sala A' },
      };

      mockReservationsService.findOne.mockResolvedValue(expectedReservation);

      // Act
      const result = await controller.findOne('1');

      // Assert
      expect(service.findOne).toHaveBeenCalledWith(1); // Debe convertir string a number
      expect(result).toEqual(expectedReservation);
    });

    it('debería propagar NotFoundException cuando la reservación no existe', async () => {
      // Arrange
      mockReservationsService.findOne.mockRejectedValue(
        new NotFoundException('Reservation with ID 999 not found'),
      );

      // Act & Assert
      await expect(controller.findOne('999')).rejects.toThrow(NotFoundException);
    });
  });

  describe('PATCH /reservations/:id - Actualizar Reservación', () => {
    it('debería actualizar una reservación exitosamente', async () => {
      // Arrange
      const updateDto: UpdateReservationDto = {
        clientEmail: 'updated@example.com',
      };

      const updatedReservation = {
        id: 1,
        clientEmail: 'updated@example.com',
        spaceId: 1,
      };

      mockReservationsService.update.mockResolvedValue(updatedReservation);

      // Act
      const result = await controller.update('1', updateDto);

      // Assert
      expect(service.update).toHaveBeenCalledWith(1, updateDto);
      expect(result).toEqual(updatedReservation);
    });

    it('debería propagar errores de validación del servicio', async () => {
      // Arrange
      const updateDto: UpdateReservationDto = {
        startTime: '2025-01-25T11:00:00Z',
        endTime: '2025-01-25T10:00:00Z', // Hora fin antes de inicio
      };

      mockReservationsService.update.mockRejectedValue(
        new BadRequestException('Start time must be before end time'),
      );

      // Act & Assert
      await expect(controller.update('1', updateDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('DELETE /reservations/:id - Eliminar Reservación', () => {
    it('debería eliminar una reservación exitosamente', async () => {
      // Arrange
      mockReservationsService.remove.mockResolvedValue(undefined);

      // Act
      await controller.remove('1');

      // Assert
      expect(service.remove).toHaveBeenCalledWith(1);
      expect(service.remove).toHaveBeenCalledTimes(1);
    });

    it('debería propagar NotFoundException cuando la reservación no existe', async () => {
      // Arrange
      mockReservationsService.remove.mockRejectedValue(
        new NotFoundException('Reservation with ID 999 not found'),
      );

      // Act & Assert
      await expect(controller.remove('999')).rejects.toThrow(NotFoundException);
    });
  });
});
