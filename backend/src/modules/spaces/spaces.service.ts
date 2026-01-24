import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Space } from '../../entities/space.entity';
import { Place } from '../../entities/place.entity';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';

@Injectable()
export class SpacesService {
  constructor(
    @InjectRepository(Space)
    private spacesRepository: Repository<Space>,
    @InjectRepository(Place)
    private placesRepository: Repository<Place>,
  ) {}

  async create(createSpaceDto: CreateSpaceDto): Promise<Space> {
    const place = await this.placesRepository.findOne({
      where: { id: createSpaceDto.placeId, isDeleted: false },
    });

    if (!place) {
      throw new BadRequestException(
        `Place with ID ${createSpaceDto.placeId} not found`,
      );
    }

    const space = this.spacesRepository.create(createSpaceDto);
    return this.spacesRepository.save(space);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    type?: string,
  ): Promise<{
    data: Space[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const queryBuilder = this.spacesRepository
      .createQueryBuilder('space')
      .leftJoinAndSelect('space.place', 'place')
      .where('space.isDeleted = :isDeleted', { isDeleted: false });

    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere(
        '(LOWER(space.name) LIKE :search OR LOWER(place.name) LIKE :search OR LOWER(space.description) LIKE :search OR LOWER(space.reference) LIKE :search)',
        { search: searchTerm },
      );
    }

    if (type && type !== 'all') {
      const typeLower = type.toLowerCase();
      if (typeLower === 'meeting' || typeLower === 'sala') {
        queryBuilder.andWhere(
          '(LOWER(space.name) LIKE :meeting1 OR LOWER(space.name) LIKE :meeting2)',
          { meeting1: '%sala%', meeting2: '%meeting%' },
        );
      } else if (typeLower === 'office' || typeLower === 'oficina') {
        queryBuilder.andWhere(
          '(LOWER(space.name) LIKE :office1 OR LOWER(space.name) LIKE :office2)',
          { office1: '%oficina%', office2: '%office%' },
        );
      } else if (typeLower === 'shared' || typeLower === 'compartida') {
        queryBuilder.andWhere(
          '(LOWER(space.name) NOT LIKE :notMeeting1 AND LOWER(space.name) NOT LIKE :notMeeting2 AND LOWER(space.name) NOT LIKE :notOffice1 AND LOWER(space.name) NOT LIKE :notOffice2)',
          {
            notMeeting1: '%sala%',
            notMeeting2: '%meeting%',
            notOffice1: '%oficina%',
            notOffice2: '%office%',
          },
        );
      }
    }

    queryBuilder.skip((page - 1) * limit).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Space> {
    const space = await this.spacesRepository.findOne({
      where: { id, isDeleted: false },
      relations: ['place', 'reservations'],
    });

    if (!space) {
      throw new NotFoundException(`Space with ID ${id} not found`);
    }

    return space;
  }

  async update(id: number, updateSpaceDto: UpdateSpaceDto): Promise<Space> {
    const space = await this.findOne(id);

    if (updateSpaceDto.placeId) {
      const place = await this.placesRepository.findOne({
        where: { id: updateSpaceDto.placeId, isDeleted: false },
      });

      if (!place) {
        throw new BadRequestException(
          `Place with ID ${updateSpaceDto.placeId} not found`,
        );
      }
    }

    Object.assign(space, updateSpaceDto);
    return this.spacesRepository.save(space);
  }

  async remove(id: number): Promise<void> {
    const space = await this.findOne(id);
    space.isDeleted = true;
    await this.spacesRepository.save(space);
  }
}
