import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpacesService } from './spaces.service';
import { Space } from '../../entities/space.entity';
import { Place } from '../../entities/place.entity';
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
});
