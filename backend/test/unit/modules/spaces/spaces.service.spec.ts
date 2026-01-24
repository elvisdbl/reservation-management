import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpacesService } from '../../../../src/modules/spaces/spaces.service';
import { Space } from '../../../../src/entities/space.entity';
import { Place } from '../../../../src/entities/place.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('SpacesService', () => {
  let service: SpacesService;
  let spaceRepository: Repository<Space>;
  let placeRepository: Repository<Place>;

  const mockSpaceRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockPlaceRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpacesService,
        {
          provide: getRepositoryToken(Space),
          useValue: mockSpaceRepository,
        },
        {
          provide: getRepositoryToken(Place),
          useValue: mockPlaceRepository,
        },
      ],
    }).compile();

    service = module.get<SpacesService>(SpacesService);
    spaceRepository = module.get<Repository<Space>>(getRepositoryToken(Space));
    placeRepository = module.get<Repository<Place>>(getRepositoryToken(Place));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a space successfully', async () => {
      const createSpaceDto = {
        placeId: 1,
        name: 'Test Space',
        capacity: 10,
      };

      const mockPlace = { id: 1, name: 'Test Place' };
      const mockSpace = { id: 1, ...createSpaceDto };

      mockPlaceRepository.findOne.mockResolvedValue(mockPlace);
      mockSpaceRepository.create.mockReturnValue(mockSpace);
      mockSpaceRepository.save.mockResolvedValue(mockSpace);

      const result = await service.create(createSpaceDto);

      expect(result).toEqual(mockSpace);
      expect(mockPlaceRepository.findOne).toHaveBeenCalledWith({
        where: { id: createSpaceDto.placeId, isDeleted: false },
      });
      expect(mockSpaceRepository.create).toHaveBeenCalledWith(createSpaceDto);
      expect(mockSpaceRepository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException if place not found', async () => {
      const createSpaceDto = {
        placeId: 999,
        name: 'Test Space',
        capacity: 10,
      };

      mockPlaceRepository.findOne.mockResolvedValue(null);

      await expect(service.create(createSpaceDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated spaces', async () => {
      const mockSpaces = [
        { id: 1, name: 'Space 1', isDeleted: false },
        { id: 2, name: 'Space 2', isDeleted: false },
      ];
      const total = 2;

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockSpaces, total]),
      };

      mockSpaceRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      const result = await service.findAll(1, 10);

      expect(result).toEqual({
        data: mockSpaces,
        total,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should filter by search term', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockSpaceRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      await service.findAll(1, 10, 'test');

      expect(mockQueryBuilder.andWhere).toHaveBeenCalled();
    });

    it('should filter by type', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockSpaceRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      await service.findAll(1, 10, undefined, 'meeting');

      expect(mockQueryBuilder.andWhere).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a space by id', async () => {
      const mockSpace = { id: 1, name: 'Test Space', isDeleted: false };

      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);

      const result = await service.findOne(1);

      expect(result).toEqual(mockSpace);
      expect(mockSpaceRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isDeleted: false },
        relations: ['place', 'reservations'],
      });
    });

    it('should throw NotFoundException if space not found', async () => {
      mockSpaceRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a space successfully', async () => {
      const existingSpace = {
        id: 1,
        name: 'Old Name',
        capacity: 10,
        isDeleted: false,
      };
      const updateDto = { name: 'New Name' };

      mockSpaceRepository.findOne.mockResolvedValue(existingSpace);
      mockPlaceRepository.findOne.mockResolvedValue({ id: 1 });
      mockSpaceRepository.save.mockResolvedValue({
        ...existingSpace,
        ...updateDto,
      });

      const result = await service.update(1, updateDto);

      expect(result.name).toBe('New Name');
      expect(mockSpaceRepository.save).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should mark space as deleted (soft delete)', async () => {
      const mockSpace = {
        id: 1,
        name: 'Test Space',
        isDeleted: false,
      };

      mockSpaceRepository.findOne.mockResolvedValue(mockSpace);
      mockSpaceRepository.save.mockResolvedValue({
        ...mockSpace,
        isDeleted: true,
      });

      await service.remove(1);

      expect(mockSpace.isDeleted).toBe(true);
      expect(mockSpaceRepository.save).toHaveBeenCalledWith(mockSpace);
    });
  });
});
