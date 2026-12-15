/**
 * Mesin arena yang tersambung ke DOLAN API (REST polling).
 *
 * Alur:
 *  1. POST /mobile/sesi/gabung { kodeRoom } -> { sesi, peserta }
 *  2. Polling GET /mobile/sesi/:id/status setiap 1.5 detik:
 *       - status 'berlangsung' + soal baru -> emit `question:show` (pindah ke /arena/play)
 *       - tampilJawaban = true + reveal    -> emit `question:result` (pindah ke /arena/result)
 *       - status 'selesai'                 -> emit `room:finished` (pindah ke /arena/finish)
 *  3. submitAnswer -> POST /mobile/sesi/:id/jawab
 */
import type { MobileSesiGabungResponse, MobileSesiStatusResponse } from '../../types/api';
import type {
  AnswerKey,
  AnswerSubmitPayload,
  LiveAnswerResult,
  LiveQuestion,
  Player,
  Room,
  RoomJoinPayload,
} from '../../types/speed';
import { isMaskotId, pilihMaskotAcak } from '../../utils/maskot';
import type { ArenaEngine, JoinResult } from '../arenaEngine';
import { Emitter } from '../arenaEngine';
import { ApiError, http } from './http';
import { distribusiKePersen, formatKodeRuang, warnaUntuk } from './mappers';

const POLL_MS = 1500;

class CmsArenaEngine implements ArenaEngine {
  private bus = new Emitter();
  private room: Room | null = null;
  private me: Player | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  private question: LiveQuestion | null = null;
  private submitted: { key: AnswerSubmitPayload['key']; ms: number } | null = null;
  private resultEmittedForId: string | null = null;
  private finishedEmitted = false;
  private previousRank = 0;
  private currentRank = 0;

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

