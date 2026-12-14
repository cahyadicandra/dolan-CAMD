/**
 * Tipe data sesuai kontrak Dolan-cms `docs/API.md` (v0.7).
 * Jangan ubah bentuk di sini tanpa mengubah API.md juga. Layar memakai tipe UI
 * (src/types/speed.ts) lewat mapper di src/services/api/mappers.ts.
 */

// ---------- Enum ----------

export type TipeSoal = 'pilihan_ganda' | 'benar_salah' | 'pilihan_ganda_kompleks';
export type LevelBloom = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
export type Kesulitan = 'mudah' | 'sedang' | 'sulit';
export type TemplateGame = 'speed_clash' | 'territory_grid' | 'coin_wager';
export type ModeSesi = 'latihan' | 'arena';
export type StatusSesi = 'siap' | 'berjalan' | 'selesai';
export type HurufOpsi = 'A' | 'B' | 'C' | 'D';
export type MaskotId =
  | 'komodo'
  | 'harimau'
  | 'gajah'
  | 'orangutan'
  | 'badak'
  | 'kakaktua'
  | 'penyu'
  | 'rusa';

/** Satu huruf untuk pilihan_ganda / benar_salah, array untuk pilihan_ganda_kompleks. */
export type Kunci = HurufOpsi | HurufOpsi[];

// ---------- Response ----------

export interface ApiSukses<T> {
  data: T;
}

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiList<T> {
  data: T[];
  meta: ApiMeta;
}

export interface ApiErrorBody {
  message: string;
  errors?: Record<string, string>;
}

// ---------- Objek ----------

export interface Kelas {
  id: number;
  nama: string;
  waliKelas?: string;
  jumlahSiswa: number;
}

export interface Siswa {
  id: number;
  kelasId: number;
  nama: string;
  nis: string;
}

export interface Mapel {
  id: number;
  nama: string;
}

export interface Bab {
  id: number;
  mapelId: number;
  nomor: number;
  nama: string;
}

export type OpsiSoal = Partial<Record<HurufOpsi, string>>;

export interface Soal {
  id: number;
  mapelId: number;
  babId: number;
  tipeSoal: TipeSoal;
  levelBloom: LevelBloom;
  kesulitan: Kesulitan;
  durasi: number;
  teks: string;
  opsi: OpsiSoal;
  kunci: Kunci;
  pembahasan: string;
  statusReview?: 'draft' | 'direview';
  createdAt?: string;
}

/** Soal yang dikirim ke siswa/smartboard sebelum jawaban dibuka. */
export type SoalPublik = Omit<Soal, 'kunci' | 'pembahasan'>;

export interface PemainSesi {
  siswaId: number;
  nama: string;
  maskot: MaskotId;
  tim?: string;
  joinedAt?: string;
  /** usulan v0.8: asal pemain (null jika belum punya kelas) */
  asal?: { kelas: string; sekolah: string } | null;
  /** usulan v0.8: true jika pemain bukan anggota kelas sesi */
  tamu?: boolean;
}

export interface SesiGame {
  id: number;
  kelasId: number;
  mapelId: number;
  babId: number;
  kelas: { id: number; nama: string; jumlahSiswa?: number };
  mapel: Mapel;
  bab: { id: number; nama: string };
  template: TemplateGame;
  mode: ModeSesi;
  jumlahSoal: number;
  durasiSoal: number | null;
  kodeRuang: string;
  status: StatusSesi;
  smartboardId: number | null;
  tampilAt: string | null;
  pemain: PemainSesi[];
  createdAt: string;
  selesaiAt: string | null;
  pemenang: { nama: string; skor: number } | null;
  /** Belum ada di API.md v0.7. Diusulkan supaya app bisa menampilkan nama guru. */
  guru?: { id: number; nama: string };
}

// ---------- REST ----------

export interface JoinSesiBody {
  kodeRuang: string;
  siswaId: number;
  maskot: MaskotId;
}

export interface JoinSesiResponse {
  token: string;
  sesi: SesiGame;
  siswa: Siswa;
}

// ---------- Event socket (bagian 4) ----------

export interface PeringkatItem {
  id: number | string;
  nama: string;
  skor: number;
  maskot?: MaskotId;
  /** poin ronde ini (bagian 4 "Alur satu soal" langkah 3) */
  poinRonde?: number;
}

export interface SocketEvents {
  // S→C
  'sesi:pemain': { jumlah: number; pemain: PemainSesi[] };
  'soal:show': { nomor: number; total: number; soal: SoalPublik; durasi: number; endsAt: string };
  'jawaban:ack': { soalId: number; diterima: boolean };
  'soal:reveal': {
    soalId: number;
    kunci: Kunci;
    pembahasan: string;
    distribusi: Partial<Record<HurufOpsi, number>>;
    alasan?: 'semua_menjawab' | 'waktu_habis' | 'host';
  };
  'jawaban:hasil': { soalId: number; benar: boolean; poin: number; skorTotal: number };
  'leaderboard:update': { peringkat: PeringkatItem[] };
  'sesi:end': { peringkat: PeringkatItem[] };
  error: { code: string; message: string };
}

export interface SocketEmits {
  // C→S
  'siswa:join': { sesiId: number };
  'jawaban:submit': { soalId: number; opsi: Kunci; taruhan?: number };
}

// ---------- Akun siswa (usulan v0.8, lihat docs/INTEGRASI-CMS.md) ----------

export interface Sekolah {
  id: number;
  nama: string;
}

