import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Basecamp, BasecampStatus, BasecampType } from './basecamp.entity';
import { Quota } from './quota.entity';
import { Mountain } from '../mountain/mountain.entity';
import { GetBasecampsDto, NearbyBasecampsDto } from './dto/get-basecamps.dto';
import { CreateBasecampDto, UpdateBasecampDto } from './dto/create-basecamp.dto';
import { CreateQuotaDto, UpdateQuotaDto } from './dto/quota.dto';

@Injectable()
export class BasecampService {
  constructor(
    @InjectRepository(Basecamp)
    private readonly basecampRepo: Repository<Basecamp>,
    @InjectRepository(Quota)
    private readonly quotaRepo: Repository<Quota>,
    @InjectRepository(Mountain)
    private readonly mountainRepo: Repository<Mountain>,
  ) {}

  async findAll(filters: GetBasecampsDto): Promise<{ data: Basecamp[]; total: number }> {
    const qb = this.basecampRepo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.mountain', 'm')
      .where('b.isActive = :active', { active: true });

    if (filters.mountainId) {
      qb.andWhere('b.mountainId = :mountainId', { mountainId: filters.mountainId });
    }
    if (filters.status) {
      qb.andWhere('b.status = :status', { status: filters.status });
    }
    if (filters.type) {
      qb.andWhere('b.type = :type', { type: filters.type });
    }
    if (filters.search) {
      qb.andWhere('(b.name ILIKE :search OR b.address ILIKE :search)', { search: `%${filters.search}%` });
    }

    const total = await qb.getCount();
    const data = await qb
      .orderBy('b.createdAt', 'DESC')
      .skip(filters.offset || 0)
      .take(filters.limit || 50)
      .getMany();

    return { data, total };
  }

  async findById(id: string): Promise<Basecamp> {
    const basecamp = await this.basecampRepo.findOne({
      where: { id, isActive: true },
      relations: ['mountain', 'quotas'],
    });
    if (!basecamp) throw new NotFoundException(`Basecamp #${id} not found`);
    return basecamp;
  }

  async findByMountainId(mountainId: string): Promise<Basecamp[]> {
    return this.basecampRepo.find({
      where: { mountainId, isActive: true, status: BasecampStatus.ACTIVE },
      relations: ['quotas'],
      order: { createdAt: 'ASC' },
    });
  }

