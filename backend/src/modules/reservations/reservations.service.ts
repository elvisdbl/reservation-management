import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual, Not, In } from 'typeorm';
import { Reservation } from '../../entities/reservation.entity';
import { Space } from '../../entities/space.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { startOfWeek, endOfWeek } from 'date-fns';

@Injectable()
export class ReservationsService {
  private readonly MAX_RESERVATIONS_PER_WEEK = 3;

  constructor(
    @InjectRepository(Reservation)
    private reservationsRepository: Repository<Reservation>,
    @InjectRepository(Space)
    private spacesRepository: Repository<Space>,
  ) {}

  async create(createReservationDto: CreateReservationDto): Promise<Reservation> {
    const space = await this.spacesRepository.findOne({
      where: { id: createReservationDto.spaceId, isDeleted: false },
    });

    if (!space) {
      throw new NotFoundException(
        `Space with ID ${createReservationDto.spaceId} not found`,
      );
    }

    const startTime = new Date(createReservationDto.startTime);
    const endTime = new Date(createReservationDto.endTime);

    if (startTime >= endTime) {
      throw new BadRequestException('Start time must be before end time');
    }

    /**
     * REGLA DE NEGOCIO: Validación de conflictos de horarios
     * 
     * Un cliente (identificado por email) puede realizar reservas para un espacio,
     * pero NO deben existir conflictos de horarios para el mismo espacio.
     * 
     * Dos reservaciones tienen conflicto si sus intervalos de tiempo se solapan.
     * 
     * Ejemplos de conflictos:
     * - Existente: [10:00 - 11:00], Nueva: [10:30 - 11:30] → CONFLICTO (se solapan)
     * - Existente: [10:00 - 11:00], Nueva: [09:00 - 12:00] → CONFLICTO (contiene la existente)
     * - Existente: [10:00 - 11:00], Nueva: [10:00 - 11:00] → CONFLICTO (mismo horario)
     * 
     * Ejemplos SIN conflicto:
     * - Existente: [10:00 - 11:00], Nueva: [11:00 - 12:00] → OK (adyacentes, no se solapan)
     * - Existente: [10:00 - 11:00], Nueva: [09:00 - 10:00] → OK (adyacentes, no se solapan)
     * - Existente: [10:00 - 11:00], Nueva: [12:00 - 13:00] → OK (no se solapan)
     * 
     * Lógica de detección:
     * Dos intervalos [A_start, A_end] y [B_start, B_end] se solapan si:
     * A_start < B_end AND A_end > B_start
     * 
     * En nuestro caso:
     * - Existente: [existing_start, existing_end]
     * - Nueva: [startTime, endTime]
     * 
     * Se solapan si: existing_start < endTime AND existing_end > startTime
     */
    const conflictingReservation = await this.reservationsRepository.findOne({
      where: {
        spaceId: createReservationDto.spaceId,
        isDeleted: false,
        startTime: LessThanOrEqual(endTime),
        endTime: MoreThanOrEqual(startTime),
      },
    });

    if (conflictingReservation) {
      throw new ConflictException(
        `There is already a reservation for this space at the requested time. ` +
          `Conflicting reservation: ${new Date(conflictingReservation.startTime).toLocaleString()} - ${new Date(conflictingReservation.endTime).toLocaleString()}`,
      );
    }

    // Check weekly limit
    const weekStart = startOfWeek(startTime, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(startTime, { weekStartsOn: 1 });

    const weeklyReservations = await this.reservationsRepository.count({
      where: {
        clientEmail: createReservationDto.clientEmail,
        isDeleted: false,
        startTime: Between(weekStart, weekEnd),
      },
    });

    if (weeklyReservations >= this.MAX_RESERVATIONS_PER_WEEK) {
      throw new BadRequestException(
        `Maximum ${this.MAX_RESERVATIONS_PER_WEEK} reservations per week allowed`,
      );
    }

    return this.reservationsRepository.save(
      this.reservationsRepository.create({
        ...createReservationDto,
        reservationDate: new Date(createReservationDto.reservationDate),
        startTime,
        endTime,
        placeId: createReservationDto.placeId || space.placeId,
      }),
    );
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    status?: string,
  ): Promise<{
    data: Reservation[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const now = new Date();

    const queryBuilder = this.reservationsRepository
      .createQueryBuilder('reservation')
      .leftJoinAndSelect('reservation.space', 'space')
      .leftJoinAndSelect('space.place', 'place')
      .where('reservation.isDeleted = :isDeleted', { isDeleted: false });

    if (status && status !== 'all') {
      switch (status) {
        case 'active':
          queryBuilder.andWhere('reservation.startTime <= :now', { now });
          queryBuilder.andWhere('reservation.endTime >= :now', { now });
          break;
        case 'upcoming':
          queryBuilder.andWhere('reservation.startTime > :now', { now });
          break;
        case 'completed':
          queryBuilder.andWhere('reservation.endTime < :now', { now });
          break;
        case 'today':
          const todayStart = new Date(now);
          todayStart.setHours(0, 0, 0, 0);
          const todayEnd = new Date(now);
          todayEnd.setHours(23, 59, 59, 999);
          queryBuilder.andWhere('reservation.startTime BETWEEN :todayStart AND :todayEnd', {
            todayStart,
            todayEnd,
          });
          break;
      }
    }

    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      queryBuilder.andWhere(
        '(LOWER(reservation.clientEmail) LIKE :search OR LOWER(space.name) LIKE :search OR LOWER(place.name) LIKE :search)',
        { search: searchTerm },
      );
    }

    queryBuilder
      .orderBy('reservation.startTime', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Reservation> {
    const reservation = await this.reservationsRepository.findOne({
      where: { id, isDeleted: false },
      relations: ['space', 'space.place'],
    });

    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }

    return reservation;
  }

  async update(
    id: number,
    updateReservationDto: UpdateReservationDto,
  ): Promise<Reservation> {
    const reservation = await this.findOne(id);

    if (updateReservationDto.startTime || updateReservationDto.endTime) {
      const startTime = updateReservationDto.startTime
        ? new Date(updateReservationDto.startTime)
        : reservation.startTime;
      const endTime = updateReservationDto.endTime
        ? new Date(updateReservationDto.endTime)
        : reservation.endTime;

      if (startTime >= endTime) {
        throw new BadRequestException('Start time must be before end time');
      }

      /**
       * REGLA DE NEGOCIO: Validación de conflictos de horarios al actualizar
       * Misma lógica que en create(), pero excluyendo la reservación actual
       * para permitir actualizaciones que no cambien el horario.
       */
      const conflictingReservation = await this.reservationsRepository.findOne({
        where: {
          spaceId: reservation.spaceId,
          id: Not(id),
          isDeleted: false,
          startTime: LessThanOrEqual(endTime),
          endTime: MoreThanOrEqual(startTime),
        },
      });

      if (conflictingReservation) {
        throw new ConflictException(
          `There is already a reservation for this space at the requested time. ` +
            `Conflicting reservation: ${new Date(conflictingReservation.startTime).toLocaleString()} - ${new Date(conflictingReservation.endTime).toLocaleString()}`,
        );
      }
    }

    /**
     * REGLA DE NEGOCIO: Revalidar límite semanal al actualizar fecha/horario.
     * Si cambia startTime (o reservationDate), el cliente no puede superar
     * MAX_RESERVATIONS_PER_WEEK en la nueva semana (excluyendo esta reserva).
     */
    const newStartTime = updateReservationDto.startTime
      ? new Date(updateReservationDto.startTime)
      : reservation.startTime;
    const dateOrTimeChanged =
      updateReservationDto.startTime != null ||
      updateReservationDto.reservationDate != null;

    if (dateOrTimeChanged) {
      const weekStart = startOfWeek(newStartTime, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(newStartTime, { weekStartsOn: 1 });

      const weeklyReservations = await this.reservationsRepository
        .createQueryBuilder('r')
        .where('r.clientEmail = :email', { email: reservation.clientEmail })
        .andWhere('r.isDeleted = :isDeleted', { isDeleted: false })
        .andWhere('r.startTime BETWEEN :weekStart AND :weekEnd', {
          weekStart,
          weekEnd,
        })
        .andWhere('r.id != :id', { id })
        .getCount();

      if (weeklyReservations >= this.MAX_RESERVATIONS_PER_WEEK) {
        throw new BadRequestException(
          `Maximum ${this.MAX_RESERVATIONS_PER_WEEK} reservations per week allowed`,
        );
      }
    }

    Object.assign(reservation, {
      ...updateReservationDto,
      reservationDate: updateReservationDto.reservationDate
        ? new Date(updateReservationDto.reservationDate)
        : reservation.reservationDate,
      startTime: updateReservationDto.startTime
        ? new Date(updateReservationDto.startTime)
        : reservation.startTime,
      endTime: updateReservationDto.endTime
        ? new Date(updateReservationDto.endTime)
        : reservation.endTime,
    });

    return this.reservationsRepository.save(reservation);
  }

  async remove(id: number): Promise<void> {
    const reservation = await this.findOne(id);
    reservation.isDeleted = true;
    await this.reservationsRepository.save(reservation);
  }

  /**
   * Get active reservations for a space at the current time
   * A reservation is active if the current time is between startTime and endTime
   */
  async getActiveReservationsForSpace(spaceId: number): Promise<Reservation[]> {
    const now = new Date();
    
    return this.reservationsRepository.find({
      where: {
        space: { id: spaceId },
        isDeleted: false,
        startTime: LessThanOrEqual(now),
        endTime: MoreThanOrEqual(now),
      },
      relations: ['space', 'space.place'],
    });
  }

  /**
   * Check if a space is currently available (no active reservations)
   */
  async isSpaceAvailable(spaceId: number): Promise<boolean> {
    const activeReservations = await this.getActiveReservationsForSpace(spaceId);
    return activeReservations.length === 0;
  }

  /**
   * Get active reservations for multiple spaces
   */
  async getActiveReservationsForSpaces(spaceIds: number[]): Promise<Record<number, Reservation[]>> {
    if (spaceIds.length === 0) {
      return {};
    }

    const now = new Date();
    const reservations = await this.reservationsRepository.find({
      where: {
        space: { id: In(spaceIds) },
        isDeleted: false,
        startTime: LessThanOrEqual(now),
        endTime: MoreThanOrEqual(now),
      },
      relations: ['space', 'space.place'],
    });

    const result: Record<number, Reservation[]> = {};
    spaceIds.forEach((spaceId) => {
      result[spaceId] = reservations.filter((r) => r.space.id === spaceId);
    });

    return result;
  }
}
