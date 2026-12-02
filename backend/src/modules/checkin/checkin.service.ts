import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Checkin, CheckinStatus } from './checkin.entity';
import { Registration, RegistrationStatus } from '../registration/registration.entity';
import { Basecamp } from '../basecamp/basecamp.entity';
import { GetCheckinsDto, CheckinDto, CheckoutDto, EmergencyDto, VerifyCheckinDto } from './dto/checkin.dto';

@Injectable()
export class CheckinService {
  constructor(
    @InjectRepository(Checkin)
    private readonly checkinRepo: Repository<Checkin>,
    @InjectRepository(Registration)
    private readonly registrationRepo: Repository<Registration>,
    @InjectRepository(Basecamp)
    private readonly basecampRepo: Repository<Basecamp>,
  ) {}

  async findAll(filters: GetCheckinsDto): Promise<{ data: Checkin[]; total: number }> {
    const qb = this.checkinRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.registration', 'r')
      .leftJoinAndSelect('c.basecamp', 'b')
      .where('c.isActive = :active', { active: true });

    if (filters.registrationId) {
      qb.andWhere('c.registrationId = :registrationId', { registrationId: filters.registrationId });
    }
    if (filters.basecampId) {
      qb.andWhere('c.basecampId = :basecampId', { basecampId: filters.basecampId });
    }
    if (filters.status) {
      qb.andWhere('c.status = :status', { status: filters.status });
    }
    if (filters.checkinTimeFrom && filters.checkinTimeTo) {
      qb.andWhere('c.checkinTime BETWEEN :from AND :to', {
        from: filters.checkinTimeFrom,
        to: filters.checkinTimeTo,
      });
    } else if (filters.checkinTimeFrom) {
      qb.andWhere('c.checkinTime >= :from', { from: filters.checkinTimeFrom });
    } else if (filters.checkinTimeTo) {
      qb.andWhere('c.checkinTime <= :to', { to: filters.checkinTimeTo });
    }

    const total = await qb.getCount();
    const data = await qb
      .orderBy('c.checkinTime', 'DESC')
      .skip(filters.offset || 0)
      .take(filters.limit || 50)
      .getMany();

    return { data, total };
  }

  async findById(id: string): Promise<Checkin> {
    const checkin = await this.checkinRepo.findOne({
      where: { id, isActive: true },
      relations: ['registration', 'basecamp'],
    });
    if (!checkin) throw new NotFoundException(`Checkin #${id} not found`);
    return checkin;
  }

  async findByRegistrationId(registrationId: string): Promise<Checkin[]> {
    return this.checkinRepo.find({
      where: { registrationId, isActive: true },
      relations: ['basecamp'],
      order: { checkinTime: 'DESC' },
    });
  }

  async findActiveByRegistrationId(registrationId: string): Promise<Checkin | null> {
    return this.checkinRepo.findOne({
      where: { registrationId, isActive: true, status: CheckinStatus.CHECKED_IN },
      relations: ['basecamp'],
      order: { checkinTime: 'DESC' },
    });
  }

  async checkin(dto: CheckinDto, verifiedBy?: string): Promise<Checkin> {
    // Verify registration exists and is confirmed
    const registration = await this.registrationRepo.findOne({
      where: { id: dto.registrationId, isActive: true },
      relations: ['basecamp'],
    });
    if (!registration) throw new NotFoundException(`Registration #${dto.registrationId} not found`);

    if (registration.status !== RegistrationStatus.CONFIRMED) {
      throw new BadRequestException('Registration must be confirmed before check-in');
    }

    // Verify basecamp matches registration
    if (registration.basecampId !== dto.basecampId) {
      throw new BadRequestException('Basecamp does not match registration');
    }

    // Check if already checked in
    const existingCheckin = await this.findActiveByRegistrationId(dto.registrationId);
    if (existingCheckin) {
      throw new ConflictException('Already checked in. Please check out first.');
    }

    // Verify basecamp exists
    const basecamp = await this.basecampRepo.findOne({
      where: { id: dto.basecampId, isActive: true },
    });
    if (!basecamp) throw new NotFoundException(`Basecamp #${dto.basecampId} not found`);

    const checkin = this.checkinRepo.create({
      ...dto,
      registration,
      basecamp,
      checkinTime: new Date(),
      status: CheckinStatus.CHECKED_IN,
      verifiedBy,
      verificationMethod: dto.verificationMethod || 'manual',
    });

    return this.checkinRepo.save(checkin);
  }