  async getNearby(dto: NearbyBasecampsDto): Promise<Basecamp[]> {
    const { lat, lng, radiusKm = 50 } = dto;
    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));

    return this.basecampRepo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.mountain', 'm')
      .where('b.isActive = :active', { active: true })
      .andWhere('b.status = :status', { status: BasecampStatus.ACTIVE })
      .andWhere('b.latitude BETWEEN :minLat AND :maxLat', {
        minLat: lat - latDelta,
        maxLat: lat + latDelta,
      })
      .andWhere('b.longitude BETWEEN :minLng AND :maxLng', {
        minLng: lng - lngDelta,
        maxLng: lng + lngDelta,
      })
      .orderBy(
        `(6371 * acos(cos(radians(:lat)) * cos(radians(b.latitude)) * cos(radians(b.longitude) - radians(:lng)) + sin(radians(:lat)) * sin(radians(b.latitude))))`,
        'ASC',
      )
      .setParameters({ lat, lng })
      .take(20)
      .getMany();
  }

  async create(dto: CreateBasecampDto): Promise<Basecamp> {
    // Verify mountain exists
    const mountain = await this.mountainRepo.findOne({ where: { id: dto.mountainId, isActive: true } });
    if (!mountain) throw new NotFoundException(`Mountain #${dto.mountainId} not found`);

    // Generate QR code if not provided
    const checkinQrCode = dto.checkinQrCode || `BC-${dto.mountainId.substring(0, 8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

    const basecamp = this.basecampRepo.create({
      ...dto,
      checkinQrCode,
      mountain,
    });

    return this.basecampRepo.save(basecamp);
  }

  async update(id: string, dto: UpdateBasecampDto): Promise<Basecamp> {
    const basecamp = await this.findById(id);
    Object.assign(basecamp, dto);
    return this.basecampRepo.save(basecamp);
  }

  async delete(id: string): Promise<void> {
    const basecamp = await this.findById(id);
    basecamp.isActive = false;
    await this.basecampRepo.save(basecamp);
  }

  // Quota management
  async getQuotas(basecampId: string, startDate?: Date, endDate?: Date): Promise<Quota[]> {
    const qb = this.quotaRepo
      .createQueryBuilder('q')
      .where('q.basecampId = :basecampId', { basecampId })
      .andWhere('q.isActive = :active', { active: true });

    if (startDate && endDate) {
      qb.andWhere('q.date BETWEEN :start AND :end', { start: startDate, end: endDate });
    } else if (startDate) {
      qb.andWhere('q.date >= :start', { start: startDate });
    } else if (endDate) {
      qb.andWhere('q.date <= :end', { end: endDate });
    }

    return qb.orderBy('q.date', 'ASC').getMany();
  }

  async getQuotaByDate(basecampId: string, date: Date): Promise<Quota | null> {
    return this.quotaRepo.findOne({
      where: { basecampId, date, isActive: true },
    });
  }

  async createQuota(dto: CreateQuotaDto): Promise<Quota> {
    const basecamp = await this.findById(dto.basecampId);

    // Check if quota already exists for this date
    const existing = await this.getQuotaByDate(dto.basecampId, dto.date);
    if (existing) {
      throw new BadRequestException(`Quota already exists for ${dto.date.toISOString().split('T')[0]}`);
    }

    const quota = this.quotaRepo.create({
      ...dto,
      basecamp,
      usedQuota: 0,
      reservedQuota: 0,
    });

    return this.quotaRepo.save(quota);
  }

  async updateQuota(id: string, dto: UpdateQuotaDto): Promise<Quota> {
    const quota = await this.quotaRepo.findOne({ where: { id, isActive: true } });
    if (!quota) throw new NotFoundException(`Quota #${id} not found`);

    Object.assign(quota, dto);
    return this.quotaRepo.save(quota);
  }

  async deleteQuota(id: string): Promise<void> {
    const quota = await this.quotaRepo.findOne({ where: { id, isActive: true } });
    if (!quota) throw new NotFoundException(`Quota #${id} not found`);
    quota.isActive = false;
    await this.quotaRepo.save(quota);
  }

  async createBulkQuotas(dto: CreateQuotaDto[]): Promise<Quota[]> {
    if (!dto.length) throw new BadRequestException('No quotas provided');

    const basecampId = dto[0].basecampId;
    await this.findById(basecampId); // Verify basecamp exists

    // Check all same basecamp
    if (!dto.every(q => q.basecampId === basecampId)) {
      throw new BadRequestException('All quotas must belong to the same basecamp');
    }

    const quotas: Quota[] = [];
    for (const q of dto) {
      const existing = await this.getQuotaByDate(basecampId, q.date);
      if (existing) continue; // Skip existing

      const quota = this.quotaRepo.create({
        ...q,
        basecamp: { id: basecampId } as Basecamp,
        usedQuota: 0,
        reservedQuota: 0,
      });
      quotas.push(quota);
    }

    return this.quotaRepo.save(quotas);
  }

  async getAvailableQuota(basecampId: string, date: Date): Promise<number> {
    const quota = await this.getQuotaByDate(basecampId, date);
    if (!quota) {
      // Fall back to basecamp default
      const basecamp = await this.findById(basecampId);
      return basecamp.quotaPerDay;
    }
    return Math.max(0, quota.totalQuota - quota.usedQuota - quota.reservedQuota);
  }

  async reserveQuota(basecampId: string, date: Date, count: number): Promise<boolean> {
    const quota = await this.getQuotaByDate(basecampId, date);
    const available = quota
      ? quota.totalQuota - quota.usedQuota - quota.reservedQuota
      : (await this.findById(basecampId)).quotaPerDay;

    if (available < count) return false;

    if (quota) {
      quota.reservedQuota += count;
      await this.quotaRepo.save(quota);
    } else {
      // Create quota with reservation
      await this.createQuota({
        basecampId,
        date,
        totalQuota: (await this.findById(basecampId)).quotaPerDay,
        reservedQuota: count,
      });
    }
    return true;
  }

  async confirmQuota(basecampId: string, date: Date, count: number): Promise<void> {
    const quota = await this.getQuotaByDate(basecampId, date);
    if (quota) {
      quota.usedQuota += count;
      quota.reservedQuota = Math.max(0, quota.reservedQuota - count);
      await this.quotaRepo.save(quota);
    }
  }

  async releaseQuota(basecampId: string, date: Date, count: number): Promise<void> {
    const quota = await this.getQuotaByDate(basecampId, date);
    if (quota) {
      quota.reservedQuota = Math.max(0, quota.reservedQuota - count);
      await this.quotaRepo.save(quota);
    }
  }
}