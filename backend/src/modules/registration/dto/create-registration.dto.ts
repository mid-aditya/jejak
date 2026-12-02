import { IsString, IsOptional, IsNumber, IsEnum, IsDate, Min, Max, ValidateNested, IsArray, IsBoolean, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { RegistrationStatus, PaymentStatus } from '../registration.entity';

export class RegistrationMemberDto {
  @IsString()
  fullName: string;

  @IsOptional()
  @IsString()
  nik?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  };

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  medicalInfo?: {
    conditions: string[];
    allergies: string[];
    medications: string[];
    bloodType?: string;
    notes?: string;
  };

  @IsOptional()
  @IsBoolean()
  isLeader?: boolean = false;

  @IsOptional()
  @IsString()
  identityNumber?: string;

  @IsOptional()
  @IsString()
  identityType?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(120)
  age?: number;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  documents?: {
    ktp?: string;
    suratSehat?: string;
    [key: string]: string | undefined;
  };
}

export class CreateRegistrationDto {
  @IsString()
  userId: string;

  @IsString()
  basecampId: string;

  @IsOptional()
  @IsString()
  routeId?: string;

  @IsDate()
  @Type(() => Date)
  quotaDate: Date;

  @IsOptional()
  @IsEnum(RegistrationStatus)
  status?: RegistrationStatus = RegistrationStatus.PENDING;

  @IsNumber()
  totalPrice: number;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus = PaymentStatus.PENDING;

  @IsOptional()
  @IsString()
  paymentId?: string;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  eSimaksiNumber?: string;

  @IsOptional()
  @IsString()
  permitNumber?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  documents?: {
    ktpLeader?: string;
    suratSehatLeader?: string;
    ktpMembers?: string[];
    suratSehatMembers?: string[];
    [key: string]: string | string[] | undefined;
  };

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  insuranceInfo?: {
    provider?: string;
    policyNumber?: string;
    coverage?: number;
    [key: string]: string | number | undefined;
  };

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RegistrationMemberDto)
  members: RegistrationMemberDto[];
}

export class UpdateRegistrationDto {
  @IsOptional()
  @IsEnum(RegistrationStatus)
  status?: RegistrationStatus;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @IsOptional()
  @IsString()
  paymentId?: string;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  eSimaksiNumber?: string;

  @IsOptional()
  @IsString()
  permitNumber?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  documents?: {
    ktpLeader?: string;
    suratSehatLeader?: string;
    ktpMembers?: string[];
    suratSehatMembers?: string[];
    [key: string]: string | string[] | undefined;
  };

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  insuranceInfo?: {
    provider?: string;
    policyNumber?: string;
    coverage?: number;
    [key: string]: string | number | undefined;
  };

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  cancelledReason?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  cancelledAt?: Date;
}