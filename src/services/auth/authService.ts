/**
 * Akun siswa: masuk memakai kode kelas dan NIS yang dibuat guru di dashboard DOLAN.
 * Kontrak REST (docs/API.md):
 *   POST /mobile/masuk   { kodeKelas, nis } -> { token, siswa: { id, nama, kelas, tim } }
 *   GET  /mobile/beranda                    -> { siswa, sesiBerlangsung, statistik, latihanTerakhir }
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { USE_MOCK } from '../../config/env';
import type {
  AkunSiswa,
  DaftarSiswaBody,
  KelasSiswa,
  MasukSiswaBody,
  MobileBerandaResponse,
  MobileMasukResponse,
  MobileSiswa,
  TimId,
} from '../../types/api';
import { ApiError, http, setAuthToken } from '../api/http';
import { ambilToken, hapusToken, simpanToken } from './tokenStore';

export interface AuthService {
  /** Pulihkan sesi dari token tersimpan. null = belum masuk. */
  pulihkan(): Promise<AkunSiswa | null>;
  daftar(body: DaftarSiswaBody): Promise<AkunSiswa>;
  masuk(body: MasukSiswaBody): Promise<AkunSiswa>;
  keluar(): Promise<void>;
  gabungKelas(kodeKelas: string): Promise<AkunSiswa>;
  keluarKelas(): Promise<AkunSiswa>;
  gabungTim(timId: TimId): Promise<AkunSiswa>;
  keluarTim(): Promise<AkunSiswa>;
}

/** Normalisasi kode kelas: huruf besar, tanpa spasi/strip. */
export function normalisasiKodeKelas(kode: string) {
  return kode.toUpperCase().replace(/[\s-]/g, '');
}

function mapMobileSiswaKeAkun(s: MobileSiswa): AkunSiswa {
  return {
    id: s.id,
    nama: s.nama,
    email: '',
    kelas: s.kelas
      ? {
          id: 0,
          nama: s.kelas,
          sekolah: { id: 0, nama: 'SMA Nusantara' },
        }
      : null,
    tim: s.tim ?? null,
    createdAt: '',
  };
}

// ---------------------------------------------------------------------------
// DOLAN API
// ---------------------------------------------------------------------------

const apiAuth: AuthService = {
  async pulihkan() {
    const token = await ambilToken();
    if (!token) return null;
    setAuthToken(token);
    try {
      const beranda = await http.get<MobileBerandaResponse>('/mobile/beranda');
      return mapMobileSiswaKeAkun(beranda.siswa);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await hapusToken();
      }
      setAuthToken(null);
      return null;
    }
  },
  async daftar() {
    throw new ApiError(400, 'Akun siswa dibuat oleh guru. Masuk memakai Kode Kelas dan NIS dari gurumu.');
  },
  async masuk(body) {
    const kodeKelas = body.kodeKelas.trim().toUpperCase();
    const nis = body.nis.trim();
    const res = await http.post<MobileMasukResponse>('/mobile/masuk', { kodeKelas, nis });
    await simpanToken(res.token);
    setAuthToken(res.token);
    return mapMobileSiswaKeAkun(res.siswa);
  },
  async keluar() {
    await hapusToken();
    setAuthToken(null);
  },
  async gabungKelas() {
    const beranda = await http.get<MobileBerandaResponse>('/mobile/beranda');
    return mapMobileSiswaKeAkun(beranda.siswa);
  },
  async keluarKelas() {
    throw new ApiError(400, 'Perubahan kelas dikelola oleh guru di dashboard DOLAN.');
  },
  async gabungTim() {
    throw new ApiError(400, 'Pembagian tim dikelola oleh guru di dashboard DOLAN.');
  },
  async keluarTim() {
    throw new ApiError(400, 'Pembagian tim dikelola oleh guru di dashboard DOLAN.');
  },
};

// ---------------------------------------------------------------------------
// Simulasi (tanpa server). Akun disimpan di perangkat; hanya untuk uji alur.
// ---------------------------------------------------------------------------

const MOCK_KEY = 'dolan.mock.akun';

/** Kelas contoh yang "disiapkan guru di CMS". Kode inilah yang ada di QR kelas. */
export const MOCK_KELAS: Record<string, KelasSiswa> = {
  NSA2PA: {
    id: 1,
    nama: 'XII IPA 2',
    waliKelas: 'Bu Sari',
    sekolah: { id: 1, nama: 'SMA Nusantara' },
  },
  NSAX7M: {
    id: 2,
    nama: 'X MIPA 1',
    waliKelas: 'Pak Dimas',
    sekolah: { id: 1, nama: 'SMA Nusantara' },
  },
  KLS7Q2: {
    id: 3,
    nama: 'XI IPA 2',
    waliKelas: 'Guru Demo',
    sekolah: { id: 1, nama: 'SMA Nusantara' },
  },
};

