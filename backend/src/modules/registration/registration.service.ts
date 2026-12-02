import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Registration, RegistrationStatus, PaymentStatus } from './registration.entity';
import { RegistrationMember } from './registration-member.entity';
import { Basecamp, BasecampStatus } from '../basecamp/basecamp.entity';
import { Route } from '../mountain/route.entity';
import { User } from '../user/user.entity';
import { BasecampService } from '../basecamp/basecamp.service';
import { GetRegistrationsDto } from './dto/get-registrations.dto';
import { CreateRegistrationDto, UpdateRegistrationDto, RegistrationMemberDto } from './dto/create-registration.dto';

@Injectable()
export class RegistrationService {
  constructor(
    @InjectRepository(Registration)
    private readonly registrationRepo: Repository<Registration>,
    @InjectRepository(RegistrationMember)
    private readonly memberRepo: Repository<RegistrationMember>,
    @InjectRepository(Basecamp)
    private readonly basecampRepo: Repository<Basecamp>,
    @InjectRepository(Route)
    private readonly routeRepo: Repository<Route>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly basecampService: BasecampService,
  ) {}

  async findAll(filters: GetRegistrationsDto): Promise<{ data: Registration[]; total: number }> {
    const qb = this.registrationRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.user', 'u')
      .leftJoinAndSelect('r.basecamp', 'b')
      .leftJoinAndSelect('r.route', 'rt')
      .leftJoinAndSelect('r.members', 'm')
      .where('r.isActive = :active', { active: true });

    if (filters.userId) {
      qb.andWhere('r.userId = :userId', { userId: filters.userId });
    }
    if (filters.basecampId) {
      qb.andWhere('r.basecampId = :basecampId', { basecampId: filters.basecampId });
    }
    if (filters.status) {
      qb.andWhere('r.status = :status', { status: filters.status });
    }
    if (filters.paymentStatus) {
      qb.andWhere('r.paymentStatus = :paymentStatus', { paymentStatus: filters.paymentStatus });
    }
    if (filters.quotaDateFrom && filters.quotaDateTo) {
      qb.andWhere('r.quotaDate BETWEEN :from AND :to', {
        from: filters.quotaDateFrom,
        to: filters.quotaDateTo,
      });
    } else if (filters.quotaDateFrom) {
      qb.andWhere('r.quotaDate >= :from', { from: filters.quotaDateFrom });
    } else if (filters.quotaDateTo) {
      qb.andWhere('r.quotaDate <= :to', { to: filters.quotaDateTo });
    }

    const total = await qb.getCount();
    const data = await qb
      .orderBy('r.createdAt', 'DESC')
      .skip(filters.offset || 0)
      .take(filters.limit || 50)
      .getMany();

    return { data, total };
  }

  async findById(id: string): Promise<Registration> {
    const registration = await this.registrationRepo.findOne({
      where: { id, isActive: true },
      relations: ['user', 'basecamp', 'route', 'members', 'checkins'],
    });
    if (!registration) throw new NotFoundException(`Registration #${id} not found`);
    return registration;
  }

  async findByQrCode(qrCode: string): Promise<Registration> {
    const registration = await this.registrationRepo.findOne({
      where: { qrCode, isActive: true },
      relations: ['user', 'basecamp', 'route', 'members', 'checkins'],
    });
    if (!registration) throw new NotFoundException(`Registration with QR ${qrCode} not found`);
    return registration;
  }

  async findByUserId(userId: string): Promise<Registration[]> {
    return this.registrationRepo.find({
      where: { userId, isActive: true },
      relations: ['basecamp', 'route', 'members', 'checkins'],
      order: { createdAt: 'DESC' },
    });
  }

