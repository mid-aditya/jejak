import { IsOptional, IsString, IsEnum, IsDate, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { RegistrationStatus, PaymentStatus } from '../registration.entity';

export class GetRegistrationsDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsOptional()
  @IsString()
  basecampId?: string;

  @IsOptional()
  @IsEnum(RegistrationStatus)
  status?: RegistrationStatus;

  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  quotaDateFrom?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  quotaDateTo?: Date;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 50;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset?: number = 0;
}

export class RegistrationStatsDto {
  @IsOptional()
  @IsString()
  basecampId?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateFrom?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateTo?: Date;
}