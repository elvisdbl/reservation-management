import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, MqttClient } from 'mqtt';
import { IotService } from '../iot.service';

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MqttService.name);
  private client: MqttClient | null = null;
  private readonly mqttUrl: string;
  private readonly mqttOptions: any;

  constructor(
    private configService: ConfigService,
    private iotService: IotService,
  ) {
    this.mqttUrl = this.configService.get<string>(
      'MQTT_URL',
      'mqtt://localhost:1883',
    );
    this.mqttOptions = {
      clientId: `backend-${Date.now()}`,
      clean: true,
      reconnectPeriod: 1000,
    };
  }

  async onModuleInit() {
    try {
      this.client = connect(this.mqttUrl, this.mqttOptions);

      this.client.on('connect', () => {
        this.logger.log('Connected to MQTT broker');
        this.subscribeToTopics();
      });

      this.client.on('error', (error) => {
        this.logger.error('MQTT connection error:', error);
      });

      this.client.on('message', async (topic, message) => {
        await this.handleMessage(topic, message);
      });

      this.client.on('reconnect', () => {
        this.logger.warn('Reconnecting to MQTT broker...');
      });

      this.client.on('close', () => {
        this.logger.log('MQTT connection closed');
      });
    } catch (error) {
      this.logger.warn('Failed to initialize MQTT client:', error.message);
    }
  }

  async onModuleDestroy() {
    const client = this.client;
    if (client) {
      return new Promise<void>((resolve) => {
        try {
          if (client.connected) {
            client.end(false, () => {
              this.logger.log('Disconnected from MQTT broker');
              this.client = null;
              resolve();
            });
          } else {
            client.removeAllListeners();
            this.client = null;
            resolve();
          }
        } catch (error) {
          this.logger.warn('Error closing MQTT connection:', error.message);
          this.client = null;
          resolve();
        }
      });
    }
  }

  private subscribeToTopics() {
    if (!this.client) {
      this.logger.warn('MQTT client not initialized, cannot subscribe to topics');
      return;
    }

    // Subscribe to all telemetry topics
    this.client.subscribe('sites/+/offices/+/telemetry', (err) => {
      if (err) {
        this.logger.error('Error subscribing to telemetry topics:', err);
      } else {
        this.logger.log('Subscribed to telemetry topics');
      }
    });

    // Subscribe to all desired topics
    this.client.subscribe('sites/+/offices/+/desired', (err) => {
      if (err) {
        this.logger.error('Error subscribing to desired topics:', err);
      } else {
        this.logger.log('Subscribed to desired topics');
      }
    });

    // Subscribe to all reported topics
    this.client.subscribe('sites/+/offices/+/reported', (err) => {
      if (err) {
        this.logger.error('Error subscribing to reported topics:', err);
      } else {
        this.logger.log('Subscribed to reported topics');
      }
    });
  }

  private async handleMessage(topic: string, message: Buffer) {
    try {
      const payload = JSON.parse(message.toString());
      const topicParts = topic.split('/');

      if (topicParts.length < 4) {
        this.logger.warn(`Invalid topic format: ${topic}`);
        return;
      }

      const siteId = topicParts[1];
      const officeId = topicParts[3];
      const messageType = topicParts[4];

      this.logger.debug(
        `Received ${messageType} message for site ${siteId}, office ${officeId}`,
      );

      switch (messageType) {
        case 'telemetry':
          await this.iotService.handleTelemetry(
            parseInt(officeId),
            parseInt(siteId),
            payload,
          );
          break;
        case 'desired':
          await this.iotService.handleDesired(
            parseInt(officeId),
            parseInt(siteId),
            payload,
          );
          break;
        case 'reported':
          await this.iotService.handleReported(
            parseInt(officeId),
            parseInt(siteId),
            payload,
          );
          break;
        default:
          this.logger.warn(`Unknown message type: ${messageType}`);
      }
    } catch (error) {
      this.logger.error(`Error handling MQTT message: ${error.message}`, error.stack);
    }
  }

  publishDesired(spaceId: number, placeId: number, payload: any): void {
    if (!this.client || !this.client.connected) {
      this.logger.warn('MQTT client not connected, skipping publish');
      return;
    }
    const topic = `sites/${placeId}/offices/${spaceId}/desired`;
    const message = JSON.stringify(payload);
    this.client.publish(topic, message, { retain: true }, (err) => {
      if (err) {
        this.logger.error(`Error publishing to ${topic}:`, err);
      } else {
        this.logger.log(`Published desired state to ${topic}`);
      }
    });
  }
}
