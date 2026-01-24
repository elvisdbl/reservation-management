import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Place } from '../entities/place.entity';
import { Space } from '../entities/space.entity';
import { Reservation } from '../entities/reservation.entity';
import { DeviceDesired } from '../entities/device-desired.entity';
import { DeviceReported } from '../entities/device-reported.entity';
import { TelemetryAggregation } from '../entities/telemetry-aggregation.entity';
import { Alert } from '../entities/alert.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 3306),
        username: configService.get('DB_USER', 'root'),
        password: configService.get('DB_PASSWORD', ''),
        database: configService.get('DB_NAME', 'reservation_db'),
        entities: [
          Place,
          Space,
          Reservation,
          DeviceDesired,
          DeviceReported,
          TelemetryAggregation,
          Alert,
        ],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
