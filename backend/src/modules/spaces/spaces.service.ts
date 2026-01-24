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

  async findAll(page: number = 1, limit: number = 10): Promise<{
    data: Space[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const [data, total] = await this.spacesRepository.findAndCount({
      where: { isDeleted: false },
      relations: ['place'],
      skip: (page - 1) * limit,
      take: limit,
    });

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
