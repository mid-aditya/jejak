import { IsOptional, IsString, IsDate, IsInt, Min, Max, IsBoolean, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateQuotaDto {
  @IsString()
  basecampId: string;

  @IsDate()
  @Type(() => Date)
  date: Date;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  totalQuota?: number = 100;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  usedQuota?: number = 0;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  reservedQuota?: number = 0;

  @IsOptional()
  @IsBoolean()
  isSpecialDay?: boolean = false;

  @IsOptional()
  @IsString()
  specialDayNote?: string;
}

export class UpdateQuotaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  totalQuota?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  usedQuota?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  reservedQuota?: number;

  @IsOptional()
  @IsBoolean()
  isSpecialDay?: boolean;

  @IsOptional()
  @IsString()
  specialDayNote?: string;
}

export class BulkQuotaDto {
  @IsString()
  basecampId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateQuotaDto)
  quotas: CreateQuotaDto[];
}