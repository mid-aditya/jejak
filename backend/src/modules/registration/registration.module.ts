import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistrationController } from './registration.controller';
import { RegistrationService } from './registration.service';
import { Registration } from './registration.entity';
import { RegistrationMember } from './registration-member.entity';
import { Basecamp } from '../basecamp/basecamp.entity';
import { Route } from '../mountain/route.entity';
import { User } from '../user/user.entity';
import { BasecampModule } from '../basecamp/basecamp.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Registration, RegistrationMember, Basecamp, Route, User]),
    BasecampModule,
  ],
  controllers: [RegistrationController],
  providers: [RegistrationService],
  exports: [RegistrationService],
})
export class RegistrationModule {}