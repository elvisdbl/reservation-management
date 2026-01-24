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

@Entity('device_reported')
@Index(['spaceId'], { unique: true })
export class DeviceReported {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  spaceId: number;

  @Column({ type: 'datetime' })
  timestamp: Date;

  @Column({ type: 'int', nullable: true })
  samplingIntervalSec: number;

  @Column({ type: 'int', nullable: true })
  co2AlertThreshold: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  firmwareVersion: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Space, (space) => space.deviceReported)
  @JoinColumn({ name: 'spaceId' })
  space: Space;
}
