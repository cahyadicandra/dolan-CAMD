// Port TypeScript dari Dolan-cms client/src/utils/maskot.js (Pembuat asli: Cahya).
// `id` tetap & dipakai di API (POST /sesi/join { maskot }).

import { Palette } from '../constants/theme';
import type { MaskotId } from '../types/api';

export interface Maskot {
  id: MaskotId;
  nama: string;
  emoji: string;
  /** warna petak a–d, sama dengan smartboard */
  warna: 'a' | 'b' | 'c' | 'd';
}

export const MASKOT: Maskot[] = [
  { id: 'komodo', nama: 'Komodo', emoji: '🦎', warna: 'c' },
  { id: 'harimau', nama: 'Harimau', emoji: '🐯', warna: 'b' },
  { id: 'gajah', nama: 'Gajah', emoji: '🐘', warna: 'a' },
  { id: 'orangutan', nama: 'Orangutan', emoji: '🦧', warna: 'd' },
  { id: 'badak', nama: 'Badak', emoji: '🦏', warna: 'a' },
  { id: 'kakaktua', nama: 'Kakaktua', emoji: '🦜', warna: 'c' },
  { id: 'penyu', nama: 'Penyu', emoji: '🐢', warna: 'b' },
  { id: 'rusa', nama: 'Rusa', emoji: '🦌', warna: 'd' },
];

export const WARNA_MASKOT: Record<Maskot['warna'], string> = {
  a: Palette.tileA,
  b: Palette.tileB,
  c: Palette.tileC,
  d: Palette.tileD,
};

const PER_ID = Object.fromEntries(MASKOT.map((m) => [m.id, m])) as Record<MaskotId, Maskot>;

export function isMaskotId(id: unknown): id is MaskotId {
  return typeof id === 'string' && id in PER_ID;
}

/** Maskot berdasarkan id. Tanpa id, pilih maskot tetap dari `cadanganDari` (tidak acak tiap render). */
export function ambilMaskot(id?: string | null, cadanganDari = ''): Maskot {
  if (isMaskotId(id)) return PER_ID[id];
  let h = 0;
  for (const ch of String(cadanganDari)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return MASKOT[h % MASKOT.length];
}

/** Pilih maskot untuk siswa baru, usahakan belum dipakai siswa lain di sesi yang sama. */
export function pilihMaskotAcak(sudahDipakai: string[] = []): MaskotId {
  const bebas = MASKOT.filter((m) => !sudahDipakai.includes(m.id));
  const daftar = bebas.length ? bebas : MASKOT;
  return daftar[Math.floor(Math.random() * daftar.length)].id;
}
