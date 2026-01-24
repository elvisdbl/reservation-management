import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Space } from './space.entity';

@Entity('telemetry_aggregations')
@Index(['spaceId', 'aggregatedAt'])
export class TelemetryAggregation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  spaceId: number;

  @Column({ type: 'datetime' })
  aggregatedAt: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  avgTempC: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  avgHumidityPct: number;

  @Column({ type: 'decimal', precision: 6, scale: 2, nullable: true })
  avgCo2Ppm: number;

  @Column({ type: 'int', nullable: true })
  maxCo2Ppm: number;

  @Column({ type: 'int', nullable: true })
  avgOccupancy: number;

  @Column({ type: 'int', nullable: true })
  maxOccupancy: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, nullable: true })
  avgPowerW: number;

  @Column({ type: 'int', nullable: true })
  sampleCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Space, (space) => space.telemetryAggregations)
  @JoinColumn({ name: 'spaceId' })
  space: Space;
}
