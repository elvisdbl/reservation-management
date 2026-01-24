import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Place } from '../../entities/place.entity';
import { CreatePlaceDto } from './dto/create-place.dto';
import { UpdatePlaceDto } from './dto/update-place.dto';

@Injectable()
export class PlacesService {
  constructor(
    @InjectRepository(Place)
    private placesRepository: Repository<Place>,
  ) {}

  async create(createPlaceDto: CreatePlaceDto): Promise<Place> {
    const place = this.placesRepository.create(createPlaceDto);
    return this.placesRepository.save(place);
  }

  async findAll(): Promise<Place[]> {
    return this.placesRepository.find({
      where: { isDeleted: false },
      relations: ['spaces'],
    });
  }

  async findOne(id: number): Promise<Place> {
    const place = await this.placesRepository.findOne({
      where: { id, isDeleted: false },
      relations: ['spaces'],
    });

    if (!place) {
      throw new NotFoundException(`Place with ID ${id} not found`);
    }

    return place;
  }

  async update(id: number, updatePlaceDto: UpdatePlaceDto): Promise<Place> {
    const place = await this.findOne(id);
    Object.assign(place, updatePlaceDto);
    return this.placesRepository.save(place);
  }

  async remove(id: number): Promise<void> {
    const place = await this.findOne(id);
    place.isDeleted = true;
    await this.placesRepository.save(place);
  }
}
