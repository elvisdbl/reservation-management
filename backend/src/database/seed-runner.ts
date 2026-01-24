import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';
import { seedDatabase } from './seed';
import { Place } from '../entities/place.entity';
import { Space } from '../entities/space.entity';
import { Reservation } from '../entities/reservation.entity';
import { DeviceDesired } from '../entities/device-desired.entity';
import { DeviceReported } from '../entities/device-reported.entity';
import { TelemetryAggregation } from '../entities/telemetry-aggregation.entity';
import { Alert } from '../entities/alert.entity';

config({ path: resolve(__dirname, '../../.env') });

async function runSeed() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3307'),
    username: process.env.DB_USER || 'appuser',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'reservation_db',
    entities: [
      Place,
      Space,
      Reservation,
      DeviceDesired,
      DeviceReported,
      TelemetryAggregation,
      Alert,
    ],
    synchronize: true,
    logging: false,
  });

  try {
    await dataSource.initialize();
    console.log('📦 Database connection established');
    await seedDatabase(dataSource);
    await dataSource.destroy();
    console.log('✅ Seeding completed and connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    await dataSource.destroy();
    process.exit(1);
  }
}

runSeed();
