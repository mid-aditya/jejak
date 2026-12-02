import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { User } from '../user/user.entity';
import { Basecamp } from '../basecamp/basecamp.entity';
import { Route } from '../mountain/route.entity';
import { RegistrationMember } from './registration-member.entity';
import { Checkin } from '../checkin/checkin.entity';

export enum RegistrationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  WAIVED = 'waived',
}

@Entity('registrations')
@Index(['userId', 'status'])
@Index(['basecampId', 'quotaDate', 'status'])
@Index(['qrCode'], { unique: true, where: '"qrCode" IS NOT NULL' })
export class Registration extends BaseEntity {
  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'basecamp_id' })
  basecampId: string;

  @ManyToOne(() => Basecamp, (basecamp) => basecamp.registrations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'basecamp_id' })
  basecamp: Basecamp;

  @Column({ name: 'route_id', nullable: true })
  routeId: string;

  @ManyToOne(() => Route, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'route_id' })
  route: Route;

  @Column({ name: 'quota_date', type: 'date' })
  @Index()
  quotaDate: Date;

  @Column({
    type: 'enum',
    enum: RegistrationStatus,
    default: RegistrationStatus.PENDING,
  })
  @Index()
  status: RegistrationStatus;

  @Column({ name: 'total_price', type: 'decimal', precision: 12, scale: 2 })
  totalPrice: number;

  @Column({
    name: 'payment_status',
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  @Index()
  paymentStatus: PaymentStatus;

  @Column({ name: 'payment_id', nullable: true })
  paymentId: string;

  @Column({ name: 'payment_method', nullable: true })
  paymentMethod: string;

  @Column({ name: 'qr_code', unique: true, nullable: true })
  qrCode: string;

  @Column({ name: 'e_simaksi_number', nullable: true })
  eSimaksiNumber: string;

  @Column({ name: 'permit_number', nullable: true })
  permitNumber: string;

  @Column({ type: 'json', nullable: true })
  documents: {
    ktpLeader?: string;
    suratSehatLeader?: string;
    ktpMembers?: string[];
    suratSehatMembers?: string[];
    [key: string]: string | string[] | undefined;
  };

  @Column({ type: 'json', nullable: true })
  insuranceInfo: {
    provider?: string;
    policyNumber?: string;
    coverage?: number;
    [key: string]: string | number | undefined;
  };

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'cancelled_at', type: 'datetime', nullable: true })
  cancelledAt: Date;

  @Column({ name: 'cancelled_reason', nullable: true })
  cancelledReason: string;

  @OneToMany(() => RegistrationMember, (member) => member.registration, {
    cascade: true,
  })
  members: RegistrationMember[];

  @OneToMany(() => Checkin, (checkin) => checkin.registration)
  checkins: Checkin[];
}