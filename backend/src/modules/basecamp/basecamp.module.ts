import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BasecampController } from './basecamp.controller';
import { BasecampService } from './basecamp.service';
import { Basecamp } from './basecamp.entity';
import { Quota } from './quota.entity';
import { Mountain } from '../mountain/mountain.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Basecamp, Quota, Mountain])],
  controllers: [BasecampController],
  providers: [BasecampService],
  exports: [BasecampService],
})
export class BasecampModule {}