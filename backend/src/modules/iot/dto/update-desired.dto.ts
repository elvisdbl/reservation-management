import { IsInt, IsOptional, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateDesiredDto {
  @ApiPropertyOptional({ description: 'Sampling interval in seconds', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  samplingIntervalSec?: number;

  @ApiPropertyOptional({ description: 'CO2 alert threshold in ppm', minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  co2AlertThreshold?: number;
}
