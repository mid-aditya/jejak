import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { getRepositoryToken } from "@nestjs/typeorm";
import { Mountain } from "./modules/mountain/mountain.entity";
import { Route } from "./modules/mountain/route.entity";
import { User } from "./modules/user/user.entity";
import { Basecamp, BasecampStatus, BasecampType } from "./modules/basecamp/basecamp.entity";
import { Quota } from "./modules/basecamp/quota.entity";
import { Registration, RegistrationStatus, PaymentStatus } from "./modules/registration/registration.entity";
import { RegistrationMember } from "./modules/registration/registration-member.entity";
import * as bcrypt from "bcrypt";
import { Repository, DataSource } from "typeorm";

async function seed() {
  console.log("🌱 Seeding database...");

  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  // ─── Clear existing data ───
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.query("DELETE FROM registration_members");
  await queryRunner.query("DELETE FROM registrations");
  await queryRunner.query("DELETE FROM quotas");
  await queryRunner.query("DELETE FROM basecamps");
  await queryRunner.query("DELETE FROM routes");
  await queryRunner.query("DELETE FROM mountains");
  await queryRunner.query("DELETE FROM users");
  await queryRunner.release();
  console.log("  ✓ Cleared existing data");

  // ─── Repositories ───
  const mountainRepo: Repository<Mountain> = app.get(getRepositoryToken(Mountain));
  const routeRepo: Repository<Route> = app.get(getRepositoryToken(Route));
  const basecampRepo: Repository<Basecamp> = app.get(getRepositoryToken(Basecamp));
  const quotaRepo: Repository<Quota> = app.get(getRepositoryToken(Quota));
  const userRepo: Repository<User> = app.get(getRepositoryToken(User));
  const registrationRepo: Repository<Registration> = app.get(getRepositoryToken(Registration));
  const memberRepo: Repository<RegistrationMember> = app.get(getRepositoryToken(RegistrationMember));

  // ─── Mountains & Routes ───
  const mountainData = [
    {
      name: "Mount Gede", region: "Jawa Barat", province: "Jawa Barat",
      elevation: 2958, latitude: -6.78, longitude: 106.98, difficultyLevel: 4,
      description: "Gunung dengan jalur klasik dan pemandangan kawah spektakuler. Memiliki dua puncak: Puncak Gede dan Puncak Pangrango.",
      imageUrl: "/mountains/gede.jpg", estimatedDuration: 9,
      permits: { required: true, prices: { local: 15000, foreign: 250000 } },
      rules: "Wajib registrasi online. Dilarang membuang sampah sembarangan.",
      weatherInfo: { avgTemp: 15, rainyDays: 180, bestSeason: "Apr-Okt", humidity: 85 },
      routes: [
        { name: "Cibodas", startPoint: "Cibodas (1.400 mdpl)", difficulty: 4, distance: 8.5, duration: 9, elevationGain: 1558 },
        { name: "Putri", startPoint: "Putri (1.500 mdpl)", difficulty: 6, distance: 12, duration: 11, elevationGain: 1458 },
      ],
      basecamps: [
        {
          name: "Basecamp Cibodas",
          type: BasecampType.BASECAMP,
          contactPhone: "+62263512289",
          contactEmail: "cibodas@tnpp.go.id",
          address: "Jl. Raya Cibodas No.1, Cipanas, Cianjur, Jawa Barat",
          latitude: -6.7417, longitude: 106.9833,
          facilities: { toilet: true, water: true, electricity: true, shelter: true, parking: true, foodStall: true, prayerRoom: true, firstAid: true, wifi: false, shower: true, rental: true, guide: true },
          operatingHours: "06:00-18:00",
          priceAdult: 15000, priceChild: 10000, priceForeign: 250000,
          requirements: "KTP, surat sehat, asuransi pendakian",
          quotaPerDay: 300,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp utama Gunung Gede via Cibodas. Fasilitas lengkap dengan pos pengamanan TNPP.",
          checkinQrCode: "BC-GEDE-CIBODAS-001",
        },
        {
          name: "Pos Air Panas",
          type: BasecampType.POS,
          contactPhone: "+62263512289",
          address: "Ketinggian 2.000 mdpl, Jalur Cibodas",
          latitude: -6.765, longitude: 106.98,
          facilities: { toilet: true, water: true, shelter: true, firstAid: true },
          operatingHours: "06:00-16:00",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Cibodas",
          quotaPerDay: 300,
          status: BasecampStatus.ACTIVE,
          description: "Pos pemeriksaan air panas, tempat istirahat pendaki.",
          checkinQrCode: "BC-GEDE-AIRPANAS-002",
        },
        {
          name: "Pos Kandang Badak",
          type: BasecampType.POS,
          contactPhone: "+62263512289",
          address: "Ketinggian 2.200 mdpl, Jalur Cibodas",
          latitude: -6.773, longitude: 106.978,
          facilities: { toilet: true, water: true, shelter: true },
          operatingHours: "06:00-16:00",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Cibodas",
          quotaPerDay: 300,
          status: BasecampStatus.ACTIVE,
          description: "Pos pemeriksaan terakhir sebelum puncak Gede.",
          checkinQrCode: "BC-GEDE-KBADAK-003",
        },
      ],
    },
    {
      name: "Mount Pangrango", region: "Jawa Barat", province: "Jawa Barat",
      elevation: 3019, latitude: -6.73, longitude: 106.95, difficultyLevel: 5,
      description: "Gunung tertinggi di Jawa Barat dengan hutan tropis lebat dan pemandangan sunrise yang spektakuler.",
      imageUrl: "/mountains/pangrango.jpg", estimatedDuration: 12,
      permits: { required: true, prices: { local: 20000, foreign: 300000 } },
      weatherInfo: { avgTemp: 12, rainyDays: 200, bestSeason: "Apr-Okt", humidity: 88 },
      routes: [
        { name: "Gunung Putri", startPoint: "Gunung Putri (1.500 mdpl)", difficulty: 5, distance: 14, duration: 12, elevationGain: 1519 },
      ],
      basecamps: [
        {
          name: "Basecamp Gunung Putri",
          type: BasecampType.BASECAMP,
          contactPhone: "+62263512289",
          contactEmail: "gunungputri@tnpp.go.id",
          address: "Jl. Gunung Putri, Cipanas, Cianjur, Jawa Barat",
          latitude: -6.71, longitude: 106.95,
          facilities: { toilet: true, water: true, electricity: true, shelter: true, parking: true, foodStall: true, prayerRoom: true, firstAid: true, wifi: false, shower: true, rental: true, guide: true },
          operatingHours: "06:00-18:00",
          priceAdult: 20000, priceChild: 15000, priceForeign: 300000,
          requirements: "KTP, surat sehat, asuransi pendakian",
          quotaPerDay: 200,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp utama Gunung Pangrango via Gunung Putri.",
          checkinQrCode: "BC-PANG-GPUTRI-001",
        },
        {
          name: "Pos Mandalawangi",
          type: BasecampType.POS,
          contactPhone: "+62263512289",
          address: "Ketinggian 2.700 mdpl, Jalur Gunung Putri",
          latitude: -6.725, longitude: 106.945,
          facilities: { toilet: true, water: true, shelter: true, firstAid: true },
          operatingHours: "06:00-16:00",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Gunung Putri",
          quotaPerDay: 200,
          status: BasecampStatus.ACTIVE,
          description: "Pos pemeriksaan Mandalawangi, camping ground.",
          checkinQrCode: "BC-PANG-MANDA-002",
        },
      ],
    },
    {
      name: "Mount Batur", region: "Bali", province: "Bali",
      elevation: 1717, latitude: -8.24, longitude: 115.38, difficultyLevel: 2,
      description: "Gunung berapi aktif dengan sunrise legendaris. Trek pendek cocok untuk pemula.",
      imageUrl: "/mountains/batur.jpg", estimatedDuration: 2,
      permits: { required: true, prices: { local: 50000, foreign: 350000 } },
      weatherInfo: { avgTemp: 22, rainyDays: 140, bestSeason: "Apr-Okt", humidity: 75 },
      routes: [
        { name: "Kintamani", startPoint: "Kintamani (1.200 mdpl)", difficulty: 2, distance: 3, duration: 2, elevationGain: 517 },
        { name: "Trunyan", startPoint: "Trunyan (1.100 mdpl)", difficulty: 3, distance: 5, duration: 3.5, elevationGain: 617 },
      ],
      basecamps: [
        {
          name: "Basecamp Kintamani",
          type: BasecampType.BASECAMP,
          contactPhone: "+6236691234",
          contactEmail: "kintamani@baturpark.com",
          address: "Kintamani, Bangli, Bali",
          latitude: -8.27, longitude: 115.35,
          facilities: { toilet: true, water: true, electricity: true, shelter: true, parking: true, foodStall: true, prayerRoom: true, firstAid: true, wifi: true, shower: false, rental: true, guide: true },
          operatingHours: "03:00-17:00",
          priceAdult: 50000, priceChild: 30000, priceForeign: 350000,
          requirements: "KTP/Paspor, tiket masuk, sewa guide wajib",
          quotaPerDay: 500,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp utama Gunung Batur untuk sunrise trekking.",
          checkinQrCode: "BC-BATUR-KINTA-001",
        },
        {
          name: "Basecamp Trunyan",
          type: BasecampType.BASECAMP,
          contactPhone: "+6236691234",
          address: "Trunyan, Bangli, Bali",
          latitude: -8.28, longitude: 115.37,
          facilities: { toilet: true, water: true, shelter: true, parking: true, foodStall: true, guide: true },
          operatingHours: "04:00-16:00",
          priceAdult: 50000, priceChild: 30000, priceForeign: 350000,
          requirements: "KTP/Paspor, tiket masuk, sewa guide wajib",
          quotaPerDay: 200,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp alternatif via Trunyan, pemandangan Danau Batur.",
          checkinQrCode: "BC-BATUR-TRUNY-001",
        },
      ],
    },
    {
      name: "Mount Merbabu", region: "Jawa Tengah", province: "Jawa Tengah",
      elevation: 3145, latitude: -7.46, longitude: 110.44, difficultyLevel: 3,
      description: "Gunung dengan savana indah, cocok untuk pemula. Pemandangan sunrise dari puncak sangat memukau.",
      imageUrl: "/mountains/merbabu.jpg", estimatedDuration: 7,
      permits: { required: true, prices: { local: 10000, foreign: 150000 } },
      weatherInfo: { avgTemp: 14, rainyDays: 170, bestSeason: "Apr-Okt", humidity: 82 },
      routes: [
        { name: "Selo", startPoint: "Selo (1.600 mdpl)", difficulty: 2, distance: 6.5, duration: 7, elevationGain: 1545 },
        { name: "Thekelan", startPoint: "Thekelan (1.500 mdpl)", difficulty: 4, distance: 9, duration: 9, elevationGain: 1645 },
      ],
      basecamps: [
        {
          name: "Basecamp Selo",
          type: BasecampType.BASECAMP,
          contactPhone: "+62293512345",
          contactEmail: "selo@merbabu.com",
          address: "Desa Selo, Boyolali, Jawa Tengah",
          latitude: -7.49, longitude: 110.42,
          facilities: { toilet: true, water: true, electricity: true, shelter: true, parking: true, foodStall: true, prayerRoom: true, firstAid: true, wifi: false, shower: true, rental: true, guide: true },
          operatingHours: "06:00-18:00",
          priceAdult: 10000, priceChild: 5000, priceForeign: 150000,
          requirements: "KTP, surat sehat",
          quotaPerDay: 400,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp paling populer Gunung Merbabu, akses jalan baik.",
          checkinQrCode: "BC-MERB-SELO-001",
        },
        {
          name: "Pos 1 Selo",
          type: BasecampType.POS,
          address: "Ketinggian 2.000 mdpl, Jalur Selo",
          latitude: -7.48, longitude: 110.425,
          facilities: { toilet: true, water: true, shelter: true },
          operatingHours: "06:00-16:00",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Selo",
          quotaPerDay: 400,
          status: BasecampStatus.ACTIVE,
          description: "Pos 1 jalur Selo, tempat istirahat.",
          checkinQrCode: "BC-MERB-POS1-001",
        },
        {
          name: "Pos 2 Selo",
          type: BasecampType.POS,
          address: "Ketinggian 2.400 mdpl, Jalur Selo",
          latitude: -7.47, longitude: 110.43,
          facilities: { water: true, shelter: true },
          operatingHours: "06:00-16:00",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Selo",
          quotaPerDay: 400,
          status: BasecampStatus.ACTIVE,
          description: "Pos 2 jalur Selo, savana luas.",
          checkinQrCode: "BC-MERB-POS2-001",
        },
        {
          name: "Basecamp Thekelan",
          type: BasecampType.BASECAMP,
          contactPhone: "+62293512345",
          address: "Desa Thekelan, Magelang, Jawa Tengah",
          latitude: -7.44, longitude: 110.46,
          facilities: { toilet: true, water: true, shelter: true, parking: true, foodStall: true, guide: true },
          operatingHours: "06:00-18:00",
          priceAdult: 10000, priceChild: 5000, priceForeign: 150000,
          requirements: "KTP, surat sehat",
          quotaPerDay: 200,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp alternatif Gunung Merbabu via Thekelan.",
          checkinQrCode: "BC-MERB-THEK-001",
        },
      ],
    },
    {
      name: "Mount Rinjani", region: "NTB", province: "Nusa Tenggara Barat",
      elevation: 3726, latitude: -8.41, longitude: 116.46, difficultyLevel: 7,
      description: "Gunung favorit dengan Danau Segara Anak yang eksotis. Salah satu trek terbaik di Asia Tenggara.",
      imageUrl: "/mountains/rinjani.jpg", estimatedDuration: 13,
      permits: { required: true, prices: { local: 250000, foreign: 550000 } },
      weatherInfo: { avgTemp: 12, rainyDays: 150, bestSeason: "Apr-Nov", humidity: 78 },
      routes: [
        { name: "Sembalun", startPoint: "Sembalun (1.150 mdpl)", difficulty: 6, distance: 14, duration: 13, elevationGain: 2576 },
        { name: "Torean", startPoint: "Torean (800 mdpl)", difficulty: 8, distance: 16, duration: 15, elevationGain: 2926 },
      ],
      basecamps: [
        {
          name: "Basecamp Sembalun",
          type: BasecampType.BASECAMP,
          contactPhone: "+62370671234",
          contactEmail: "sembalun@rinjanipark.com",
          address: "Desa Sembalun Lawang, Lombok Timur, NTB",
          latitude: -8.47, longitude: 116.43,
          facilities: { toilet: true, water: true, electricity: true, shelter: true, parking: true, foodStall: true, prayerRoom: true, firstAid: true, wifi: false, shower: true, rental: true, guide: true },
          operatingHours: "06:00-18:00",
          priceAdult: 250000, priceChild: 150000, priceForeign: 550000,
          requirements: "KTP/Paspor, surat sehat, asuransi, sewa porter/guide wajib",
          quotaPerDay: 300,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp utama Gunung Rinjani via Sembalun, akses ke puncak dan danau.",
          checkinQrCode: "BC-RINJ-SEMB-001",
        },
        {
          name: "Basecamp Torean",
          type: BasecampType.BASECAMP,
          contactPhone: "+62370671234",
          address: "Desa Torean, Lombok Timur, NTB",
          latitude: -8.42, longitude: 116.5,
          facilities: { toilet: true, water: true, shelter: true, parking: true, foodStall: true, guide: true },
          operatingHours: "06:00-18:00",
          priceAdult: 250000, priceChild: 150000, priceForeign: 550000,
          requirements: "KTP/Paspor, surat sehat, asuransi, sewa porter/guide wajib",
          quotaPerDay: 100,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp alternatif via Torean, lebih berat tapi pemandangan air terjun.",
          checkinQrCode: "BC-RINJ-TORE-001",
        },
        {
          name: "Pos Pelawangan Sembalun",
          type: BasecampType.POS,
          address: "Ketinggian 2.639 mdpl, Puncak Pelawangan",
          latitude: -8.43, longitude: 116.44,
          facilities: { toilet: true, water: true, shelter: true, firstAid: true },
          operatingHours: "24 jam (musim pendakian)",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Sembalun",
          quotaPerDay: 300,
          status: BasecampStatus.ACTIVE,
          description: "Pos puncak Pelawangan Sembalun, camping ground dengan view Danau Segara Anak.",
          checkinQrCode: "BC-RINJ-PELAW-001",
        },
        {
          name: "Pos Danau Segara Anak",
          type: BasecampType.SHELTER,
          address: "Ketinggian 2.000 mdpl, Tepi Danau Segara Anak",
          latitude: -8.42, longitude: 116.45,
          facilities: { toilet: true, water: true, shelter: true, firstAid: true },
          operatingHours: "24 jam (musim pendakian)",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Sembalun",
          quotaPerDay: 300,
          status: BasecampStatus.ACTIVE,
          description: "Shelter di tepi Danau Segara Anak, air panas alami tersedia.",
          checkinQrCode: "BC-RINJ-DANAU-001",
        },
      ],
    },
    {
      name: "Mount Semeru", region: "Jawa Timur", province: "Jawa Timur",
      elevation: 3676, latitude: -8.11, longitude: 112.92, difficultyLevel: 8,
      description: "Gunung tertinggi di Jawa dengan medan pasir vulkanik yang ikonik. Butuh persiapan fisik yang matang.",
      imageUrl: "/mountains/semeru.jpg", estimatedDuration: 15,
      permits: { required: true, prices: { local: 25000, foreign: 350000 } },
      weatherInfo: { avgTemp: 10, rainyDays: 190, bestSeason: "Apr-Okt", humidity: 85 },
      routes: [
        { name: "Ranjah", startPoint: "Ranjah (2.200 mdpl)", difficulty: 8, distance: 15, duration: 15, elevationGain: 1476 },
      ],
      basecamps: [
        {
          name: "Basecamp Ranu Pani",
          type: BasecampType.BASECAMP,
          contactPhone: "+62341496789",
          contactEmail: "ranupani@tnbsemeru.go.id",
          address: "Desa Ranu Pani, Lumajang, Jawa Timur",
          latitude: -8.13, longitude: 112.95,
          facilities: { toilet: true, water: true, electricity: true, shelter: true, parking: true, foodStall: true, prayerRoom: true, firstAid: true, wifi: false, shower: true, rental: true, guide: true },
          operatingHours: "06:00-18:00",
          priceAdult: 25000, priceChild: 15000, priceForeign: 350000,
          requirements: "KTP, surat sehat, asuransi, sewa porter wajib minimal 2 orang",
          quotaPerDay: 150,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp utama Gunung Semeru, dekat Danau Ranu Pani dan Ranu Regulo.",
          checkinQrCode: "BC-SEMER-RANU-001",
        },
        {
          name: "Pos Ranu Kumbolo",
          type: BasecampType.POS,
          address: "Ketinggian 2.400 mdpl, Tepi Danau Ranu Kumbolo",
          latitude: -8.115, longitude: 112.935,
          facilities: { toilet: true, water: true, shelter: true, firstAid: true },
          operatingHours: "06:00-16:00",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Ranu Pani",
          quotaPerDay: 150,
          status: BasecampStatus.ACTIVE,
          description: "Pos camping di tepi Danau Ranu Kumbolo, pemandangan sunrise indah.",
          checkinQrCode: "BC-SEMER-KUMB-001",
        },
        {
          name: "Pos Kalimati",
          type: BasecampType.POS,
          address: "Ketinggian 2.700 mdpl, Dataran Kalimati",
          latitude: -8.108, longitude: 112.93,
          facilities: { toilet: true, water: true, shelter: true },
          operatingHours: "06:00-16:00",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Ranu Pani",
          quotaPerDay: 150,
          status: BasecampStatus.ACTIVE,
          description: "Pos terakhir sebelum puncak Mahameru, dataran pasir vulkanik.",
          checkinQrCode: "BC-SEMER-KALI-001",
        },
      ],
    },
    {
      name: "Mount Merapi", region: "Jawa Tengah", province: "Jawa Tengah",
      elevation: 2930, latitude: -7.54, longitude: 110.44, difficultyLevel: 7,
      description: "Gunung berapi paling aktif di Indonesia. Pendakian hanya diizinkan saat status normal.",
      imageUrl: "/mountains/merapi.jpg", estimatedDuration: 6,
      permits: { required: true, prices: { local: 20000, foreign: 250000 } },
      weatherInfo: { avgTemp: 16, rainyDays: 180, bestSeason: "Apr-Okt", humidity: 85 },
      routes: [
        { name: "Lereng Selatan", startPoint: "Selo (1.500 mdpl)", difficulty: 7, distance: 8, duration: 6, elevationGain: 1430 },
      ],
      basecamps: [
        {
          name: "Basecamp Selo Merapi",
          type: BasecampType.BASECAMP,
          contactPhone: "+62274890123",
          contactEmail: "selo@merapi.com",
          address: "Desa Selo, Boyolali, Jawa Tengah",
          latitude: -7.53, longitude: 110.43,
          facilities: { toilet: true, water: true, electricity: true, shelter: true, parking: true, foodStall: true, prayerRoom: true, firstAid: true, wifi: false, shower: true, rental: true, guide: true },
          operatingHours: "06:00-18:00 (status normal)",
          priceAdult: 20000, priceChild: 10000, priceForeign: 250000,
          requirements: "KTP, surat sehat, asuransi, status gunung normal, sewa guide wajib",
          quotaPerDay: 100,
          status: BasecampStatus.ACTIVE,
          description: "Basecamp Gunung Merapi via Selo, status gunung dipantau BPPTKG.",
          checkinQrCode: "BC-MERAPI-SELO-001",
        },
        {
          name: "Pos Pasar Bubrah",
          type: BasecampType.POS,
          address: "Ketinggian 2.500 mdpl, Lereng Selatan",
          latitude: -7.535, longitude: 110.438,
          facilities: { shelter: true, firstAid: true },
          operatingHours: "06:00-16:00 (status normal)",
          priceAdult: 0, priceChild: 0, priceForeign: 0,
          requirements: "Registrasi di Basecamp Selo",
          quotaPerDay: 100,
          status: BasecampStatus.ACTIVE,
          description: "Pos Pasar Bubrah, area relatif datar sebelum puncak.",
          checkinQrCode: "BC-MERAPI-PASAR-001",
        },
      ],
    },
  ];

  const savedMountains: Mountain[] = [];
  const savedBasecamps: Basecamp[] = [];

  for (const data of mountainData) {
    const { routes: routeData, basecamps: basecampData, ...mountainFields } = data;
    const mountain = mountainRepo.create(mountainFields);
    const saved = await mountainRepo.save(mountain);
    savedMountains.push(saved);

    for (const rd of routeData) {
      const route = routeRepo.create({
        ...rd,
        mountain: saved,
      });
      await routeRepo.save(route);
    }

    // Create basecamps for this mountain
    for (const bcData of basecampData || []) {
      const basecamp = basecampRepo.create({
        ...bcData,
        mountain: saved,
      });
      const savedBc = await basecampRepo.save(basecamp);
      savedBasecamps.push(savedBc);
    }
  }
  console.log(`  ✓ Seeded ${savedMountains.length} mountains with routes and ${savedBasecamps.length} basecamps`);

  // ─── Create Quotas for next 90 days ───
  const today = new Date();
  const quotas: Quota[] = [];
  for (const basecamp of savedBasecamps) {
    for (let i = 0; i < 90; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const isSpecialDay = isWeekend || (date.getMonth() === 5 && date.getDate() === 17) || // Idul Adha approx
        (date.getMonth() === 7 && date.getDate() === 17); // Kemerdekaan

      quotas.push(
        quotaRepo.create({
          basecampId: basecamp.id,
          basecamp: basecamp,
          date,
          totalQuota: basecamp.quotaPerDay + (isWeekend ? Math.floor(basecamp.quotaPerDay * 0.2) : 0),
          usedQuota: 0,
          reservedQuota: 0,
          isSpecialDay,
          specialDayNote: isWeekend ? "Weekend" : isSpecialDay ? "Hari Libur Nasional" : undefined,
        })
      );
    }
  }
  await quotaRepo.save(quotas);
  console.log(`  ✓ Created ${quotas.length} quota records for 90 days`);

  // ─── Test User ───
  const hashedPassword = await bcrypt.hash("Password123", 10);
  const testUser = userRepo.create({
    email: "admin@jejak.app",
    phone: "6281234567890",
    password: hashedPassword,
    fullName: "Admin Jejak",
    roles: ["admin"],
    verificationLevel: 3,
    isActive: true,
    emailVerified: true,
  });
  await userRepo.save(testUser);
  console.log("  ✓ Created test user: admin@jejak.app / Password123");

  // ─── Sample Regular Users ───
  const userPassword = await bcrypt.hash("Password123", 10);
  const sampleUsers = [
    { email: "budi@jejak.app", phone: "6281234567891", fullName: "Budi Santoso", roles: ["user"] },
    { email: "siti@jejak.app", phone: "6281234567892", fullName: "Siti Rahayu", roles: ["user"] },
    { email: "ahmad@jejak.app", phone: "6281234567893", fullName: "Ahmad Fauzi", roles: ["user"] },
    { email: "dewi@jejak.app", phone: "6281234567894", fullName: "Dewi Lestari", roles: ["user"] },
  ];

  const savedUsers: User[] = [];
  for (const u of sampleUsers) {
    const user = userRepo.create({
      ...u,
      password: userPassword,
      verificationLevel: 2,
      isActive: true,
      emailVerified: true,
    });
    const saved = await userRepo.save(user);
    savedUsers.push(saved);
  }
  console.log(`  ✓ Created ${savedUsers.length} sample users`);

  // ─── Sample Registrations ───
  const sampleRegistrations = [
    {
      user: savedUsers[0],
      basecamp: savedBasecamps.find(b => b.checkinQrCode === "BC-GEDE-CIBODAS-001"),
      quotaDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      status: RegistrationStatus.CONFIRMED,
      paymentStatus: PaymentStatus.PAID,
      totalPrice: 45000,
      members: [
        { fullName: "Budi Santoso", nik: "3201011234567890", phone: "6281234567891", isLeader: true, age: 28, gender: "L", identityType: "KTP", identityNumber: "3201011234567890" },
        { fullName: "Ani Santoso", nik: "3201011234567891", phone: "6281234567895", isLeader: false, age: 26, gender: "P", identityType: "KTP", identityNumber: "3201011234567891" },
        { fullName: "Rudi Santoso", nik: "3201011234567892", phone: "6281234567896", isLeader: false, age: 10, gender: "L", identityType: "KK", identityNumber: "3201011234567892" },
      ],
    },
    {
      user: savedUsers[1],
      basecamp: savedBasecamps.find(b => b.checkinQrCode === "BC-MERB-SELO-001"),
      quotaDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      status: RegistrationStatus.CONFIRMED,
      paymentStatus: PaymentStatus.PAID,
      totalPrice: 20000,
      members: [
        { fullName: "Siti Rahayu", nik: "3302021234567890", phone: "6281234567892", isLeader: true, age: 30, gender: "P", identityType: "KTP", identityNumber: "3302021234567890" },
        { fullName: "Joko Rahayu", nik: "3302021234567891", phone: "6281234567897", isLeader: false, age: 32, gender: "L", identityType: "KTP", identityNumber: "3302021234567891" },
      ],
    },
    {
      user: savedUsers[2],
      basecamp: savedBasecamps.find(b => b.checkinQrCode === "BC-BATUR-KINTA-001"),
      quotaDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      status: RegistrationStatus.CONFIRMED,
      paymentStatus: PaymentStatus.PAID,
      totalPrice: 350000,
      members: [
        { fullName: "Ahmad Fauzi", nik: "3103031234567890", phone: "6281234567893", isLeader: true, age: 25, gender: "L", identityType: "KTP", identityNumber: "3103031234567890" },
        { fullName: "Sarah Fauzi", nik: "3103031234567891", phone: "6281234567898", isLeader: false, age: 24, gender: "P", identityType: "KTP", identityNumber: "3103031234567891" },
        { fullName: "Mike Fauzi", nik: "3103031234567892", phone: "6281234567899", isLeader: false, age: 5, gender: "L", identityType: "KK", identityNumber: "3103031234567892" },
        { fullName: "John Doe", nik: null, phone: "6281234567900", isLeader: false, age: 27, gender: "L", identityType: "Paspor", identityNumber: "A1234567" },
      ],
    },
    {
      user: savedUsers[3],
      basecamp: savedBasecamps.find(b => b.checkinQrCode === "BC-RINJ-SEMB-001"),
      quotaDate: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      status: RegistrationStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      totalPrice: 550000,
      members: [
        { fullName: "Dewi Lestari", nik: "3204041234567890", phone: "6281234567894", isLeader: true, age: 29, gender: "P", identityType: "KTP", identityNumber: "3204041234567890" },
      ],
    },
  ];

  for (const regData of sampleRegistrations) {
    if (!regData.basecamp) continue;

    const quotaDate = new Date(regData.quotaDate);
    quotaDate.setHours(0, 0, 0, 0);

    // Reserve quota
    const available = await quotaRepo.findOne({
      where: { basecampId: regData.basecamp.id, date: quotaDate },
    });
    if (available) {
      available.reservedQuota += regData.members.length;
      await quotaRepo.save(available);
    }

    // Create registration WITHOUT members first
    const registration = registrationRepo.create({
      userId: regData.user.id,
      user: regData.user,
      basecampId: regData.basecamp.id,
      basecamp: regData.basecamp,
      quotaDate: regData.quotaDate,
      status: regData.status,
      paymentStatus: regData.paymentStatus,
      totalPrice: regData.totalPrice,
      paymentId: regData.paymentStatus === PaymentStatus.PAID ? `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}` : undefined,
      paymentMethod: regData.paymentStatus === PaymentStatus.PAID ? "virtual_account" : undefined,
      qrCode: `REG-${regData.basecamp.id.substring(0, 8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
      eSimaksiNumber: regData.status === RegistrationStatus.CONFIRMED ? `ESIMAKSI-${regData.basecamp.checkinQrCode.split('-')[1]}-${Date.now().toString(36).toUpperCase()}` : undefined,
    });

    const savedReg = await registrationRepo.save(registration);

    // Create members separately and associate with registration
    for (const [idx, m] of regData.members.entries()) {
      const member = memberRepo.create({
        fullName: m.fullName,
        nik: m.nik,
        phone: m.phone,
        isLeader: idx === 0,
        registrationId: savedReg.id,
        age: m.age,
        gender: m.gender,
        identityType: m.identityType,
        identityNumber: m.identityNumber,
        emergencyContact: { name: "Keluarga", relationship: "Suami/Istri", phone: "628111111111" },
        medicalInfo: { conditions: [], allergies: [], medications: [], bloodType: "O+" },
        documents: { ktp: m.nik ? "ktp_url" : undefined, suratSehat: "surat_sehat_url" },
      });
      await memberRepo.save(member);
    }
  }
  console.log(`  ✓ Created ${sampleRegistrations.length} sample registrations`);

  await app.close();
  console.log("\n✅ Seed complete! Backend is ready.");
  console.log("   Login: admin@jejak.app / Password123");
  console.log("   API:   http://localhost:4000/api/v1");
  console.log("   Docs:  http://localhost:4000/api/docs");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});