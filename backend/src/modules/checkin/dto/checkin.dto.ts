import { IsOptional, IsString, IsEnum, IsDate, IsInt, Min, Max, IsNumber, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CheckinStatus } from '../checkin.entity';

export class GetCheckinsDto {
  @IsOptional()
  @IsString()
  registrationId?: string;

  @IsOptional()
  @IsString()
  basecampId?: string;

  @IsOptional()
  @IsEnum(CheckinStatus)
  status?: CheckinStatus;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  checkinTimeFrom?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  checkinTimeTo?: Date;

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

export class CheckinLocationDto {
  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  accuracy?: number;
}

export class CheckinDto {
  @IsString()
  registrationId: string;

  @IsString()
  basecampId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CheckinLocationDto)
  checkinLocation?: CheckinLocationDto;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  verificationMethod?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  estimatedDescent?: Date;
}

export class CheckoutDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => CheckinLocationDto)
  checkoutLocation?: CheckinLocationDto;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class EmergencyDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => CheckinLocationDto)
  location?: CheckinLocationDto;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class VerifyCheckinDto {
  @IsString()
  registrationId: string;

  @IsString()
  basecampId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CheckinLocationDto)
  location?: CheckinLocationDto;

  @IsOptional()
  @IsString()
  method?: string;
}