import { apiClient } from '../services/api-client';

export interface Basecamp {
  id: string;
  name: string;
  elevation: number;
  lat: number;
  lng: number;
  facilities: string[];
  notes?: string;
}

export interface MountainRoute {
  id: string;
  name: string;
  duration: string;
  distanceKm: number;
  elevationGainM: number;
  waypoints: string[];
  caution?: string;
}

export interface Mountain {
  id: string;
  name: string;
  region: string;
  island: string;
  elevation: number;
  difficulty: number;
  lat: number;
  lng: number;
  manager: string;
  summary: string;
  permitNote: string;
  routes: MountainRoute[];
  basecamps: Basecamp[];
}

export const MOUNTAIN_REGIONS = [
  'Semua',
  'Jawa',
  'Sumatra',
  'Nusa Tenggara',
  'Bali',
  'Sulawesi',
  'Papua',
] as const;

// Offline reference catalog of major Indonesian hiking mountains.
// Elevations and coordinates are approximate geographic references; live trail
// status, quotas, and weather require an active backend/BMKG connection.
export const MOUNTAINS_CATALOG: Mountain[] = [
  {
    id: 'gede',
    name: 'Gunung Gede',
    region: 'Jawa Barat',
    island: 'Jawa',
    elevation: 2958,
    difficulty: 6,
    lat: -6.789,
    lng: 106.983,
    manager: 'BBTN Gunung Gede Pangrango',
    summary:
      'Jalur hutan hujan pegunungan di kawasan konservasi dengan savana Alun-Alun Suryakencana sebelum puncak.',
    permitNote: 'Wajib booking SIMAKSI daring melalui pengelola taman nasional.',
    routes: [
      {
        id: 'gede-cibodas',
        name: 'Via Cibodas',
        duration: '7-9 jam',
        distanceKm: 9.8,
        elevationGainM: 1558,
        waypoints: ['Cibodas', 'Telaga Biru', 'Air Panas', 'Kandang Badak', 'Puncak Gede'],
        caution: 'Lintasan air panas licin saat hujan; waspadai kabut di Kandang Badak.',
      },
      {
        id: 'gede-putri',
        name: 'Via Gunung Putri',
        duration: '6-8 jam',
        distanceKm: 7.4,
        elevationGainM: 1500,
        waypoints: ['Gunung Putri', 'Tanah Merah', 'Lawang Seketeng', 'Suryakencana', 'Puncak Gede'],
        caution: 'Tanjakan curam sejak awal jalur dengan minim sumber air.',
      },
    ],
    basecamps: [
      {
        id: 'bc-cibodas',
        name: 'Basecamp Cibodas',
        elevation: 1400,
        lat: -6.742,
        lng: 106.994,
        facilities: ['Parkir', 'Toilet', 'Warung', 'Pos Pendaftaran'],
      },
      {
        id: 'bc-putri',
        name: 'Basecamp Gunung Putri',
        elevation: 1458,
        lat: -6.764,
        lng: 107.018,
        facilities: ['Parkir', 'Toilet', 'Homestay', 'Pos Pendaftaran'],
      },
    ],
  },
  {
    id: 'rinjani',
    name: 'Gunung Rinjani',
    region: 'Nusa Tenggara Barat',
    island: 'Nusa Tenggara',
    elevation: 3726,
    difficulty: 8,
    lat: -8.411,
    lng: 116.457,
    manager: 'TN Gunung Rinjani',
    summary:
      'Stratovolkano tertinggi kedua di Indonesia dengan kaldera Danau Segara Anak dan punggungan terbuka menuju puncak.',
    permitNote: 'Wajib reservasi e-Rinjani, asuransi, dan pengecekan logistik di pintu masuk.',
    routes: [
      {
        id: 'rinjani-sembalun',
        name: 'Via Sembalun',
        duration: '2-3 hari',
        distanceKm: 19.5,
        elevationGainM: 2576,
        waypoints: ['Sembalun', 'Pos 1', 'Pos 2', 'Pos 3', 'Pelawangan Sembalun', 'Puncak Rinjani'],
        caution: 'Jalur summit berpasir dan terpapar angin kencang.',
      },
      {
        id: 'rinjani-senaru',
        name: 'Via Senaru',
        duration: '2 hari',
        distanceKm: 14.0,
        elevationGainM: 2040,
        waypoints: ['Senaru', 'Pos 1', 'Pos 2 Montong Satas', 'Pos 3 Mondokan Lolak', 'Pelawangan Senaru'],
        caution: 'Rute panjang menanjak melalui hutan rapat.',
      },
    ],
    basecamps: [
      {
        id: 'bc-sembalun',
        name: 'Pintu Masuk Sembalun',
        elevation: 1150,
        lat: -8.366,
        lng: 116.535,
        facilities: ['Homestay', 'Warung', 'Parkir', 'Sewa Gear', 'Pos Registrasi'],
      },
      {
        id: 'bc-senaru',
        name: 'Pintu Masuk Senaru',
        elevation: 601,
        lat: -8.301,
        lng: 116.408,
        facilities: ['Homestay', 'Warung', 'Air Bersih', 'Pos Registrasi'],
      },
    ],
  },
  {
    id: 'merbabu',
    name: 'Gunung Merbabu',
    region: 'Jawa Tengah',
    island: 'Jawa',
    elevation: 3145,
    difficulty: 5,
    lat: -7.455,
    lng: 110.44,
    manager: 'BTNGM Gunung Merbabu',
    summary:
      'Terkenal dengan padang sabana luas dan punggungan terbuka yang menghadap langsung ke Gunung Merapi.',
    permitNote: 'Pendaftaran wajib secara daring melalui sistem booking BTNGM.',
    routes: [
      {
        id: 'merbabu-selo',
        name: 'Via Selo',
        duration: '6-8 jam',
        distanceKm: 5.7,
        elevationGainM: 1320,
        waypoints: ['Selo', 'Pos 1 Dok Malang', 'Pos 2 Pandean', 'Pos 3 Batu Tulis', 'Sabana 1', 'Sabana 2', 'Kenteng Songo'],
        caution: 'Minim sumber air di jalur atas; bawa cadangan air cukup.',
      },
      {
        id: 'merbabu-suwanting',
        name: 'Via Suwanting',
        duration: '6-8 jam',
        distanceKm: 5.2,
        elevationGainM: 1700,
        waypoints: ['Suwanting', 'Pos 1 Lembah Lempong', 'Pos 2', 'Pos 3 Dampo Awang', 'Kenteng Songo'],
        caution: 'Gradien tanjakan curam terutama setelah Pos 1.',
      },
    ],
    basecamps: [
      {
        id: 'bc-selo',
        name: 'Basecamp Selo',
        elevation: 1825,
        lat: -7.498,
        lng: 110.453,
        facilities: ['Homestay', 'Warung', 'Parkir', 'Sewa Gear', 'Pos Piket'],
      },
      {
        id: 'bc-suwanting',
        name: 'Basecamp Suwanting',
        elevation: 1410,
        lat: -7.482,
        lng: 110.391,
        facilities: ['Parkir', 'Toilet', 'Warung', 'Pos Piket'],
      },
    ],
  },
  {
    id: 'semeru',
    name: 'Gunung Semeru',
    region: 'Jawa Timur',
    island: 'Jawa',
    elevation: 3676,
    difficulty: 9,
    lat: -8.108,
    lng: 112.922,
    manager: 'BBTN Bromo Tengger Semeru',
    summary:
      'Puncak tertinggi di Pulau Jawa (Mahameru). Selalu periksa status aktivitas vulkanik dan batas aman resmi sebelum berangkat.',
    permitNote: 'Wajib booking daring TNBTS dan surat keterangan sehat. Cek batas pendakian aktif.',
    routes: [
      {
        id: 'semeru-ranupani',
        name: 'Via Ranu Pani',
        duration: '2-3 hari',
        distanceKm: 18.0,
        elevationGainM: 1476,
        waypoints: ['Ranu Pani', 'Landengan Dowo', 'Watu Rejeng', 'Ranu Kumbolo', 'Kalimati'],
        caution: 'Gunung api aktif; patuhi rekomendasi PVMBG dan petugas TNBTS.',
      },
    ],
    basecamps: [
      {
        id: 'bc-ranupani',
        name: 'Pos Ranu Pani',
        elevation: 2200,
        lat: -8.015,
        lng: 112.948,
        facilities: ['Homestay', 'Warung', 'Pos Registrasi', 'Toilet', 'Air Bersih'],
      },
    ],
  },
  {
    id: 'kerinci',
    name: 'Gunung Kerinci',
    region: 'Jambi dan Sumbar',
    island: 'Sumatra',
    elevation: 3805,
    difficulty: 8,
    lat: -1.697,
    lng: 101.264,
    manager: 'BBTN Kerinci Seblat',
    summary:
      'Gunung berapi tertinggi di Indonesia yang berada di gugusan Bukit Barisan dengan ekosistem hutan tropis rapat.',
    permitNote: 'Registrasi SIMAKSI di pos Kersik Tuo dengan pemeriksaan perlengkapan.',
    routes: [
      {
        id: 'kerinci-kersiktuo',
        name: 'Via Kersik Tuo',
        duration: '2 hari',
        distanceKm: 11.2,
        elevationGainM: 2100,
        waypoints: ['Pintu Rimba', 'Pos 1', 'Pos 2', 'Pos 3', 'Shelter 1', 'Shelter 2', 'Shelter 3', 'Puncak Indrapura'],
        caution: 'Jalur akar berlumpur dan curah hujan tinggi sepanjang tahun.',
      },
    ],
    basecamps: [
      {
        id: 'bc-kersiktuo',
        name: 'Basecamp Kersik Tuo',
        elevation: 1600,
        lat: -1.752,
        lng: 101.267,
        facilities: ['Homestay', 'Warung', 'Pos Piket', 'Air Bersih'],
      },
    ],
  },
  {
    id: 'slamet',
    name: 'Gunung Slamet',
    region: 'Jawa Tengah',
    island: 'Jawa',
    elevation: 3428,
    difficulty: 7,
    lat: -7.242,
    lng: 109.208,
    manager: 'Perhutani KPH setempat',
    summary:
      'Gunung tunggal tertinggi di Jawa Tengah dengan zona batuan lepas vulkanik pada segmen Plawangan menuju puncak.',
    permitNote: 'Registrasi di basecamp resmi jalur yang dipilih beserta kartu identitas.',
    routes: [
      {
        id: 'slamet-bambangan',
        name: 'Via Bambangan',
        duration: '7-9 jam',
        distanceKm: 8.2,
        elevationGainM: 1930,
        waypoints: ['Bambangan', 'Pos 1 Pondok Gembirung', 'Pos 3 Pondok Cemara', 'Pos 5 Samhyang Rangkah', 'Pos 9 Plawangan', 'Puncak'],
        caution: 'Area atas batas vegetasi berbatu lepas dan berangin kencang.',
      },
    ],
    basecamps: [
      {
        id: 'bc-bambangan',
        name: 'Basecamp Bambangan',
        elevation: 1500,
        lat: -7.224,
        lng: 109.266,
        facilities: ['Parkir', 'Toilet', 'Warung', 'Mushola', 'Pos Piket'],
      },
    ],
  },
  {
    id: 'lawu',
    name: 'Gunung Lawu',
    region: 'Jateng dan Jatim',
    island: 'Jawa',
    elevation: 3265,
    difficulty: 5,
    lat: -7.625,
    lng: 111.192,
    manager: 'Perhutani dan Relawan Jalur',
    summary:
      'Berada di perbatasan Jawa Tengah dan Jawa Timur dengan jalur batu tertata serta situs sejarah di dekat puncak.',
    permitNote: 'Registrasi tiket masuk dan pendataan rombongan di pos basecamp.',
    routes: [
      {
        id: 'lawu-cemorosewu',
        name: 'Via Cemoro Sewu',
        duration: '6-8 jam',
        distanceKm: 6.5,
        elevationGainM: 1410,
        waypoints: ['Cemoro Sewu', 'Pos 1 Pangkuan', 'Pos 2 Watu Jago', 'Pos 3 Watu Gede', 'Sendang Drajat', 'Hargo Dumilah'],
        caution: 'Tangga batu panjang cukup menguras lutut saat turun.',
      },
      {
        id: 'lawu-cetho',
        name: 'Via Candi Cetho',
        duration: '7-9 jam',
        distanceKm: 9.2,
        elevationGainM: 1790,
        waypoints: ['Candi Cetho', 'Pos 1', 'Pos 3 Cemoro Dowo', 'Pos 5 Bulak Peperangan', 'Gupakan Menjangan', 'Hargo Dumilah'],
        caution: 'Jalur lebih panjang; siapkan headlamp jika turun sore.',
      },
    ],
    basecamps: [
      {
        id: 'bc-cemorosewu',
        name: 'Basecamp Cemoro Sewu',
        elevation: 1855,
        lat: -7.659,
        lng: 111.188,
        facilities: ['Parkir', 'Warung', 'Toilet', 'Pos Piket'],
      },
      {
        id: 'bc-cetho',
        name: 'Basecamp Candi Cetho',
        elevation: 1470,
        lat: -7.596,
        lng: 111.158,
        facilities: ['Parkir', 'Warung', 'Toilet', 'Homestay'],
      },
    ],
  },
  {
    id: 'prau',
    name: 'Gunung Prau',
    region: 'Jawa Tengah',
    island: 'Jawa',
    elevation: 2565,
    difficulty: 3,
    lat: -7.187,
    lng: 109.923,
    manager: 'FKPI Gunung Prau',
    summary:
      'Bukit punggungan luas di kawasan Dataran Tinggi Dieng dengan durasi pendakian singkat yang ramah pemula.',
    permitNote: 'Registrasi langsung di basecamp resmi (Patak Banteng, Dieng, atau Dwarawati).',
    routes: [
      {
        id: 'prau-patakbanteng',
        name: 'Via Patak Banteng',
        duration: '3-4 jam',
        distanceKm: 2.8,
        elevationGainM: 600,
        waypoints: ['Patak Banteng', 'Pos 1', 'Pos 2', 'Pos 3', 'Sunrise Camp'],
        caution: 'Suhu malam di dataran tinggi bisa turun tajam saat musim kemarau.',
      },
    ],
    basecamps: [
      {
        id: 'bc-patakbanteng',
        name: 'Basecamp Patak Banteng',
        elevation: 1965,
        lat: -7.222,
        lng: 109.927,
        facilities: ['Parkir', 'Toilet', 'Warung', 'Homestay', 'Pos Piket'],
      },
    ],
  },
  {
    id: 'agung',
    name: 'Gunung Agung',
    region: 'Bali',
    island: 'Bali',
    elevation: 3031,
    difficulty: 8,
    lat: -8.343,
    lng: 115.508,
    manager: 'Pengelola Lokal dan Pemandu Resmi',
    summary:
      'Titik tertinggi di Pulau Bali dengan lereng vulkanik terjal dan nilai sakral tinggi bagi masyarakat setempat.',
    permitNote: 'Wajib didampingi pemandu lokal resmi dan menghormati jadwal upacara adat.',
    routes: [
      {
        id: 'agung-pasar-agung',
        name: 'Via Pura Pasar Agung',
        duration: '4-6 jam',
        distanceKm: 4.5,
        elevationGainM: 1200,
        waypoints: ['Pura Pasar Agung', 'Pos 1', 'Batas Vegetasi', 'Puncak Selatan'],
        caution: 'Kontur curam dengan kerikil lepas di bagian atas.',
      },
    ],
    basecamps: [
      {
        id: 'bc-pasar-agung',
        name: 'Pos Pura Pasar Agung',
        elevation: 1650,
        lat: -8.367,
        lng: 115.504,
        facilities: ['Parkir', 'Pos Pemandu', 'Warung'],
      },
    ],
  },
  {
    id: 'latimojong',
    name: 'Gunung Latimojong',
    region: 'Sulawesi Selatan',
    island: 'Sulawesi',
    elevation: 3478,
    difficulty: 7,
    lat: -3.385,
    lng: 120.025,
    manager: 'Pengelola Desa Karangan',
    summary:
      'Puncak Rantemario adalah titik tertinggi di Pulau Sulawesi dengan rangkaian pos hutan lumut dan aliran sungai.',
    permitNote: 'Lapor diri di pos registrasi Desa Karangan, Kabupaten Enrekang.',
    routes: [
      {
        id: 'latimojong-karangan',
        name: 'Via Karangan',
        duration: '2 hari',
        distanceKm: 10.5,
        elevationGainM: 2050,
        waypoints: ['Desa Karangan', 'Pos 2', 'Pos 5 Soloh Tama', 'Pos 7 Kolong Buntu', 'Puncak Rantemario'],
        caution: 'Beberapa jalur basah dan lembap sepanjang hari.',
      },
    ],
    basecamps: [
      {
        id: 'bc-karangan',
        name: 'Pos Desa Karangan',
        elevation: 1430,
        lat: -3.412,
        lng: 119.972,
        facilities: ['Homestay', 'Warung', 'Pos Registrasi'],
      },
    ],
  },
];

