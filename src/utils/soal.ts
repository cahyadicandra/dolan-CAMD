// Port TypeScript dari Dolan-cms client/src/utils/soal.js (Pembuat asli: Cahya).
// Aturan tipe soal & skor sesuai docs/API.md. Ubah di dua tempat sekaligus kalau aturannya berubah.

import type { HurufOpsi, Kunci, OpsiSoal, TipeSoal } from '../types/api';

export const TIPE_SOAL: { value: TipeSoal; label: string; singkat: string; keterangan: string }[] = [
  { value: 'pilihan_ganda', label: 'Pilihan ganda', singkat: 'PG', keterangan: 'Pilih 1 jawaban' },
  { value: 'benar_salah', label: 'Benar / salah', singkat: 'B/S', keterangan: 'Benar atau salah?' },
  {
    value: 'pilihan_ganda_kompleks',
    label: 'Pilih lebih dari satu',
    singkat: 'PGK',
    keterangan: 'Pilih semua jawaban yang benar',
  },
];

export const OPSI_BENAR_SALAH: Record<'A' | 'B', string> = { A: 'Benar', B: 'Salah' };
export const HURUF_OPSI: HurufOpsi[] = ['A', 'B', 'C', 'D'];

export const labelTipe = (tipe: TipeSoal) => TIPE_SOAL.find((t) => t.value === tipe)?.label ?? tipe;
export const keteranganTipe = (tipe: TipeSoal) =>
  TIPE_SOAL.find((t) => t.value === tipe)?.keterangan ?? '';

/** Huruf opsi yang dipakai tipe ini. */
export function hurufUntukTipe(tipe: TipeSoal): HurufOpsi[] {
  return tipe === 'benar_salah' ? ['A', 'B'] : HURUF_OPSI;
}

/** Opsi yang ditampilkan: benar_salah selalu { A: Benar, B: Salah }. */
export function opsiUntukTipe(tipe: TipeSoal, opsi: OpsiSoal): OpsiSoal {
  return tipe === 'benar_salah' ? OPSI_BENAR_SALAH : opsi;
}

/** Kunci dalam bentuk array, apa pun tipenya. */
export function kunciSebagaiArray(kunci: Kunci | null | undefined): HurufOpsi[] {
  if (Array.isArray(kunci)) return kunci;
  return kunci ? [kunci] : [];
}

/** Teks kunci untuk ditampilkan, mis. "B", "A, C", atau "Benar". */
export function teksKunci(tipe: TipeSoal, kunci: Kunci): string {
  if (tipe === 'benar_salah' && !Array.isArray(kunci)) return OPSI_BENAR_SALAH[kunci as 'A' | 'B'] ?? kunci;
  return kunciSebagaiArray(kunci).join(', ');
}

/** Benar jika pilihan sama persis dengan kunci (tanpa nilai sebagian). */
export function isJawabanBenar(kunci: Kunci | null | undefined, pilihan: Kunci | null | undefined): boolean {
  const a = [...kunciSebagaiArray(kunci)].sort().join(',');
  const b = [...kunciSebagaiArray(pilihan)].sort().join(',');
  return a.length > 0 && a === b;
}

/** Bentuk jawaban yang dikirim ke server: huruf tunggal, atau array urut untuk PGK. */
export function bentukJawaban(tipe: TipeSoal, pilihan: HurufOpsi[]): Kunci {
  if (tipe === 'pilihan_ganda_kompleks') return [...pilihan].sort();
  return pilihan[0];
}

/**
 * Poin Speed Clash: benar ? 100 + round(100 × sisaWaktu / durasi) : 0
 * Makin cepat benar, makin besar poinnya.
 */
export function poinKecepatan(benar: boolean, detikJawab: number, durasi: number): number {
  if (!benar || durasi <= 0) return 0;
  const sisa = Math.max(0, durasi - detikJawab);
  return 100 + Math.round((100 * sisa) / durasi);
}
