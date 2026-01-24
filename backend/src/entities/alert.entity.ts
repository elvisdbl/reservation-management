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

export enum AlertKind {
  CO2 = 'CO2',
  OCCUPANCY_MAX = 'OCCUPANCY_MAX',
  OCCUPANCY_UNEXPECTED = 'OCCUPANCY_UNEXPECTED',
}

@Entity('alerts')
@Index(['spaceId', 'kind', 'resolvedAt'])
export class Alert {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  spaceId: number;

  @Column({ type: 'enum', enum: AlertKind })
  kind: AlertKind;

  @Column({ type: 'datetime' })
  startedAt: Date;

  @Column({ type: 'datetime', nullable: true })
  resolvedAt: Date;

  @Column({ type: 'json', nullable: true })
  metaJson: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Space, (space) => space.alerts)
  @JoinColumn({ name: 'spaceId' })
  space: Space;
}
