import { Controller, Get, Post, Put, Delete, Param, Query, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CheckinService } from './checkin.service';
import { GetCheckinsDto, CheckinDto, CheckoutDto, EmergencyDto, VerifyCheckinDto } from './dto/checkin.dto';

@Controller('checkins')
export class CheckinController {
  constructor(private readonly checkinService: CheckinService) {}

  @Get()
  async findAll(@Query() filters: GetCheckinsDto) {
    return this.checkinService.findAll(filters);
  }

  @Get('stats')
  async getStats(@Query('basecampId') basecampId?: string) {
    return this.checkinService.getStats(basecampId);
  }

  @Get('overdue')
  async getOverdue() {
    return this.checkinService.getOverdueCheckins();
  }

  @Post('mark-overdue')
  async markOverdue() {
    const count = await this.checkinService.markOverdue();
    return { marked: count };
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.checkinService.findById(id);
  }

  @Get('registration/:registrationId')
  async findByRegistrationId(@Param('registrationId') registrationId: string) {
    return this.checkinService.findByRegistrationId(registrationId);
  }

  @Post('checkin')
  async checkin(@Body() dto: CheckinDto) {
    return this.checkinService.checkin(dto);
  }

  @Put(':id/checkout')
  async checkout(@Param('id') id: string, @Body() dto: CheckoutDto) {
    return this.checkinService.checkout(id, dto);
  }

  @Put(':id/emergency')
  async triggerEmergency(@Param('id') id: string, @Body() dto: EmergencyDto) {
    return this.checkinService.triggerEmergency(id, dto);
  }

  @Put(':id/resolve-emergency')
  async resolveEmergency(@Param('id') id: string, @Body('resolvedBy') resolvedBy: string) {
    return this.checkinService.resolveEmergency(id, resolvedBy);
  }

  @Post('verify')
  async verifyCheckin(@Body() dto: VerifyCheckinDto, @Body('verifiedBy') verifiedBy: string) {
    return this.checkinService.verifyCheckin(dto, verifiedBy);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string) {
    return this.checkinService.delete(id);
  }
}