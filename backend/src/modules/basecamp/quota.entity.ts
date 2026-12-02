import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Basecamp } from './basecamp.entity';

@Entity('quotas')
@Unique(['basecampId', 'date'])
export class Quota extends BaseEntity {
  @Column({ name: 'basecamp_id' })
  basecampId: string;

  @ManyToOne(() => Basecamp, (basecamp) => basecamp.quotas, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'basecamp_id' })
  basecamp: Basecamp;

  @Column({ type: 'date' })
  @Index()
  date: Date;

  @Column({ name: 'total_quota', type: 'int', default: 100 })
  totalQuota: number;

  @Column({ name: 'used_quota', type: 'int', default: 0 })
  usedQuota: number;

  @Column({ name: 'reserved_quota', type: 'int', default: 0 })
  reservedQuota: number;

  @Column({ name: 'is_special_day', type: 'boolean', default: false })
  isSpecialDay: boolean;

  @Column({ name: 'special_day_note', nullable: true })
  specialDayNote: string;
}