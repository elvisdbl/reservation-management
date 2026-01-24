import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Place } from './place.entity';
import { Reservation } from './reservation.entity';
import { DeviceDesired } from './device-desired.entity';
import { DeviceReported } from './device-reported.entity';
import { TelemetryAggregation } from './telemetry-aggregation.entity';
import { Alert } from './alert.entity';

@Entity('spaces')
export class Space {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  placeId: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  reference: string;

  @Column({ type: 'int' })
  capacity: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'time', nullable: true })
  workingHoursStart: string;

  @Column({ type: 'time', nullable: true })
  workingHoursEnd: string;

  @Column({ type: 'boolean', default: false })
  isDeleted: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Place, (place) => place.spaces)
  @JoinColumn({ name: 'placeId' })
  place: Place;

  @OneToMany(() => Reservation, (reservation) => reservation.space)
  reservations: Reservation[];

  @OneToMany(() => DeviceDesired, (deviceDesired) => deviceDesired.space)
  deviceDesired: DeviceDesired[];

  @OneToMany(() => DeviceReported, (deviceReported) => deviceReported.space)
  deviceReported: DeviceReported[];

  @OneToMany(() => TelemetryAggregation, (telemetry) => telemetry.space)
  telemetryAggregations: TelemetryAggregation[];

  @OneToMany(() => Alert, (alert) => alert.space)
  alerts: Alert[];
}
