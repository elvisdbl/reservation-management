import { Controller, Get, Param, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { IotService } from './iot.service';
import { MqttService } from './mqtt/mqtt.service';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { UpdateDesiredDto } from './dto/update-desired.dto';

@ApiTags('iot')
@Controller('iot')
@UseGuards(ApiKeyGuard)
export class IotController {
  constructor(
    private readonly iotService: IotService,
    private readonly mqttService: MqttService,
  ) {}

  @Get('spaces/:spaceId/telemetry')
  @ApiOperation({ summary: 'Get latest telemetry aggregation for a space' })
  async getTelemetry(@Param('spaceId') spaceId: string) {
    return this.iotService.getLatestTelemetry(+spaceId);
  }

  @Get('spaces/:spaceId/digital-twin')
  @ApiOperation({ summary: 'Get digital twin state (desired and reported)' })
  async getDigitalTwin(@Param('spaceId') spaceId: string) {
    return this.iotService.getDigitalTwin(+spaceId);
  }

  @Get('spaces/:spaceId/alerts')
  @ApiOperation({ summary: 'Get alerts for a space' })
  async getAlerts(@Param('spaceId') spaceId: string) {
    return this.iotService.getAlerts(+spaceId);
  }

  @Post('spaces/:spaceId/desired')
  @ApiOperation({ summary: 'Update desired state for a space' })
  async updateDesired(
    @Param('spaceId') spaceId: string,
    @Body() updateDto: UpdateDesiredDto,
  ) {
    const space = await this.iotService.getSpace(+spaceId);
    const payload = {
      samplingIntervalSec: updateDto.samplingIntervalSec,
      co2_alert_threshold: updateDto.co2AlertThreshold,
    };
    this.mqttService.publishDesired(+spaceId, space.placeId, payload);
    
    // Retornar los datos actualizados después de publicar
    const digitalTwin = await this.iotService.getDigitalTwin(+spaceId);
    return digitalTwin.desired || {
      spaceId: +spaceId,
      samplingIntervalSec: updateDto.samplingIntervalSec,
      co2AlertThreshold: updateDto.co2AlertThreshold,
    };
  }
}
