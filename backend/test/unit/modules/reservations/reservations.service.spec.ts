/**
 * TEST UNITARIO - ReservationsService
 * 
 * Este test unitario valida la lógica de negocio del servicio de reservaciones
 * de forma aislada, utilizando mocks de las dependencias (repositorios).
 * 
 * ¿Qué es un test unitario?
 * - Prueba una unidad de código (método/clase) de forma aislada
 * - Usa mocks/stubs para simular dependencias externas
 * - Es rápido y no requiere base de datos real
 * - Valida la lógica de negocio específica
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReservationsService } from '../../../../src/modules/reservations/reservations.service';
import { Reservation } from '../../../../src/entities/reservation.entity';
import { Space } from '../../../../src/entities/space.entity';
import {
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

describe('ReservationsService (Unit Test)', () => {
  let service: ReservationsService;
  let reservationRepository: Repository<Reservation>;
  let spaceRepository: Repository<Space>;

  // Mocks: Simulamos los repositorios para aislar el servicio
  const mockReservationRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
    count: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  // Helper para resetear mocks antes de cada test
  const resetMocks = () => {
    Object.values(mockReservationRepository).forEach((mock) => {
      if (jest.isMockFunction(mock)) {
        mock.mockReset();
      }
    });
    Object.values(mockSpaceRepository).forEach((mock) => {
      if (jest.isMockFunction(mock)) {
        mock.mockReset();
      }
    });
  };

  const mockSpaceRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    // Configuramos el módulo de testing con mocks
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationsService,
        {
          provide: getRepositoryToken(Reservation),
          useValue: mockReservationRepository,
        },
        {
          provide: getRepositoryToken(Space),
          useValue: mockSpaceRepository,
        },
      ],
    }).compile();

    service = module.get<ReservationsService>(ReservationsService);
    reservationRepository = module.get<Repository<Reservation>>(
      getRepositoryToken(Reservation),
    );
    spaceRepository = module.get<Repository<Space>>(getRepositoryToken(Space));

    // Limpiamos los mocks antes de cada test
    resetMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create() - Crear Reservación', () => {
    const createReservationDto = {
      spaceId: 1,
      clientEmail: 'test@example.com',
      reservationDate: '2025-01-25',
      startTime: '2025-01-25T10:00:00Z',
      endTime: '2025-01-25T11:00:00Z',
    };

    it('debería crear una reservación exitosamente cuando todos los datos son válidos', async () => {
      // Arrange (Preparar): Configuramos los mocks para un caso exitoso
      const mockSpace = {
        id: 1,
        placeId: 1,
        name: 'Sala de Reuniones A',
        isDeleted: false,
      };
      const mockReservation = {
        id: 1,
        ...createReservationDto,
        placeId: 1,
      };

      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);
      mockReservationRepository.findOne.mockResolvedValue(null); // No hay conflictos
      mockReservationRepository.count.mockResolvedValue(0); // No excede límite semanal
      mockReservationRepository.create.mockReturnValue(mockReservation);
      mockReservationRepository.save.mockResolvedValue(mockReservation);

      // Act (Actuar): Ejecutamos el método a probar
      const result = await service.create(createReservationDto);

      // Assert (Verificar): Validamos el resultado y las interacciones
      expect(result).toEqual(mockReservation);
      expect(mockSpaceRepository.findOne).toHaveBeenCalledWith({
        where: { id: createReservationDto.spaceId, isDeleted: false },
      });
      expect(mockReservationRepository.save).toHaveBeenCalled();
    });

    it('debería lanzar NotFoundException cuando el espacio no existe', async () => {
      // Arrange: El espacio no existe
      mockSpaceRepository.findOne.mockResolvedValue(null);

      // Act & Assert: Debe lanzar excepción
      await expect(service.create(createReservationDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.create(createReservationDto)).rejects.toThrow(
        'Space with ID 1 not found',
      );
    });

    it('debería lanzar BadRequestException cuando la hora de inicio >= hora de fin', async () => {
      // Arrange: Hora de inicio mayor o igual a hora de fin
      const invalidDto = {
        ...createReservationDto,
        startTime: '2025-01-25T11:00:00Z',
        endTime: '2025-01-25T10:00:00Z',
      };
      const mockSpace = { id: 1, placeId: 1, isDeleted: false };
      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);

      // Act & Assert
      await expect(service.create(invalidDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.create(invalidDto)).rejects.toThrow(
        'Start time must be before end time',
      );
    });

    it('debería lanzar ConflictException cuando hay conflicto de horarios (solapamiento parcial)', async () => {
      /**
       * REGLA DE NEGOCIO: Validación de conflictos de horarios
       * 
       * Escenario: Intentar crear una reservación que se solapa parcialmente
       * con una reservación existente en el mismo espacio.
       * 
       * Existente: [10:00 ────────── 11:00]
       * Nueva:      [10:30 ────────── 11:30]  ← Se solapan 30 minutos
       * 
       * Resultado esperado: ConflictException
       */
      // Arrange: Existe una reservación que se solapa parcialmente
      const mockSpace = { id: 1, placeId: 1, isDeleted: false };
      const conflictingReservation = {
        id: 2,
        spaceId: 1,
        startTime: new Date('2025-01-25T10:30:00Z'), // Se solapa con la nueva
        endTime: new Date('2025-01-25T11:30:00Z'),
      };

      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);
      mockReservationRepository.findOne.mockResolvedValue(
        conflictingReservation,
      );

      // Act & Assert
      await expect(service.create(createReservationDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.create(createReservationDto)).rejects.toThrow(
        'There is already a reservation for this space at the requested time',
      );
    });

    it('debería lanzar ConflictException cuando la nueva reservación contiene completamente a la existente', async () => {
      /**
       * Escenario: Nueva reservación contiene completamente a la existente
       * 
       * Existente: [10:00 ────────── 11:00]
       * Nueva:     [09:00 ──────────────────── 12:00]  ← Contiene completamente
       * 
       * Resultado esperado: ConflictException
       */
      const mockSpace = { id: 1, placeId: 1, isDeleted: false };
      const conflictingReservation = {
        id: 2,
        spaceId: 1,
        startTime: new Date('2025-01-25T10:00:00Z'),
        endTime: new Date('2025-01-25T11:00:00Z'),
      };

      const newReservationDto = {
        ...createReservationDto,
        startTime: '2025-01-25T09:00:00Z', // Empieza antes
        endTime: '2025-01-25T12:00:00Z',   // Termina después
      };

      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);
      mockReservationRepository.findOne.mockResolvedValue(
        conflictingReservation,
      );

      await expect(service.create(newReservationDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('NO debería lanzar ConflictException cuando las reservaciones son adyacentes (no se solapan)', async () => {
      /**
       * Escenario: Reservaciones adyacentes (no hay conflicto)
       * 
       * Existente: [10:00 ────────── 11:00]
       * Nueva:      [11:00 ────────── 12:00]  ← Adyacente, no se solapan
       * 
       * Resultado esperado: ✅ Permitido (no hay excepción)
       */
      const mockSpace = { id: 1, placeId: 1, isDeleted: false };
      const adjacentReservationDto = {
        ...createReservationDto,
        startTime: '2025-01-25T11:00:00Z', // Empieza justo cuando termina la existente
        endTime: '2025-01-25T12:00:00Z',
      };

      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);
      mockReservationRepository.findOne.mockResolvedValue(null); // No hay conflicto
      mockReservationRepository.count.mockResolvedValue(0);
      mockReservationRepository.create.mockReturnValue({
        id: 1,
        ...adjacentReservationDto,
      });
      mockReservationRepository.save.mockResolvedValue({
        id: 1,
        ...adjacentReservationDto,
      });

      // Act: No debe lanzar excepción
      const result = await service.create(adjacentReservationDto);

      // Assert: Debe crear la reservación exitosamente
      expect(result).toBeDefined();
      expect(result.id).toBe(1);
    });

    it('debería lanzar BadRequestException cuando se excede el límite semanal (3 reservaciones)', async () => {
      // Arrange: El cliente ya tiene 3 reservaciones esta semana
      const mockSpace = { id: 1, placeId: 1, isDeleted: false };
      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);
      mockReservationRepository.findOne.mockResolvedValue(null);
      mockReservationRepository.count.mockResolvedValue(3); // Ya tiene 3 reservaciones

      // Act & Assert
      await expect(service.create(createReservationDto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.create(createReservationDto)).rejects.toThrow(
        'Maximum 3 reservations per week allowed',
      );
    });
  });

  describe('findAll() - Listar Reservaciones', () => {
    it('debería retornar una lista paginada de reservaciones', async () => {
      // Arrange
      const mockReservations = [
        { id: 1, clientEmail: 'test@example.com' },
        { id: 2, clientEmail: 'test2@example.com' },
      ];
      const total = 2;

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockReservations, total]),
      };

      mockReservationRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.findAll(1, 10);

      // Assert
      expect(result).toEqual({
        data: mockReservations,
        total,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
      expect(mockReservationRepository.createQueryBuilder).toHaveBeenCalled();
    });

    it('debería calcular correctamente la paginación', async () => {
      // Arrange: 25 reservaciones, página 2, límite 10
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 25]),
      };

      mockReservationRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      // Act
      const result = await service.findAll(2, 10);

      // Assert
      expect(result.totalPages).toBe(3); // Math.ceil(25/10) = 3
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(10); // (2-1) * 10
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
    });

    it('debería filtrar por búsqueda cuando se proporciona search', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockReservationRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      await service.findAll(1, 10, 'test@example.com');

      expect(mockQueryBuilder.andWhere).toHaveBeenCalled();
    });

    it('debería filtrar por estado cuando se proporciona status', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockReservationRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      await service.findAll(1, 10, undefined, 'active');

      expect(mockQueryBuilder.andWhere).toHaveBeenCalled();
    });
  });

  describe('findOne() - Obtener Reservación por ID', () => {
    it('debería retornar una reservación cuando existe', async () => {
      // Arrange
      const mockReservation = {
        id: 1,
        clientEmail: 'test@example.com',
        space: { id: 1, name: 'Sala A' },
      };
      mockReservationRepository.findOne.mockResolvedValue(mockReservation);

      // Act
      const result = await service.findOne(1);

      // Assert
      expect(result).toEqual(mockReservation);
      expect(mockReservationRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isDeleted: false },
        relations: ['space', 'space.place'],
      });
    });

    it('debería lanzar NotFoundException cuando la reservación no existe', async () => {
      // Arrange
      mockReservationRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(999)).rejects.toThrow(
        'Reservation with ID 999 not found',
      );
    });
  });

  describe('update() - Actualizar Reservación', () => {
    it('debería actualizar una reservación exitosamente', async () => {
      // Arrange
      const existingReservation = {
        id: 1,
        spaceId: 1,
        clientEmail: 'old@example.com',
        startTime: new Date('2025-01-25T10:00:00Z'),
        endTime: new Date('2025-01-25T11:00:00Z'),
      };
      const updateDto = {
        clientEmail: 'new@example.com',
      };

      mockReservationRepository.findOne
        .mockResolvedValueOnce(existingReservation) // Para findOne
        .mockResolvedValueOnce(null); // No hay conflictos
      mockReservationRepository.save.mockResolvedValue({
        ...existingReservation,
        ...updateDto,
      });

      // Act
      const result = await service.update(1, updateDto);

      // Assert
      expect(result.clientEmail).toBe('new@example.com');
      expect(mockReservationRepository.save).toHaveBeenCalled();
    });
  });

  describe('remove() - Eliminar Reservación (Soft Delete)', () => {
    it('debería marcar la reservación como eliminada (soft delete)', async () => {
      // Arrange
      const mockReservation = {
        id: 1,
        isDeleted: false,
        space: { id: 1, name: 'Test Space' },
        place: { id: 1, name: 'Test Place' },
      };
      
      // findOne es llamado por remove() que internamente llama a findOne()
      mockReservationRepository.findOne.mockResolvedValue(mockReservation);
      mockReservationRepository.save.mockResolvedValue({
        ...mockReservation,
        isDeleted: true,
      });

      // Act
      await service.remove(1);

      // Assert
      // findOne es llamado dos veces: una por remove() y otra por findOne() interno
      expect(mockReservationRepository.findOne).toHaveBeenCalled();
      expect(mockReservationRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ isDeleted: true }),
      );
    });

    it('debería lanzar NotFoundException cuando la reservación no existe', async () => {
      // Arrange
      mockReservationRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      await expect(service.remove(999)).rejects.toThrow(
        'Reservation with ID 999 not found',
      );
    });
  });
});