/** Kelas yang diikuti siswa, beserta sekolahnya. */
export interface KelasSiswa {
  id: number;
  nama: string;
  sekolah: Sekolah;
  waliKelas?: string;
}

export type TimId = 'A' | 'B' | 'C' | 'D';

/** Akun yang dibuat siswa sendiri. `kelas` kosong sampai siswa memindai QR kelas dari guru. */
export interface AkunSiswa {
  id: number;
  nama: string;
  email: string;
  kelas: KelasSiswa | null;
  /** Tim Rebut Sawah di dalam kelas (`A`–`D`), `null` jika belum bergabung. */
  tim?: TimId | null;
  createdAt: string;
}

export interface AuthSiswaResponse {
  token: string;
  akun: AkunSiswa;
}

export interface DaftarSiswaBody {
  nama: string;
  email: string;
  password: string;
}

export interface MasukSiswaBody {
  kodeKelas: string;
  nis: string;
}

export interface GabungKelasBody {
  kodeKelas: string;
}

// ---------- Kontrak DOLAN Mobile API (/api/mobile/*) ----------

export interface MobileSiswa {
  id: number;
  nama: string;
  kelas: string;
  tim: TimId;
}

export interface MobileMasukResponse {
  token: string;
  siswa: MobileSiswa;
}

export interface MobileSesiBerlangsung {
  id: number;
  nama: string;
  template: 'speed_clash' | 'rebut_sawah';
  mode: ModeSesi;
  kodeRoom: string;
  mulaiAt: string | null;
  kuisJudul: string;
}

export interface MobileStatistik {
  jumlahJawaban: number;
  akurasi: number;
  latihanSelesai: number;
  sesiDiikuti: number;
  poinSesi: number;
}

export interface MobileLatihanTerakhir {
  percobaanId: number;
  kuisId: number;
  kuisJudul: string;
  skor: number | null;
  mulaiAt: string;
  selesaiAt: string | null;
}

export interface MobileBerandaResponse {
  siswa: MobileSiswa;
  sesiBerlangsung: MobileSesiBerlangsung[];
  statistik: MobileStatistik;
  latihanTerakhir: MobileLatihanTerakhir[];
}

export interface MobileSesiGabungResponse {
  sesi: {
    id: number;
    nama: string;
    template: 'speed_clash' | 'rebut_sawah';
    mode: ModeSesi;
    status: 'draf' | 'terjadwal' | 'berlangsung' | 'selesai';
    kodeRoom: string;
    jumlahSoal: number;
    kuisJudul: string;
  };
  peserta: {
    tim: TimId;
    poin: number;
  };
}

export interface MobileLatihanItem {
  id: number;
  judul: string;
  mapel: string;
  bab: string | null;
  kelasSasaran: string | null;
  jumlahSoal: number;
  skorTerakhir: number | null;
}

export interface MobileOpsiItem {
  id: number;
  huruf: HurufOpsi;
  teks: string;
}

export interface MobileSoalItem {
  id: number;
  tipe: 'pilihan_ganda' | 'benar_salah' | 'isian';
  teks: string;
  bloom: LevelBloom;
  durasiDetik: number;
  opsi: MobileOpsiItem[];
}

export interface MobileMulaiLatihanResponse {
  percobaanId: number;
  kuisId: number;
  kuisJudul: string;
  soal: MobileSoalItem[];
}

export interface MobileJawabResponse {
  benar: boolean;
  kunciHuruf: HurufOpsi | null;
  kunciTeks: string;
  pembahasan: string | null;
  poin: number;
  percobaanSelesai: boolean;
}

export interface MobileHasilLatihanResponse {
  percobaanId: number;
  kuisId: number;
  kuisJudul: string;
  skor: number;
  selesai: boolean;
  jumlahSoal: number;
  jumlahDijawab: number;
  jumlahBenar: number;
  akurasi: number;
  akurasiBloom: Partial<Record<LevelBloom, number>>;
  nomorSalah: number[];
  belumDijawab: number[];
}

export interface MobilePeringkatSiswa {
  peringkat: number;
  id: number;
  nama: string;
  tim: TimId;
  poin: number;
  saya: boolean;
}

export interface MobilePeringkatTim {
  peringkat: number;
  tim: TimId;
  poin: number;
  jumlahSiswa: number;
}

export interface MobilePeringkatResponse {
  periode: 'minggu' | 'bulan';
  siswa: MobilePeringkatSiswa[];
  tim: MobilePeringkatTim[];
}

export interface MobileSesiStatusResponse {
  sesi: {
    id: number;
    nama: string;
    template: 'speed_clash' | 'rebut_sawah';
    mode: ModeSesi;
    status: 'draf' | 'terjadwal' | 'berlangsung' | 'selesai';
    kodeRoom: string;
    jumlahSoal: number;
    kuisJudul: string;
  };
  indeks: number;
  total: number;
  tampilJawaban: boolean;
  mulaiSoalAt: number;
  serverNow: number;
  soal: MobileSoalItem | null;
  sudahDijawab: boolean;
  reveal: {
    soalId: number;
    kunciHuruf: HurufOpsi | null;
    kunciTeks: string;
    pembahasan: string | null;
    distribusi: Partial<Record<HurufOpsi, number>>;
    benar: boolean;
    poin: number;
    pilihanSaya: string | null;
  } | null;
  peserta: { siswaId: number; nama: string; tim: TimId; poin: number }[];
  ringkasanSaya: { dijawab: number; benar: number; rataMs: number };
}