  async create(dto: CreateRegistrationDto): Promise<Registration> {
    // Verify user exists
    const user = await this.userRepo.findOne({ where: { id: dto.userId, isActive: true } });
    if (!user) throw new NotFoundException(`User #${dto.userId} not found`);

    // Verify basecamp exists and is active
    const basecamp = await this.basecampRepo.findOne({
      where: { id: dto.basecampId, isActive: true, status: BasecampStatus.ACTIVE },
    });
    if (!basecamp) throw new NotFoundException(`Basecamp #${dto.basecampId} not found or inactive`);

    // Verify route if provided
    let route: Route | undefined;
    if (dto.routeId) {
      const foundRoute = await this.routeRepo.findOne({
        where: { id: dto.routeId, isActive: true },
      });
      if (!foundRoute) throw new NotFoundException(`Route #${dto.routeId} not found`);
      route = foundRoute;
    }

    // Check quota availability
    const available = await this.basecampService.getAvailableQuota(dto.basecampId, dto.quotaDate);
    const memberCount = dto.members.length;
    if (available < memberCount) {
      throw new BadRequestException(`Insufficient quota. Available: ${available}, Requested: ${memberCount}`);
    }

    // Reserve quota
    const reserved = await this.basecampService.reserveQuota(dto.basecampId, dto.quotaDate, memberCount);
    if (!reserved) {
      throw new BadRequestException('Failed to reserve quota');
    }

    // Generate QR code
    const qrCode = `REG-${dto.basecampId.substring(0, 8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

    // Create registration
    const registration = this.registrationRepo.create({
      ...dto,
      user,
      basecamp,
      route,
      qrCode,
      members: dto.members.map((m, index) =>
        this.memberRepo.create({
          ...m,
          isLeader: index === 0 || m.isLeader, // First member is leader by default
          registration: { id: '' } as Registration, // Will be set after save
        }),
      ),
    });

    const saved = await this.registrationRepo.save(registration);

    // Update members with registration reference
    for (const member of saved.members) {
      member.registration = saved;
      await this.memberRepo.save(member);
    }

    // Reload with relations
    return this.findById(saved.id);
  }

  async update(id: string, dto: UpdateRegistrationDto): Promise<Registration> {
    const registration = await this.findById(id);

    // Handle status changes
    if (dto.status && dto.status !== registration.status) {
      const oldStatus = registration.status;

      // If cancelling, release quota
      if (dto.status === RegistrationStatus.CANCELLED && oldStatus !== RegistrationStatus.CANCELLED) {
        await this.basecampService.releaseQuota(registration.basecampId, registration.quotaDate, registration.members.length);
        dto.cancelledAt = new Date().toISOString() as any;
      }

      // If confirming from pending, confirm quota
      if (dto.status === RegistrationStatus.CONFIRMED && oldStatus === RegistrationStatus.PENDING) {
        await this.basecampService.confirmQuota(registration.basecampId, registration.quotaDate, registration.members.length);
      }
    }

    Object.assign(registration, dto);
    return this.registrationRepo.save(registration);
  }

  async cancel(id: string, reason: string): Promise<Registration> {
    return this.update(id, {
      status: RegistrationStatus.CANCELLED,
      cancelledReason: reason,
    });
  }

  async confirmPayment(id: string, paymentId: string, paymentMethod: string): Promise<Registration> {
    return this.update(id, {
      paymentStatus: PaymentStatus.PAID,
      paymentId,
      paymentMethod,
      status: RegistrationStatus.CONFIRMED,
    });
  }

  async generateESimaksi(id: string): Promise<Registration> {
    const registration = await this.findById(id);
    const eSimaksiNumber = `ESIMAKSI-${registration.basecampId.substring(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    return this.update(id, { eSimaksiNumber, status: RegistrationStatus.CONFIRMED });
  }

  async delete(id: string): Promise<void> {
    const registration = await this.findById(id);
    if (registration.status !== RegistrationStatus.CANCELLED && registration.status !== RegistrationStatus.EXPIRED) {
      throw new ForbiddenException('Can only delete cancelled or expired registrations');
    }
    registration.isActive = false;
    await this.registrationRepo.save(registration);
  }

  async getStats(dto: GetRegistrationsDto): Promise<any> {
    const qb = this.registrationRepo
      .createQueryBuilder('r')
      .where('r.isActive = :active', { active: true });

    if (dto.basecampId) {
      qb.andWhere('r.basecampId = :basecampId', { basecampId: dto.basecampId });
    }
    if (dto.quotaDateFrom && dto.quotaDateTo) {
      qb.andWhere('r.quotaDate BETWEEN :from AND :to', {
        from: dto.quotaDateFrom,
        to: dto.quotaDateTo,
      });
    }

    const stats = await qb
      .select([
        'COUNT(*) as total',
        "SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) as pending",
        "SUM(CASE WHEN r.status = 'confirmed' THEN 1 ELSE 0 END) as confirmed",
        "SUM(CASE WHEN r.status = 'cancelled' THEN 1 ELSE 0 END) as cancelled",
        "SUM(CASE WHEN r.paymentStatus = 'paid' THEN 1 ELSE 0 END) as paid",
        "SUM(CASE WHEN r.paymentStatus = 'pending' THEN 1 ELSE 0 END) as paymentPending",
        'SUM(r.membersCount) as totalMembers',
      ])
      .getRawOne();

    return {
      total: parseInt(stats.total) || 0,
      byStatus: {
        pending: parseInt(stats.pending) || 0,
        confirmed: parseInt(stats.confirmed) || 0,
        cancelled: parseInt(stats.cancelled) || 0,
      },
      byPayment: {
        paid: parseInt(stats.paid) || 0,
        pending: parseInt(stats.paymentPending) || 0,
      },
      totalMembers: parseInt(stats.totalMembers) || 0,
    };
  }
}