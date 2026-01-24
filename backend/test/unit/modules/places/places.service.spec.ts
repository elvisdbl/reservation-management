import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlacesService } from '../../../../src/modules/places/places.service';
import { Place } from '../../../../src/entities/place.entity';
import { NotFoundException } from '@nestjs/common';

describe('PlacesService', () => {
  let service: PlacesService;
  let placeRepository: Repository<Place>;

  const mockPlaceRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlacesService,
        {
          provide: getRepositoryToken(Place),
          useValue: mockPlaceRepository,
        },
      ],
    }).compile();

    service = module.get<PlacesService>(PlacesService);
    placeRepository = module.get<Repository<Place>>(getRepositoryToken(Place));
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a place successfully', async () => {
      const createPlaceDto = {
        name: 'Test Place',
        location: 'Test Location',
        latitude: 8.9824,
        longitude: -79.5199,
        timezone: 'America/Panama',
      };

      const mockPlace = { id: 1, ...createPlaceDto };
      mockPlaceRepository.create.mockReturnValue(mockPlace);
      mockPlaceRepository.save.mockResolvedValue(mockPlace);

      const result = await service.create(createPlaceDto);

      expect(result).toEqual(mockPlace);
      expect(mockPlaceRepository.create).toHaveBeenCalledWith(createPlaceDto);
      expect(mockPlaceRepository.save).toHaveBeenCalledWith(mockPlace);
    });
  });

  describe('findAll', () => {
    it('should return all non-deleted places', async () => {
      const mockPlaces = [
        { id: 1, name: 'Place 1', isDeleted: false },
        { id: 2, name: 'Place 2', isDeleted: false },
      ];

      mockPlaceRepository.find.mockResolvedValue(mockPlaces);

      const result = await service.findAll();

      expect(result).toEqual(mockPlaces);
      expect(mockPlaceRepository.find).toHaveBeenCalledWith({
        where: { isDeleted: false },
        relations: ['spaces'],
      });
    });
  });

  describe('findOne', () => {
    it('should return a place by id', async () => {
      const mockPlace = {
        id: 1,
        name: 'Test Place',
        isDeleted: false,
        spaces: [],
      };

      mockPlaceRepository.findOne.mockResolvedValue(mockPlace);

      const result = await service.findOne(1);

      expect(result).toEqual(mockPlace);
      expect(mockPlaceRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isDeleted: false },
        relations: ['spaces'],
      });
    });

    it('should throw NotFoundException if place not found', async () => {
      mockPlaceRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(999)).rejects.toThrow(
        'Place with ID 999 not found',
      );
    });
  });

  describe('update', () => {
    it('should update a place successfully', async () => {
      const existingPlace = {
        id: 1,
        name: 'Old Name',
        location: 'Old Location',
        isDeleted: false,
      };
      const updateDto = { name: 'New Name' };

      mockPlaceRepository.findOne.mockResolvedValue(existingPlace);
      mockPlaceRepository.save.mockResolvedValue({
        ...existingPlace,
        ...updateDto,
      });

      const result = await service.update(1, updateDto);

      expect(result.name).toBe('New Name');
      expect(mockPlaceRepository.save).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should mark place as deleted (soft delete)', async () => {
      const mockPlace = {
        id: 1,
        name: 'Test Place',
        isDeleted: false,
      };

      mockPlaceRepository.findOne.mockResolvedValue(mockPlace);
      mockPlaceRepository.save.mockResolvedValue({
        ...mockPlace,
        isDeleted: true,
      });

      await service.remove(1);

      expect(mockPlaceRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ isDeleted: true }),
      );
    });
  });
});
