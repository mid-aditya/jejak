import { Controller, Get, Post, Put, Delete, Param, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { BasecampService } from './basecamp.service';
import { GetBasecampsDto, NearbyBasecampsDto } from './dto/get-basecamps.dto';
import { CreateBasecampDto, UpdateBasecampDto } from './dto/create-basecamp.dto';
import { CreateQuotaDto, UpdateQuotaDto } from './dto/quota.dto';

@Controller('basecamps')
export class BasecampController {
  constructor(private readonly basecampService: BasecampService) {}

  @Get()
  async findAll(@Query() filters: GetBasecampsDto) {
    return this.basecampService.findAll(filters);
  }

  @Get('nearby')
  async getNearby(@Query() dto: NearbyBasecampsDto) {
    return this.basecampService.getNearby(dto);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.basecampService.findById(id);
  }

  @Get('mountain/:mountainId')
  async findByMountainId(@Param('mountainId') mountainId: string) {
    return this.basecampService.findByMountainId(mountainId);
  }

  @Post()
  async create(@Body() dto: CreateBasecampDto) {
    return this.basecampService.create(dto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateBasecampDto) {
    return this.basecampService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string) {
    return this.basecampService.delete(id);
  }

  // Quota endpoints
  @Get(':id/quotas')
  async getQuotas(
    @Param('id') id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.basecampService.getQuotas(id, start, end);
  }

  @Get(':id/quotas/:date')
  async getQuotaByDate(@Param('id') id: string, @Param('date') date: string) {
    return this.basecampService.getQuotaByDate(id, new Date(date));
  }

  @Get(':id/quotas/:date/available')
  async getAvailableQuota(@Param('id') id: string, @Param('date') date: string) {
    const available = await this.basecampService.getAvailableQuota(id, new Date(date));
    return { available };
  }

  @Post('quotas')
  async createQuota(@Body() dto: CreateQuotaDto) {
    return this.basecampService.createQuota(dto);
  }

  @Post('quotas/bulk')
  async createBulkQuotas(@Body() quotas: CreateQuotaDto[]) {
    return this.basecampService.createBulkQuotas(quotas);
  }

  @Put('quotas/:id')
  async updateQuota(@Param('id') id: string, @Body() dto: UpdateQuotaDto) {
    return this.basecampService.updateQuota(id, dto);
  }

  @Delete('quotas/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteQuota(@Param('id') id: string) {
    return this.basecampService.deleteQuota(id);
  }
}