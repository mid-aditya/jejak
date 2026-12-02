import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Registration } from './registration.entity';

@Entity('registration_members')
@Index(['registrationId', 'isLeader'])
export class RegistrationMember extends BaseEntity {
  @Column({ name: 'registration_id' })
  registrationId: string;

  @ManyToOne(() => Registration, (registration) => registration.members, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'registration_id' })
  registration: Registration;

  @Column({ name: 'full_name' })
  fullName: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  nik: string | null;

  @Column({ nullable: true })
  phone: string;

  @Column({ name: 'emergency_contact', type: 'json', nullable: true })
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  } | null;

  @Column({ name: 'medical_info', type: 'json', nullable: true })
  medicalInfo: {
    conditions: string[];
    allergies: string[];
    medications: string[];
    bloodType?: string;
    notes?: string;
  } | null;

  @Column({ name: 'is_leader', type: 'boolean', default: false })
  isLeader: boolean;

  @Column({ name: 'identity_number', nullable: true })
  identityNumber: string;

  @Column({ name: 'identity_type', nullable: true })
  identityType: string;

  @Column({ type: 'int', nullable: true })
  age: number;

  @Column({ nullable: true })
  gender: string;

  @Column({ type: 'json', nullable: true })
  documents: {
    ktp?: string;
    suratSehat?: string;
    [key: string]: string | undefined;
  };
}