    this.mulaiPolling(res.sesi.id);
    return { ok: true, room };
  }

  submitAnswer(payload: AnswerSubmitPayload) {
    if (!this.room?.sesiId || !this.question || this.submitted) return;
    this.submitted = { key: payload.key, ms: payload.answeredInMs };
    if (payload.key == null && !payload.isian) return;

    const soalId = Number(payload.questionId);
    const waktuMs = Math.max(0, Math.round(payload.answeredInMs));

    const body: Record<string, unknown> = { soalId, waktuMs };
    if (this.question.isIsian) {
      body.isian = String(payload.isian ?? '').trim();
    } else if (typeof payload.key === 'string') {
      const huruf = payload.key as AnswerKey;
      const opsiId = this.question.apiOpsiIdByKey?.[huruf];
      if (opsiId) body.opsiId = opsiId;
      else body.huruf = huruf;
    }

    http
      .post(`/mobile/sesi/${this.room.sesiId}/jawab`, body)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 409) return;
        this.bus.emit('room:error', {
          reason: 'network',
          message: err instanceof Error ? err.message : 'Gagal mengirim jawaban.',
        });
      });
  }

  leaveRoom() {
    this.reset();
  }

  // ---------- internal ----------

  private mulaiPolling(sesiId: number) {
    const tarik = () => {
      if (!this.room || this.room.sesiId !== sesiId) return;
      http
        .get<MobileSesiStatusResponse>(`/mobile/sesi/${sesiId}/status`)
        .then((res) => this.prosesStatus(res))
        .catch(() => {
          // Abaikan error sementara saat polling
        });
    };
    tarik();
    this.pollTimer = setInterval(tarik, POLL_MS);
  }

  private prosesStatus(res: MobileSesiStatusResponse) {
    if (!this.room || !this.me) return;

    const players: Player[] = res.peserta.map((p) => {
      const isMe = this.me && (String(p.siswaId) === this.me.id || p.nama === this.me.nickname);
      return {
        id: String(p.siswaId),
        nickname: p.nama,
        avatarColor: warnaUntuk(isMe ? this.me?.maskot : null, p.nama),
        maskot: isMe ? this.me?.maskot : undefined,
        points: p.poin,
        connected: true,
        teamId: p.tim,
      };
    });

    const myIdx = players.findIndex((p) => p.id === this.me!.id || p.nickname === this.me!.nickname);
    if (myIdx >= 0) {
      this.previousRank = this.currentRank;
      this.currentRank = myIdx + 1;
      this.me = { ...this.me, id: players[myIdx].id, points: players[myIdx].points, teamId: players[myIdx].teamId };
    }

    this.room = {
      ...this.room,
      playerCount: players.length || 1,
      isSessionActive: res.sesi.status === 'berlangsung',
      status:
        res.sesi.status === 'selesai'
          ? 'finished'
          : res.sesi.status === 'berlangsung'
            ? res.tampilJawaban
              ? 'reveal'
              : 'question'
            : 'lobby',
    };
    this.bus.emit('room:state', { room: this.room, players: players.length ? players : [this.me] });

    if (res.sesi.status === 'selesai' && !this.finishedEmitted) {
      this.finishedEmitted = true;
      this.hentikanPolling();
      const total = res.total || res.ringkasanSaya.dijawab;
      const benar = res.ringkasanSaya.benar;
      this.bus.emit('room:finished', {
        podium: players.slice(0, 3),
        me: this.me,
        summary: {
          correctCount: benar,
          totalQuestions: total,
          accuracyPercent: total > 0 ? Math.round((benar / total) * 100) : 0,
          averageTimeSeconds: Math.round((res.ringkasanSaya.rataMs || 0) / 1000),
          totalPoints: this.me.points,
          rank: this.currentRank,
        },
      });
      return;
    }

    if (res.sesi.status === 'berlangsung' && res.soal) {
      const soalIdStr = String(res.soal.id);
      if (this.question?.id !== soalIdStr) {
        const apiOpsiIdByKey: Partial<Record<AnswerKey, number>> = {};
        const options = res.soal.opsi.map((o) => {
          apiOpsiIdByKey[o.huruf] = o.id;
          return { key: o.huruf, label: o.teks };
        });

        const liveQ: LiveQuestion = {
          id: soalIdStr,
          index: res.indeks + 1,
          total: res.total,
          question: res.soal.teks,
          type: res.soal.tipe === 'benar_salah' ? 'benar_salah' : 'pilihan_ganda',
          levelBloom: res.soal.bloom,
          durationSeconds: res.soal.durasiDetik,
          options,
          basePoints: 20,
          startedAt: res.mulaiSoalAt,
          serverNow: res.serverNow,
          isIsian: res.soal.tipe === 'isian',
          apiOpsiIdByKey,
        };
        this.question = liveQ;
        this.submitted = res.sudahDijawab ? { key: null, ms: 0 } : null;
        this.resultEmittedForId = null;
        this.bus.emit('question:show', liveQ);
      }

      if (res.tampilJawaban && res.reveal && this.resultEmittedForId !== soalIdStr) {
        this.resultEmittedForId = soalIdStr;
        const rev = res.reveal;
        const result: LiveAnswerResult = {
          questionId: soalIdStr,
          selectedKey: (rev.pilihanSaya as AnswerKey | null) ?? (this.submitted?.key as AnswerKey | null) ?? null,
          isCorrect: rev.benar,
          correctKey: rev.kunciHuruf ?? 'A',
          correctKeyText: rev.kunciTeks,
          earnedPoints: rev.poin,
          timeSpentSeconds: Math.max(1, Math.round((this.submitted?.ms ?? 1000) / 1000)),
          totalPoints: this.me.points,
          currentRank: this.currentRank,
          previousRank: this.previousRank,
          explanation: rev.pembahasan ?? '',
          classStats: distribusiKePersen(rev.distribusi),
        };
        this.bus.emit('question:result', result);
      }
    }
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

  private hentikanPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private reset() {
    this.hentikanPolling();
    this.room = null;
    this.me = null;
    this.question = null;
    this.submitted = null;
    this.resultEmittedForId = null;
    this.finishedEmitted = false;
    this.previousRank = 0;
    this.currentRank = 0;
  }
}

export const cmsArenaEngine = new CmsArenaEngine();