  async checkout(id: string, dto: CheckoutDto): Promise<Checkin> {
    const checkin = await this.findById(id);

    if (checkin.status === CheckinStatus.CHECKED_OUT) {
      throw new BadRequestException('Already checked out');
    }

    if (checkin.status === CheckinStatus.EMERGENCY) {
      throw new BadRequestException('Cannot checkout during emergency. Resolve emergency first.');
    }

    checkin.checkoutTime = new Date();
    if (dto.checkoutLocation) {
      checkin.checkoutLocation = dto.checkoutLocation;
    }
    checkin.status = CheckinStatus.CHECKED_OUT;
    if (dto.notes) {
      checkin.notes = checkin.notes ? `${checkin.notes}\n${dto.notes}` : dto.notes;
    }

    return this.checkinRepo.save(checkin);
  }

  async triggerEmergency(id: string, dto: EmergencyDto): Promise<Checkin> {
    const checkin = await this.findById(id);

    if (checkin.status === CheckinStatus.CHECKED_OUT) {
      throw new BadRequestException('Cannot trigger emergency after checkout');
    }

    checkin.status = CheckinStatus.EMERGENCY;
    checkin.emergencyTriggered = true;
    checkin.emergencyTriggeredAt = new Date();
    if (dto.location) {
      checkin.checkinLocation = dto.location;
    }
    if (dto.notes) {
      checkin.notes = checkin.notes ? `${checkin.notes}\nEMERGENCY: ${dto.notes}` : `EMERGENCY: ${dto.notes}`;
    }

    return this.checkinRepo.save(checkin);
  }

  async resolveEmergency(id: string, resolvedBy: string): Promise<Checkin> {
    const checkin = await this.findById(id);

    if (checkin.status !== CheckinStatus.EMERGENCY) {
      throw new BadRequestException('No active emergency to resolve');
    }

    checkin.status = CheckinStatus.CHECKED_IN;
    checkin.emergencyTriggered = false;
    checkin.verifiedBy = resolvedBy;
    checkin.verificationMethod = 'emergency_resolved';

    return this.checkinRepo.save(checkin);
  }

  async verifyCheckin(dto: VerifyCheckinDto, verifiedBy: string): Promise<Checkin> {
    // Find active checkin for this registration at this basecamp
    const checkin = await this.checkinRepo.findOne({
      where: {
        registrationId: dto.registrationId,
        basecampId: dto.basecampId,
        isActive: true,
        status: CheckinStatus.CHECKED_IN,
      },
      order: { checkinTime: 'DESC' },
    });

    if (!checkin) {
      throw new NotFoundException('No active check-in found for this registration at this basecamp');
    }

    checkin.verifiedBy = verifiedBy;
    checkin.verificationMethod = dto.method || 'qr_code';
    if (dto.location) {
      checkin.checkinLocation = dto.location;
    }

    return this.checkinRepo.save(checkin);
  }

  async getOverdueCheckins(): Promise<Checkin[]> {
    const now = new Date();
    return this.checkinRepo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.registration', 'r')
      .leftJoinAndSelect('c.basecamp', 'b')
      .where('c.isActive = :active', { active: true })
      .andWhere('c.status = :status', { status: CheckinStatus.CHECKED_IN })
      .andWhere('c.estimatedDescent IS NOT NULL')
      .andWhere('c.estimatedDescent < :now', { now })
      .getMany();
  }

  async markOverdue(): Promise<number> {
    const overdue = await this.getOverdueCheckins();
    for (const checkin of overdue) {
      checkin.status = CheckinStatus.OVERDUE;
      await this.checkinRepo.save(checkin);
    }
    return overdue.length;
  }

  async getStats(basecampId?: string): Promise<any> {
    const qb = this.checkinRepo
      .createQueryBuilder('c')
      .where('c.isActive = :active', { active: true });

    if (basecampId) {
      qb.andWhere('c.basecampId = :basecampId', { basecampId });
    }

    const stats = await qb
      .select([
        'COUNT(*) as total',
        "SUM(CASE WHEN c.status = 'checked_in' THEN 1 ELSE 0 END) as checkedIn",
        "SUM(CASE WHEN c.status = 'checked_out' THEN 1 ELSE 0 END) as checkedOut",
        "SUM(CASE WHEN c.status = 'overdue' THEN 1 ELSE 0 END) as overdue",
        "SUM(CASE WHEN c.status = 'emergency' THEN 1 ELSE 0 END) as emergency",
        "SUM(CASE WHEN c.emergencyTriggered = true THEN 1 ELSE 0 END) as emergencyTriggered",
      ])
      .getRawOne();

    return {
      total: parseInt(stats.total) || 0,
      byStatus: {
        checkedIn: parseInt(stats.checkedIn) || 0,
        checkedOut: parseInt(stats.checkedOut) || 0,
        overdue: parseInt(stats.overdue) || 0,
        emergency: parseInt(stats.emergency) || 0,
      },
      emergencyTriggered: parseInt(stats.emergencyTriggered) || 0,
    };
  }

  async delete(id: string): Promise<void> {
    const checkin = await this.findById(id);
    checkin.isActive = false;
    await this.checkinRepo.save(checkin);
  }
}