import { IsOptional, IsString, IsInt, Min, Max, IsEnum, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { BasecampStatus, BasecampType } from '../basecamp.entity';

export class GetBasecampsDto {
  @IsOptional()
  @IsString()
  mountainId?: string;

  @IsOptional()
  @IsEnum(BasecampStatus)
  status?: BasecampStatus;

  @IsOptional()
  @IsEnum(BasecampType)
  type?: BasecampType;

  @IsOptional()
  @IsString()
  search?: string;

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

export class NearbyBasecampsDto {
  @IsNumber()
  lat: number;

  @IsNumber()
  lng: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(200)
  radiusKm?: number = 50;
}