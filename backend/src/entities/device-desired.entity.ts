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

@Entity('device_desired')
@Index(['spaceId'], { unique: true })
export class DeviceDesired {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  spaceId: number;

  @Column({ type: 'int', nullable: true })
  samplingIntervalSec: number;

  @Column({ type: 'int', nullable: true })
  co2AlertThreshold: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Space, (space) => space.deviceDesired)
  @JoinColumn({ name: 'spaceId' })
  space: Space;
}
