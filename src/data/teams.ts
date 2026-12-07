import { Palette } from '../constants/theme';
import type { TimId } from '../types/api';

export interface ClassTeamMember {
  id: string;
  nama: string;
  isCaptain?: boolean;
  poinMingguIni: number;
  isMe?: boolean;
}

export interface ClassTeam {
  id: TimId;
  nama: string;
  warna: string;
  semboyan: string;
  kapasitas: number;
  poinMingguIni: number;
  rankDelta: number;
  anggota: ClassTeamMember[];
}

/**
 * Daftar 4 tim Rebut Sawah di dalam kelas (A–D).
 * Nama dan warna selaras dengan papan Territory Grid & klasemen tim.
 */
export const CLASS_TEAMS: ClassTeam[] = [
  {
    id: 'A',
    nama: 'Komering',
    warna: Palette.tileA,
    semboyan: 'Cepat rebut petak, jaga lumbung.',
    kapasitas: 8,
    poinMingguIni: 2140,
    rankDelta: 1,
    anggota: [
      { id: 'tm-a1', nama: 'Dimas Pratama', isCaptain: true, poinMingguIni: 420 },
      { id: 'tm-a2', nama: 'Siti Rahma', poinMingguIni: 340 },
      { id: 'tm-a3', nama: 'Budi Santoso', poinMingguIni: 310 },
      { id: 'tm-a4', nama: 'Dewi Lestari', poinMingguIni: 295 },
      { id: 'tm-a5', nama: 'Reza Mahendra', poinMingguIni: 270 },
      { id: 'tm-a6', nama: 'Putri Ayu', poinMingguIni: 260 },
      { id: 'tm-a7', nama: 'Ilham Saputra', poinMingguIni: 245 },
    ],
  },
  {
    id: 'B',
    nama: 'Ogan',
    warna: Palette.tileB,
    semboyan: 'Kompak diskusi sebelum mengunci jawaban.',
    kapasitas: 8,
    poinMingguIni: 1880,
    rankDelta: 0,
    anggota: [
      { id: 'tm-b1', nama: 'Nadia Kusuma', isCaptain: true, poinMingguIni: 380 },
      { id: 'tm-b2', nama: 'Fajar Ramadhan', poinMingguIni: 310 },
      { id: 'tm-b3', nama: 'Intan Permata', poinMingguIni: 285 },
      { id: 'tm-b4', nama: 'Rizky Hidayat', poinMingguIni: 260 },
      { id: 'tm-b5', nama: 'Tia Maharani', poinMingguIni: 235 },
      { id: 'tm-b6', nama: 'Gilang Prakoso', poinMingguIni: 215 },
      { id: 'tm-b7', nama: 'Nabila Azzahra', poinMingguIni: 195 },
    ],
  },
  {
    id: 'C',
    nama: 'Musi',
    warna: Palette.tileC,
    semboyan: 'Alirkan strategi dari tepi ke tengah.',
    kapasitas: 8,
    poinMingguIni: 2060,
    rankDelta: -1,
    anggota: [
      { id: 'tm-c1', nama: 'Bima Sakti', isCaptain: true, poinMingguIni: 400 },
      { id: 'tm-c2', nama: 'Rani Puspita', poinMingguIni: 345 },
      { id: 'tm-c3', nama: 'Hendra Wijaya', poinMingguIni: 315 },
      { id: 'tm-c4', nama: 'Citra Kirana', poinMingguIni: 285 },
      { id: 'tm-c5', nama: 'Arif Nugroho', poinMingguIni: 265 },
      { id: 'tm-c6', nama: 'Lestari Putri', poinMingguIni: 240 },
      { id: 'tm-c7', nama: 'Yoga Pratama', poinMingguIni: 210 },
    ],
  },
  {
    id: 'D',
    nama: 'Lematang',
    warna: Palette.tileD,
    semboyan: 'Tenang membaca soal, tajam memanen poin.',
    kapasitas: 8,
    poinMingguIni: 1720,
    rankDelta: 0,
    anggota: [
      { id: 'tm-d1', nama: 'Alya Putri', isCaptain: true, poinMingguIni: 350 },
      { id: 'tm-d2', nama: 'Bagas Kurniawan', poinMingguIni: 290 },
      { id: 'tm-d3', nama: 'Salsa Bila', poinMingguIni: 265 },
      { id: 'tm-d4', nama: 'Daffa Alfarizi', poinMingguIni: 230 },
      { id: 'tm-d5', nama: 'Vina Oktaviani', poinMingguIni: 215 },
      { id: 'tm-d6', nama: 'Rama Aditya', poinMingguIni: 195 },
      { id: 'tm-d7', nama: 'Kezia Natalia', poinMingguIni: 175 },
    ],
  },
];

export function getTeamById(id: TimId | null | undefined): ClassTeam | null {
  if (!id) return null;
  return CLASS_TEAMS.find((t) => t.id === id) ?? null;
}

/**
 * Mengembalikan daftar anggota tim. Jika siswa aktif berada di tim ini,
 * siswa dimasukkan di posisi teratas setelah kapten dengan tanda `isMe: true`.
 */
export function getTeamMembersWithUser(
  team: ClassTeam,
  user: { nama: string; tim?: TimId | null } | null | undefined,
): ClassTeamMember[] {
  if (!user || user.tim !== team.id) {
    return team.anggota;
  }
  const [captain, ...rest] = team.anggota;
  const me: ClassTeamMember = {
    id: 'me',
    nama: user.nama,
    poinMingguIni: 310,
    isMe: true,
  };
  return captain ? [captain, me, ...rest] : [me, ...rest];
}
