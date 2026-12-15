/**
 * Mekanisme latihan mandiri DOLAN (lihat docs/MEKANISME-LATIHAN.md).
 * Fungsi murni tanpa UI, supaya aturan main bisa diuji dan dipakai ulang di server.
 */
import type { LevelBloom } from '../../types/api';
import type { AnswerKey, QuizQuestion } from '../../types';
import { kunciSebagaiArray } from '../../utils/soal';

export type Keyakinan = 'ragu' | 'cukup' | 'yakin';

export const PILIHAN_KEYAKINAN: { value: Keyakinan; label: string }[] = [
  { value: 'ragu', label: 'Ragu' },
  { value: 'cukup', label: 'Cukup yakin' },
  { value: 'yakin', label: 'Yakin' },
];

export type GrupLevel = 'C1–C2' | 'C3' | 'C4–C6';

export function grupLevel(level: LevelBloom | undefined): GrupLevel {
  if (level === 'C3') return 'C3';
  if (level === 'C4' || level === 'C5' || level === 'C6') return 'C4–C6';
  return 'C1–C2';
}

/** Poin dasar per level berpikir: soal yang lebih tinggi levelnya lebih berharga. */
export const POIN_LEVEL: Record<GrupLevel, number> = {
  'C1–C2': 10,
  C3: 15,
  'C4–C6': 20,
};

/** Poin satu soal: 0 jika salah, setengah jika memakai petunjuk. */
export function poinSoal(benar: boolean, level: LevelBloom | undefined, pakaiPetunjuk: boolean): number {
  if (!benar) return 0;
  const dasar = POIN_LEVEL[grupLevel(level)];
  return pakaiPetunjuk ? Math.round(dasar / 2) : dasar;
}

/**
 * Petunjuk = coret satu opsi yang salah. Berlaku untuk soal apa pun dari bank soal tanpa kolom tambahan.
 * Pilihan opsi yang dicoret tetap (bukan acak) supaya sama setiap kali soal dibuka.
 * Tidak tersedia untuk soal 2 opsi (benar/salah) atau jika tidak ada opsi salah tersisa.
 */
export function opsiDicoret(soal: QuizQuestion): AnswerKey | null {
  if (soal.options.length <= 2) return null;
  const kunci = kunciSebagaiArray(soal.correctKey);
  const salah = soal.options.map((o) => o.key).filter((k) => !kunci.includes(k));
  if (salah.length === 0) return null;
  let h = 0;
  for (const ch of soal.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return salah[h % salah.length];
}

export interface JawabanLatihan {
  questionId: string;
  /** nomor urut soal di sesi latihan, mulai 1 */
  nomor: number;
  /** jawaban yang dipilih siswa (untuk payload POST /siswa/latihan/:babId/hasil) */
  opsi?: AnswerKey | AnswerKey[];
  /** teks kunci jawaban untuk soal isian atau tampilan ringkas */
  kunciTeks?: string;
  benar: boolean;
  keyakinan: Keyakinan;
  pakaiPetunjuk: boolean;
  poin: number;
  level?: LevelBloom;
  detik: number;
}

export interface CapaianLevel {
  grup: GrupLevel;
  benar: number;
  total: number;
  persen: number;
}

export interface RingkasanLatihan {
  skor: number;
  benar: number;
  total: number;
  poin: number;
  detik: number;
  perLevel: CapaianLevel[];
  /** nomor soal: yakin tapi salah */
  terlaluYakin: number[];
  /** nomor soal: ragu tapi benar */
  kurangYakin: number[];
  insight: { nada: 'waspada' | 'semangat' | 'pas'; teks: string };
}

const urutanGrup: GrupLevel[] = ['C1–C2', 'C3', 'C4–C6'];

function daftarNomor(nomor: number[]) {
  if (nomor.length <= 1) return `${nomor[0] ?? ''}`;
  return `${nomor.slice(0, -1).join(', ')} dan ${nomor[nomor.length - 1]}`;
}

export function ringkasLatihan(jawaban: JawabanLatihan[]): RingkasanLatihan {
  const total = jawaban.length;
  const benar = jawaban.filter((j) => j.benar).length;

  const perLevel = urutanGrup
    .map((grup) => {
      const isi = jawaban.filter((j) => grupLevel(j.level) === grup);
      const b = isi.filter((j) => j.benar).length;
      return { grup, benar: b, total: isi.length, persen: isi.length ? Math.round((b / isi.length) * 100) : 0 };
    })
    .filter((c) => c.total > 0);

  const terlaluYakin = jawaban.filter((j) => !j.benar && j.keyakinan === 'yakin').map((j) => j.nomor);
  const kurangYakin = jawaban.filter((j) => j.benar && j.keyakinan === 'ragu').map((j) => j.nomor);

  let insight: RingkasanLatihan['insight'];
  if (terlaluYakin.length > 0) {
    insight = {
      nada: 'waspada',
      teks: `Kamu yakin di ${terlaluYakin.length} soal yang ternyata salah. Coba bahas ulang soal nomor ${daftarNomor(terlaluYakin)} sebelum lanjut.`,
    };
  } else if (kurangYakin.length > 0) {
    insight = {
      nada: 'semangat',
      teks: `Kamu ragu di soal nomor ${daftarNomor(kurangYakin)}, padahal jawabanmu benar. Kamu lebih paham dari yang kamu kira.`,
    };
  } else {
    insight = { nada: 'pas', teks: 'Keyakinanmu sejalan dengan hasilnya. Pertahankan cara belajarmu.' };
  }

  return {
    skor: total ? Math.round((benar / total) * 100) : 0,
    benar,
    total,
    poin: jawaban.reduce((a, j) => a + j.poin, 0),
    detik: jawaban.reduce((a, j) => a + j.detik, 0),
    perLevel,
    terlaluYakin,
    kurangYakin,
    insight,
  };
}

export function formatDurasi(detik: number) {
  const m = Math.floor(detik / 60);
  const s = detik % 60;
  return m > 0 ? `${m} mnt ${s} dtk` : `${s} dtk`;
}
