import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Registration } from '../registration/registration.entity';
import { Basecamp } from '../basecamp/basecamp.entity';

export enum CheckinStatus {
  CHECKED_IN = 'checked_in',
  CHECKED_OUT = 'checked_out',
  OVERDUE = 'overdue',
  EMERGENCY = 'emergency',
}

@Entity('checkins')
@Index(['registrationId', 'status'])
@Index(['basecampId', 'checkinTime'])
@Index(['status', 'checkinTime'])
export class Checkin extends BaseEntity {
  @Column({ name: 'registration_id' })
  registrationId: string;

  @ManyToOne(() => Registration, (registration) => registration.checkins, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'registration_id' })
  registration: Registration;

  @Column({ name: 'basecamp_id' })
  basecampId: string;

  @ManyToOne(() => Basecamp, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'basecamp_id' })
  basecamp: Basecamp;

  @Column({ name: 'checkin_time', type: 'datetime', nullable: true })
  checkinTime: Date;

  @Column({ name: 'checkout_time', type: 'datetime', nullable: true })
  checkoutTime: Date;

  @Column({
    type: 'enum',
    enum: CheckinStatus,
    default: CheckinStatus.CHECKED_IN,
  })
  @Index()
  status: CheckinStatus;

  @Column({ type: 'json', nullable: true })
  checkinLocation: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };

  @Column({ name: 'checkout_location', type: 'json', nullable: true })
  checkoutLocation: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'verified_by', nullable: true })
  verifiedBy: string;

  @Column({ name: 'verification_method', nullable: true })
  verificationMethod: string;

  @Column({ name: 'estimated_descent', type: 'datetime', nullable: true })
  estimatedDescent: Date;

  @Column({ name: 'emergency_triggered', type: 'boolean', default: false })
  emergencyTriggered: boolean;

  @Column({ name: 'emergency_triggered_at', type: 'datetime', nullable: true })
  emergencyTriggeredAt: Date;
}