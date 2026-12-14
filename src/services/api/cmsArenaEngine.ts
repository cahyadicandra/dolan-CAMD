/**
 * Mesin arena yang tersambung ke DOLAN API (docs/API.md).
 *
 * Alur v1 (tanpa Socket.io server):
 *  1. POST /mobile/sesi/gabung { kodeRoom } dengan token siswa -> { sesi, peserta }
 *  2. Emit `room:joined` & `room:state` agar layar lobi tampil dan peserta tercatat di server.
 */
import type { MobileSesiGabungResponse } from '../../types/api';
import type { AnswerSubmitPayload, Player, Room, RoomJoinPayload } from '../../types/speed';
import { isMaskotId, pilihMaskotAcak } from '../../utils/maskot';
import type { ArenaEngine, JoinResult } from '../arenaEngine';
import { Emitter } from '../arenaEngine';
import { ApiError, http } from './http';
import { formatKodeRuang, warnaUntuk } from './mappers';

class CmsArenaEngine implements ArenaEngine {
  private bus = new Emitter();
  private room: Room | null = null;
  private me: Player | null = null;

  on(event: string, handler: (data: any) => void) {
    return this.bus.on(event, handler);
  }

  off(event: string, handler: (data: any) => void) {
    this.bus.off(event, handler);
  }

  async joinRoom(payload: RoomJoinPayload): Promise<JoinResult> {
    this.reset();
    const kodeRoom = payload.code.replace(/\s+/g, '');
    const maskot = isMaskotId(payload.maskot) ? payload.maskot : pilihMaskotAcak();

    let res: MobileSesiGabungResponse;
    try {
      res = await http.post<MobileSesiGabungResponse>('/mobile/sesi/gabung', { kodeRoom });
    } catch (err) {
      return this.gagal(err);
    }

    const template = res.sesi.template === 'rebut_sawah' ? 'territory_grid' : 'speed_clash';
    const room: Room = {
      code: formatKodeRuang(res.sesi.kodeRoom),
      mode: res.sesi.template === 'rebut_sawah' ? 'territory' : 'speed',
      title: res.sesi.nama,
      subject: res.sesi.kuisJudul,
      chapter: `${res.sesi.jumlahSoal} soal`,
      teacherName: res.sesi.mode === 'arena' ? 'Mode Arena' : 'Mode Latihan',
      status: res.sesi.status === 'selesai' ? 'finished' : 'lobby',
      playerCount: 1,
      sesiId: res.sesi.id,
      template,
      isSessionActive: res.sesi.status === 'berlangsung',
      isRestOnly: true,
    };

    const nama = payload.nickname || 'Siswa';
    const me: Player = {
      id: payload.playerId || `tim-${res.peserta.tim}`,
      nickname: nama,
      avatarColor: warnaUntuk(maskot, nama),
      maskot,
      points: res.peserta.poin,
      connected: true,
      teamId: res.peserta.tim,
    };

    this.room = room;
    this.me = me;

    this.bus.emit('room:joined', { room: this.room, me: this.me });
    this.bus.emit('room:state', { room: this.room, players: [this.me] });
    return { ok: true, room };
  }

  submitAnswer(_payload: AnswerSubmitPayload) {
    // Versi 1 API memakai navigasi manual di smartboard; submit realtime akan ditambahkan pada tahap E9.
  }

  leaveRoom() {
    this.reset();
  }

  private gagal(err: unknown): JoinResult {
    if (err instanceof ApiError) {
      const reason =
        err.status === 404
          ? 'not_found'
          : err.status === 403
            ? 'not_in_class'
            : err.status === 409
              ? 'started'
              : err.status === 0
                ? 'network'
                : 'unknown';
      const error = { reason, message: err.message };
      this.bus.emit('room:error', error);
      return { ok: false, ...error };
    }
    const e = err as { reason?: string; message?: string };
    const error = { reason: e.reason ?? 'unknown', message: e.message ?? 'Gagal bergabung ke sesi.' };
    this.bus.emit('room:error', error);
    return { ok: false, ...error };
  }

  private reset() {
    this.room = null;
    this.me = null;
  }
}

export const cmsArenaEngine = new CmsArenaEngine();