export const getMountainById = (id?: string): Mountain | undefined =>
  MOUNTAINS_CATALOG.find((m) => m.id === id);

export const formatCoords = (lat: number, lng: number): string =>
  `${lat.toFixed(3)}, ${lng.toFixed(3)}`;

export const formatElevationMdpl = (elevation: number): string =>
  `${elevation.toLocaleString('id-ID')} mdpl`;

export interface MountainFetchResult {
  mountains: Mountain[];
  source: 'api' | 'catalog';
}

const normalizeApiMountain = (raw: any, index: number): Mountain | null => {
  if (!raw || typeof raw.name !== 'string') return null;
  const lat = Number(raw.lat ?? raw.latitude);
  const lng = Number(raw.lng ?? raw.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const region = String(raw.region ?? raw.province ?? 'Indonesia');
  const islandMatch = MOUNTAIN_REGIONS.find(
    (r) => r !== 'Semua' && region.toLowerCase().includes(r.toLowerCase()),
  );
  return {
    id: String(raw.id ?? `m-${index}`),
    name: raw.name,
    region,
    island: islandMatch ?? 'Jawa',
    elevation: Number(raw.elevation ?? raw.height ?? 0) || 0,
    difficulty: Math.max(1, Math.min(10, Number(raw.difficulty ?? 5) || 5)),
    lat,
    lng,
    manager: String(raw.manager ?? 'Pengelola Jalur Resmi'),
    summary: String(raw.description ?? raw.summary ?? ''),
    permitNote: String(
      raw.permitNote ?? 'Periksa syarat perizinan dan kuota di pengelola resmi.',
    ),
    routes: Array.isArray(raw.routes)
      ? raw.routes.map((rt: any, i: number) => ({
          id: String(rt.id ?? `rt-${i}`),
          name: String(rt.name ?? `Jalur ${i + 1}`),
          duration: String(rt.duration ?? '-'),
          distanceKm: Number(rt.distanceKm ?? rt.distance ?? 0) || 0,
          elevationGainM: Number(rt.elevationGainM ?? rt.elevationGain ?? 0) || 0,
          waypoints: Array.isArray(rt.waypoints) ? rt.waypoints.map(String) : [],
          caution: rt.caution ? String(rt.caution) : undefined,
        }))
      : [],
    basecamps: Array.isArray(raw.basecamps)
      ? raw.basecamps.map((bc: any, i: number) => ({
          id: String(bc.id ?? `bc-${i}`),
          name: String(bc.name ?? `Basecamp ${i + 1}`),
          elevation: Number(bc.elevation ?? 0) || 0,
          lat: Number(bc.lat ?? bc.latitude ?? lat),
          lng: Number(bc.lng ?? bc.longitude ?? lng),
          facilities: Array.isArray(bc.facilities) ? bc.facilities.map(String) : [],
        }))
      : [],
  };
};

export async function fetchMountains(): Promise<MountainFetchResult> {
  try {
    const res = await apiClient.get('/mountains', { timeout: 3500 });
    const rawList = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.data)
        ? res.data.data
        : [];
    const parsed = rawList
      .map(normalizeApiMountain)
      .filter((m: Mountain | null): m is Mountain => m !== null);
    if (parsed.length > 0) {
      return { mountains: parsed, source: 'api' };
    }
  } catch {
    // Fall back gracefully to offline geographic reference catalog.
  }
  return { mountains: MOUNTAINS_CATALOG, source: 'catalog' };
}
