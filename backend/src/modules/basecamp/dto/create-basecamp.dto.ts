import { IsString, IsOptional, IsNumber, IsEnum, Min, Max, ValidateNested, IsArray, IsUrl, IsBoolean, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BasecampStatus, BasecampType } from '../basecamp.entity';

export class CreateBasecampDto {
  @IsString()
  mountainId: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsEnum(BasecampType)
  type?: BasecampType;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsString()
  @IsUrl({}, { message: 'contactEmail must be a valid email' })
  contactEmail?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  facilities?: {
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

  @IsOptional()
  @IsString()
  operatingHours?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceAdult?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceChild?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceForeign?: number = 0;

  @IsOptional()
  @IsString()
  requirements?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  quotaPerDay?: number = 100;

  @IsOptional()
  @IsEnum(BasecampStatus)
  status?: BasecampStatus = BasecampStatus.ACTIVE;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  checkinQrCode?: string;
}

export class UpdateBasecampDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(BasecampType)
  type?: BasecampType;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsString()
  @IsUrl({}, { message: 'contactEmail must be a valid email' })
  contactEmail?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => Object)
  facilities?: {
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

  @IsOptional()
  @IsString()
  operatingHours?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceAdult?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceChild?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  priceForeign?: number;

  @IsOptional()
  @IsString()
  requirements?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  quotaPerDay?: number;

  @IsOptional()
  @IsEnum(BasecampStatus)
  status?: BasecampStatus;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  checkinQrCode?: string;
}