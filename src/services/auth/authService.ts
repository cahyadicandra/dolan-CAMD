/**
 * Akun siswa: daftar sendiri, masuk, lalu gabung kelas dengan kode/QR dari guru.
 * Kontrak REST = usulan v0.8 (docs/INTEGRASI-CMS.md):
 *   POST /siswa/daftar   { nama, email, password } -> { token, akun }
 *   POST /siswa/masuk    { email, password }       -> { token, akun }
 *   GET  /siswa/me                                  -> AkunSiswa
 *   POST /siswa/kelas    { kodeKelas }              -> AkunSiswa (kelas & sekolah terisi)
 *   DELETE /siswa/kelas                             -> AkunSiswa (keluar dari kelas)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { USE_MOCK } from '../../config/env';
import type {
  AkunSiswa,
  AuthSiswaResponse,
  DaftarSiswaBody,
  KelasSiswa,
  MasukSiswaBody,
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

// ---------------------------------------------------------------------------
// Dolan-cms
// ---------------------------------------------------------------------------

const apiAuth: AuthService = {
  async pulihkan() {
    const token = await ambilToken();
    if (!token) return null;
    setAuthToken(token);
    try {
      return await http.get<AkunSiswa>('/siswa/me');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await hapusToken();
      }
      setAuthToken(null);
      return null;
    }
  },
  async daftar(body) {
    const res = await http.post<AuthSiswaResponse>('/siswa/daftar', body);
    await simpanToken(res.token);
    setAuthToken(res.token);
    return res.akun;
  },
  async masuk(body) {
    const res = await http.post<AuthSiswaResponse>('/siswa/masuk', body);
    await simpanToken(res.token);
    setAuthToken(res.token);
    return res.akun;
  },
  async keluar() {
    await hapusToken();
    setAuthToken(null);
  },
  gabungKelas(kodeKelas) {
    return http.post<AkunSiswa>('/siswa/kelas', { kodeKelas: normalisasiKodeKelas(kodeKelas) });
  },
  keluarKelas() {
    return http.delete<AkunSiswa>('/siswa/kelas');
  },
  gabungTim(timId) {
    return http.post<AkunSiswa>('/siswa/tim', { timId });
  },
  keluarTim() {
    return http.delete<AkunSiswa>('/siswa/tim');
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
};

interface MockRecord {
  akun: AkunSiswa;
  /** bukan keamanan sungguhan: hanya agar kata sandi tidak tersimpan apa adanya di mode simulasi */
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

async function akunDariToken(): Promise<{ email: string; db: Record<string, MockRecord> } | null> {
  const token = await ambilToken();
  if (!token?.startsWith('mock:')) return null;
  const email = token.slice(5);
  const db = await bacaMock();
  return db[email] ? { email, db } : null;
}

const jeda = (ms: number) => new Promise((r) => setTimeout(r, ms));

const mockAuth: AuthService = {
  async pulihkan() {
    const hit = await akunDariToken();
    return hit ? hit.db[hit.email].akun : null;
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
  async masuk({ email, password }) {
    await jeda(300);
    const key = email.trim().toLowerCase();
    const rec = (await bacaMock())[key];
    if (!rec || rec.sidik !== sidik(password)) throw new ApiError(401, 'Email atau kata sandi salah.');
    await simpanToken(`mock:${key}`);
    return rec.akun;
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
    const rec = hit.db[hit.email];
    rec.akun = { ...rec.akun, kelas };
    await tulisMock(hit.db);
    return rec.akun;
  },
  async keluarKelas() {
    const hit = await akunDariToken();
    if (!hit) throw new ApiError(401, 'Sesi berakhir. Masuk lagi.');
    const rec = hit.db[hit.email];
    rec.akun = { ...rec.akun, kelas: null, tim: null };
    await tulisMock(hit.db);
    return rec.akun;
  },
  async gabungTim(timId) {
    await jeda(200);
    const hit = await akunDariToken();
    if (!hit) throw new ApiError(401, 'Sesi berakhir. Masuk lagi.');
    const rec = hit.db[hit.email];
    if (!rec.akun.kelas) throw new ApiError(400, 'Gabung ke kelas terlebih dahulu sebelum memilih tim.');
    rec.akun = { ...rec.akun, tim: timId };
    await tulisMock(hit.db);
    return rec.akun;
  },
  async keluarTim() {
    await jeda(200);
    const hit = await akunDariToken();
    if (!hit) throw new ApiError(401, 'Sesi berakhir. Masuk lagi.');
    const rec = hit.db[hit.email];
    rec.akun = { ...rec.akun, tim: null };
    await tulisMock(hit.db);
    return rec.akun;
  },
};

export const authService: AuthService = USE_MOCK ? mockAuth : apiAuth;
