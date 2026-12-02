import { Controller, Get, Post, Put, Delete, Param, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { RegistrationService } from './registration.service';
import { GetRegistrationsDto } from './dto/get-registrations.dto';
import { CreateRegistrationDto, UpdateRegistrationDto } from './dto/create-registration.dto';

@Controller('registrations')
export class RegistrationController {
  constructor(private readonly registrationService: RegistrationService) {}

  @Get()
  async findAll(@Query() filters: GetRegistrationsDto) {
    return this.registrationService.findAll(filters);
  }

  @Get('stats')
  async getStats(@Query() filters: GetRegistrationsDto) {
    return this.registrationService.getStats(filters);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.registrationService.findById(id);
  }

  @Get('qr/:qrCode')
  async findByQrCode(@Param('qrCode') qrCode: string) {
    return this.registrationService.findByQrCode(qrCode);
  }

  @Get('user/:userId')
  async findByUserId(@Param('userId') userId: string) {
    return this.registrationService.findByUserId(userId);
  }

  @Post()
  async create(@Body() dto: CreateRegistrationDto) {
    return this.registrationService.create(dto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateRegistrationDto) {
    return this.registrationService.update(id, dto);
  }

  @Put(':id/cancel')
  async cancel(@Param('id') id: string, @Body('reason') reason: string) {
    return this.registrationService.cancel(id, reason);
  }

  @Put(':id/confirm-payment')
  async confirmPayment(
    @Param('id') id: string,
    @Body('paymentId') paymentId: string,
    @Body('paymentMethod') paymentMethod: string,
  ) {
    return this.registrationService.confirmPayment(id, paymentId, paymentMethod);
  }

  @Put(':id/generate-e-simaksi')
  async generateESimaksi(@Param('id') id: string) {
    return this.registrationService.generateESimaksi(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string) {
    return this.registrationService.delete(id);
  }
}