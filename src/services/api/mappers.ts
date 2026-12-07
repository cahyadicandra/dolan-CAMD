/**
 * Penerjemah bentuk data Dolan-cms (src/types/api.ts) ke bentuk yang dipakai layar
 * (src/types/speed.ts). Layar tidak perlu tahu nama field berbahasa Indonesia dari API.
 */
import type {
  HurufOpsi,
  PemainSesi,
  PeringkatItem,
  SesiGame,
  SocketEvents,
  StatusSesi,
  TemplateGame,
} from '../../types/api';
import type { AnswerOption, LiveQuestion, Player, Room, RoomMode, RoomStatus } from '../../types/speed';
import { ambilMaskot, WARNA_MASKOT } from '../../utils/maskot';
import { hurufUntukTipe, opsiUntukTipe } from '../../utils/soal';
import { getServerClockOffsetMs } from './http';

export const NAMA_TEMPLATE: Record<TemplateGame, string> = {
  speed_clash: 'Speed Clash',
  territory_grid: 'Territory Grid',
  coin_wager: 'Coin Wager',
};

export function formatKodeRuang(kode: string) {
  return kode.length === 6 ? `${kode.slice(0, 3)} ${kode.slice(3)}` : kode;
}

export function modeDariTemplate(template: TemplateGame): RoomMode {
  return template === 'territory_grid' ? 'territory' : 'speed';
}

const STATUS: Record<StatusSesi, RoomStatus> = {
  siap: 'lobby',
  berjalan: 'question',
  selesai: 'finished',
};

export function sesiKeRoom(sesi: SesiGame): Room {
  return {
    code: formatKodeRuang(sesi.kodeRuang),
    mode: modeDariTemplate(sesi.template),
    title: `${NAMA_TEMPLATE[sesi.template]} ${sesi.mapel.nama} · ${sesi.bab.nama}`,
    subject: sesi.mapel.nama,
    chapter: sesi.bab.nama,
    teacherName: sesi.guru?.nama ?? sesi.kelas.nama,
    status: STATUS[sesi.status],
    playerCount: sesi.pemain.length,
    sesiId: sesi.id,
    template: sesi.template,
  };
}

export function warnaUntuk(maskot: string | undefined | null, nama: string) {
  return WARNA_MASKOT[ambilMaskot(maskot, nama).warna];
}

export function pemainKePlayer(p: PemainSesi): Player {
  return {
    id: String(p.siswaId),
    nickname: p.nama,
    avatarColor: warnaUntuk(p.maskot, p.nama),
    maskot: p.maskot,
    points: 0,
    connected: true,
    teamId: p.tim,
  };
}

export function peringkatKePlayer(item: PeringkatItem): Player {
  return {
    id: String(item.id),
    nickname: item.nama,
    avatarColor: warnaUntuk(item.maskot, item.nama),
    maskot: item.maskot,
    points: item.skor,
    connected: true,
  };
}

/** `soal:show` -> soal yang ditampilkan di HP (tanpa kunci). */
export function soalShowKeLiveQuestion(p: SocketEvents['soal:show']): LiveQuestion {
  const { soal } = p;
  const opsi = opsiUntukTipe(soal.tipeSoal, soal.opsi);
  const options: AnswerOption[] = hurufUntukTipe(soal.tipeSoal)
    .filter((h) => opsi[h] != null)
    .map((h) => ({ key: h, label: opsi[h] as string }));

  const endsAt = Date.parse(p.endsAt);
  // Gunakan estimasi jam server dari header HTTP `Date` agar tidak instant-expire jika jam HP meleset.
  const serverNow = Date.now() + getServerClockOffsetMs();
  const startedAt = Number.isFinite(endsAt) ? endsAt - p.durasi * 1000 : serverNow;

  return {
    id: String(soal.id),
    index: p.nomor,
    total: p.total,
    question: soal.teks,
    type: soal.tipeSoal,
    durationSeconds: p.durasi,
    options,
    basePoints: 200,
    startedAt,
    serverNow,
  };
}

/** Distribusi jumlah jawaban -> persen per opsi. */
export function distribusiKePersen(d: Partial<Record<HurufOpsi, number>>): Partial<Record<HurufOpsi, number>> {
  const total = Object.values(d).reduce<number>((a, b) => a + (b ?? 0), 0);
  const hasil: Partial<Record<HurufOpsi, number>> = {};
  (Object.keys(d) as HurufOpsi[]).forEach((h) => {
    hasil[h] = total > 0 ? Math.round(((d[h] ?? 0) / total) * 100) : 0;
  });
  return hasil;
}
