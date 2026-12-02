import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Mountain } from '../mountain/mountain.entity';
import { Quota } from './quota.entity';
import { Registration } from '../registration/registration.entity';

export enum BasecampStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  MAINTENANCE = 'maintenance',
  CLOSED = 'closed',
}

export enum BasecampType {
  BASECAMP = 'basecamp',
  POS = 'pos',
  SHELTER = 'shelter',
}

@Entity('basecamps')
@Index(['mountainId', 'isActive'])
@Index(['latitude', 'longitude'])
export class Basecamp extends BaseEntity {
  @Column({ name: 'mountain_id' })
  mountainId: string;

  @ManyToOne(() => Mountain, (mountain) => mountain.basecamps, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mountain_id' })
  mountain: Mountain;

  @Column()
  name: string;

  @Column({ nullable: true })
  type: BasecampType;

  @Column({ nullable: true })
  contactPhone: string;

  @Column({ nullable: true })
  contactEmail: string;

  @Column({ nullable: true })
  address: string;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  longitude: number;

  @Column({ type: 'json', nullable: true })
  facilities: {
    toilet?: boolean;
    water?: boolean;
    electricity?: boolean;
    shelter?: boolean;
    parking?: boolean;
    foodStall?: boolean;
    prayerRoom?: boolean;
    firstAid?: boolean;
    wifi?: boolean;
    shower?: boolean;
    rental?: boolean;
    guide?: boolean;
    [key: string]: boolean | undefined;
  };

  @Column({ name: 'operating_hours', nullable: true })
  operatingHours: string;

  @Column({ name: 'price_adult', type: 'decimal', precision: 12, scale: 2, default: 0 })
  priceAdult: number;

  @Column({ name: 'price_child', type: 'decimal', precision: 12, scale: 2, default: 0 })
  priceChild: number;

  @Column({ name: 'price_foreign', type: 'decimal', precision: 12, scale: 2, default: 0 })
  priceForeign: number;

  @Column({ type: 'text', nullable: true })
  requirements: string;

  @Column({ name: 'quota_per_day', type: 'int', default: 100 })
  quotaPerDay: number;

  @Column({
    type: 'enum',
    enum: BasecampStatus,
    default: BasecampStatus.ACTIVE,
  })
  @Index()
  status: BasecampStatus;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'checkin_qr_code', nullable: true })
  checkinQrCode: string;

  @OneToMany(() => Quota, (quota) => quota.basecamp, { cascade: true })
  quotas: Quota[];

  @OneToMany(() => Registration, (registration) => registration.basecamp)
  registrations: Registration[];
}