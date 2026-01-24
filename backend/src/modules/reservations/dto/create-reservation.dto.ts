import {
  IsInt,
  IsEmail,
  IsDateString,
  IsOptional,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReservationDto {
  @ApiProperty({ description: 'Space ID' })
  @IsInt()
  @IsNumber()
  spaceId: number;

  @ApiPropertyOptional({ description: 'Place ID (denormalized)' })
  @IsOptional()
  @IsInt()
  @IsNumber()
  placeId?: number;

  @ApiProperty({ description: 'Client email' })
  @IsEmail()
  clientEmail: string;

  @ApiProperty({ description: 'Reservation date (YYYY-MM-DD)' })
  @IsDateString()
  reservationDate: string;

  @ApiProperty({ description: 'Start time (ISO datetime)' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ description: 'End time (ISO datetime)' })
  @IsDateString()
  endTime: string;
}
