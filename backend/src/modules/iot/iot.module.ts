import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IotService } from './iot.service';
import { IotController } from './iot.controller';
import { MqttService } from './mqtt/mqtt.service';
import { Space } from '../../entities/space.entity';
import { DeviceDesired } from '../../entities/device-desired.entity';
import { DeviceReported } from '../../entities/device-reported.entity';
import { TelemetryAggregation } from '../../entities/telemetry-aggregation.entity';
import { Alert } from '../../entities/alert.entity';
import { Reservation } from '../../entities/reservation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Space,
      DeviceDesired,
      DeviceReported,
      TelemetryAggregation,
      Alert,
      Reservation,
    ]),
  ],
  controllers: [IotController],
  providers: [IotService, MqttService],
  exports: [IotService, MqttService],
})
export class IotModule {}
