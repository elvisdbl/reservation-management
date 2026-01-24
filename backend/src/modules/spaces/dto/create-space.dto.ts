import {
  IsString,
  IsInt,
  IsOptional,
  IsNumber,
  Min,
  IsTimeZone,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSpaceDto {
  @ApiProperty({ description: 'Place ID this space belongs to' })
  @IsInt()
  @IsNumber()
  placeId: number;

  @ApiProperty({ description: 'Space name' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Reference location within the place' })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiProperty({ description: 'Maximum capacity' })
  @IsInt()
  @IsNumber()
  @Min(1)
  capacity: number;

  @ApiPropertyOptional({ description: 'Space description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Working hours start (HH:mm)' })
  @IsOptional()
  @IsString()
  workingHoursStart?: string;

  @ApiPropertyOptional({ description: 'Working hours end (HH:mm)' })
  @IsOptional()
  @IsString()
  workingHoursEnd?: string;
}