interface MockRecord {
  akun: AkunSiswa;
  sidik: string;
}

function sidik(teks: string) {
  let h = 2166136261;
  for (let i = 0; i < teks.length; i++) {
    h ^= teks.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16);
}

async function bacaMock(): Promise<Record<string, MockRecord>> {
  try {
    return JSON.parse((await AsyncStorage.getItem(MOCK_KEY)) ?? '{}');
  } catch {
    return {};
  }
}

async function tulisMock(db: Record<string, MockRecord>) {
  await AsyncStorage.setItem(MOCK_KEY, JSON.stringify(db));
}

async function akunDariToken(): Promise<{ key: string; db: Record<string, MockRecord> } | null> {
  const token = await ambilToken();
  if (!token?.startsWith('mock:')) return null;
  const key = token.slice(5);
  const db = await bacaMock();
  return db[key] ? { key, db } : null;
}

const jeda = (ms: number) => new Promise((r) => setTimeout(r, ms));

const mockAuth: AuthService = {
  async pulihkan() {
    const hit = await akunDariToken();
    return hit ? hit.db[hit.key].akun : null;
  },
  async daftar({ nama, email, password }) {
    await jeda(300);
    const key = email.trim().toLowerCase();
    const db = await bacaMock();
    if (db[key]) throw new ApiError(409, 'Email ini sudah terdaftar. Coba masuk.');
    const akun: AkunSiswa = {
      id: Date.now(),
      nama: nama.trim(),
      email: key,
      kelas: null,
      tim: null,
      createdAt: new Date().toISOString(),
    };
    db[key] = { akun, sidik: sidik(password) };
    await tulisMock(db);
    await simpanToken(`mock:${key}`);
    return akun;
  },
  async masuk({ kodeKelas, nis }) {
    await jeda(300);
    const norm = normalisasiKodeKelas(kodeKelas);
    const kelas = MOCK_KELAS[norm];
    if (!kelas || !nis.trim()) {
      throw new ApiError(401, 'Kode kelas atau NIS tidak cocok.');
    }
    const key = `${norm}:${nis.trim()}`;
    const db = await bacaMock();
    const existing = db[key];
    const akun: AkunSiswa = existing?.akun ?? {
      id: 1,
      nama: nis.trim() === '20261040' ? 'Rara Anggraini' : `Siswa ${nis.trim()}`,
      email: '',
      kelas,
      tim: 'A',
      createdAt: new Date().toISOString(),
    };
    db[key] = { akun, sidik: sidik(nis.trim()) };
    await tulisMock(db);
    await simpanToken(`mock:${key}`);
    return akun;
  },
  async keluar() {
    await hapusToken();
  },
  async gabungKelas(kodeKelas) {
    await jeda(300);
    const hit = await akunDariToken();
    if (!hit) throw new ApiError(401, 'Sesi berakhir. Masuk lagi.');
    const kelas = MOCK_KELAS[normalisasiKodeKelas(kodeKelas)];
    if (!kelas) throw new ApiError(404, 'Kode kelas tidak ditemukan. Minta guru menampilkan QR kelas lagi.');
    const rec = hit.db[hit.key];
    rec.akun = { ...rec.akun, kelas };
    await tulisMock(hit.db);
    return rec.akun;
  },
  async keluarKelas() {
    const hit = await akunDariToken();
    if (!hit) throw new ApiError(401, 'Sesi berakhir. Masuk lagi.');
    const rec = hit.db[hit.key];
    rec.akun = { ...rec.akun, kelas: null, tim: null };
    await tulisMock(hit.db);
    return rec.akun;
  },
  async gabungTim(timId) {
    await jeda(200);
    const hit = await akunDariToken();
    if (!hit) throw new ApiError(401, 'Sesi berakhir. Masuk lagi.');
    const rec = hit.db[hit.key];
    if (!rec.akun.kelas) throw new ApiError(400, 'Gabung ke kelas terlebih dahulu sebelum memilih tim.');
    rec.akun = { ...rec.akun, tim: timId };
    await tulisMock(hit.db);
    return rec.akun;
  },
  async keluarTim() {
    await jeda(200);
    const hit = await akunDariToken();
    if (!hit) throw new ApiError(401, 'Sesi berakhir. Masuk lagi.');
    const rec = hit.db[hit.key];
    rec.akun = { ...rec.akun, tim: null };
    await tulisMock(hit.db);
    return rec.akun;
  },
};

export const authService: AuthService = USE_MOCK ? mockAuth : apiAuth;
