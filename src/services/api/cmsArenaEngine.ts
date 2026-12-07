/**
 * Mesin arena yang tersambung ke Dolan-cms (docs/API.md v0.7).
 *
 * Alur:
 *  1. POST /sesi/join { kodeRuang, maskot } + token akun -> { token, sesi, siswa }
 *  2. socket io(url, { auth: { token } }) lalu emit `siswa:join { sesiId }`
 *  3. Event server diterjemahkan ke event internal app:
 *       sesi:pemain        -> room:state
 *       soal:show          -> question:show
 *       soal:reveal + jawaban:hasil -> question:result
 *       leaderboard:update -> leaderboard:show (setelah layar hasil sempat tampil)
 *       sesi:end           -> room:finished
 *       error              -> room:error
 */
import type { MaskotId, PeringkatItem, SesiGame, SocketEvents } from '../../types/api';
import type {
  AnswerSubmitPayload,
  LiveAnswerResult,
  LiveQuestion,
  Player,
  Room,
  RoomJoinPayload,
} from '../../types/speed';
import { isMaskotId, pilihMaskotAcak } from '../../utils/maskot';
import { bentukJawaban, kunciSebagaiArray } from '../../utils/soal';
import type { ArenaEngine, JoinResult } from '../arenaEngine';
import { Emitter } from '../arenaEngine';
import { ApiError, http } from './http';
import {
  distribusiKePersen,
  pemainKePlayer,
  peringkatKePlayer,
  sesiKeRoom,
  soalShowKeLiveQuestion,
  warnaUntuk,
} from './mappers';
import { connectSocket, disconnectSocket, type DolanSocket } from './socket';

/** Jeda layar hasil sebelum pindah ke papan peringkat (ms). */
const JEDA_HASIL_KE_PERINGKAT = 3500;
/** Batas tunggu `jawaban:hasil` setelah `soal:reveal` (ms). */
const TUNGGU_HASIL = 800;

interface JoinResponseBody {
  token: string;
  sesi: SesiGame;
  siswa: { id: number; nama: string };
}

type Reveal = SocketEvents['soal:reveal'];
type Hasil = SocketEvents['jawaban:hasil'];

class CmsArenaEngine implements ArenaEngine {
  private bus = new Emitter();
  private socket: DolanSocket | null = null;
  private room: Room | null = null;
  private me: Player | null = null;

  private question: LiveQuestion | null = null;
  private submitted: { key: AnswerSubmitPayload['key']; ms: number } | null = null;
  private reveal: Reveal | null = null;
  private hasil: Hasil | null = null;
  private hasilTimer: ReturnType<typeof setTimeout> | null = null;
  private leaderboardTimer: ReturnType<typeof setTimeout> | null = null;
  private resultEmittedAt = 0;
  private resultEmitted = false;

  private rank = 0;
  private previousRank = 0;
  private stats = { benar: 0, dijawab: 0, totalMs: 0 };

  on(event: string, handler: (data: any) => void) {
    return this.bus.on(event, handler);
  }

  off(event: string, handler: (data: any) => void) {
    this.bus.off(event, handler);
  }

  async joinRoom(payload: RoomJoinPayload): Promise<JoinResult> {
    this.reset();
    const kodeRuang = payload.code.replace(/\s+/g, '');
    const maskot: MaskotId = isMaskotId(payload.maskot) ? payload.maskot : pilihMaskotAcak();
    let res: JoinResponseBody;
    try {
      // Usulan v0.8: siswa dikenali dari token akun (Authorization), bukan siswaId/NIS.
      res = await http.post<JoinResponseBody>('/sesi/join', { kodeRuang, maskot });
    } catch (err) {
      return this.gagal(err);
    }

    const room = sesiKeRoom(res.sesi);
    if (room.template !== 'speed_clash') {
      return this.gagal({
        reason: 'unsupported',
        message:
          room.template === 'territory_grid'
            ? 'Mode Territory Grid lewat server belum tersedia di aplikasi ini. Ikuti dari smartboard dulu ya.'
            : 'Mode Coin Wager belum tersedia di aplikasi ini.',
      });
    }

    this.room = room;
    this.me = {
      id: String(res.siswa.id),
      nickname: res.siswa.nama,
      avatarColor: warnaUntuk(maskot, res.siswa.nama),
      maskot,
      points: 0,
      connected: true,
    };

    // token sesi hanya untuk socket; REST tetap memakai token akun siswa
    this.sambungSocket(res.token, res.sesi.id);

    this.bus.emit('room:joined', { room, me: this.me });
    if (res.sesi.pemain?.length) {
      this.bus.emit('room:state', { room, players: res.sesi.pemain.map(pemainKePlayer) });
    }
    return { ok: true, room };
  }

  submitAnswer(payload: AnswerSubmitPayload) {
    if (!this.question || this.submitted || !this.socket) return;
    this.submitted = { key: payload.key, ms: payload.answeredInMs };
    if (payload.key == null) return; // waktu habis: tidak ada yang dikirim
    const opsi = Array.isArray(payload.key)
      ? bentukJawaban('pilihan_ganda_kompleks', payload.key)
      : payload.key;
    this.socket.emit('jawaban:submit', { soalId: Number(payload.questionId), opsi });
  }

  leaveRoom() {
    this.reset();
  }

  // ---------- internal ----------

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

  private sambungSocket(token: string, sesiId: number) {
    const s = connectSocket(token);
    this.socket = s;

    s.on('connect', () => {
      this.bus.emit('connection', 'connected');
      s.emit('siswa:join', { sesiId });
    });

    s.on('connect_error', () => {
      this.bus.emit('connection', 'reconnecting');
    });

    s.on('sesi:pemain', ({ jumlah, pemain }) => {
      if (!this.room) return;
      this.room = { ...this.room, playerCount: jumlah };
      this.bus.emit('room:state', { room: this.room, players: pemain.map(pemainKePlayer) });
    });

    s.on('soal:show', (p) => {
      this.bersihkanTimer();
      this.question = soalShowKeLiveQuestion(p);
      this.submitted = null;
      this.reveal = null;
      this.hasil = null;
      this.resultEmitted = false;
      this.resultEmittedAt = 0;
      if (this.room) this.room = { ...this.room, status: 'question' };
      this.bus.emit('question:show', this.question);
    });

    s.on('soal:reveal', (p) => {
      if (!this.question || String(p.soalId) !== this.question.id || this.resultEmitted) return;
      this.reveal = p;
      if (this.hasil) {
        this.kirimHasil();
      } else {
        if (this.hasilTimer) clearTimeout(this.hasilTimer);
        this.hasilTimer = setTimeout(() => this.kirimHasil(), TUNGGU_HASIL);
      }
    });

    s.on('jawaban:hasil', (p) => {
      if (!this.question || String(p.soalId) !== this.question.id || this.resultEmitted) return;
      this.hasil = p;
      if (this.reveal) this.kirimHasil();
    });

    s.on('leaderboard:update', ({ peringkat }) => {
      this.perbaruiPeringkat(peringkat);
      // Jika hasil belum ter-emit, tunggu penuh agar layar hasil tidak tertimpa langsung
      const sisa = this.resultEmitted
        ? Math.max(0, JEDA_HASIL_KE_PERINGKAT - (Date.now() - this.resultEmittedAt))
        : JEDA_HASIL_KE_PERINGKAT;
      if (this.leaderboardTimer) clearTimeout(this.leaderboardTimer);
      this.leaderboardTimer = setTimeout(() => {
        if (!this.me) return;
        this.bus.emit('leaderboard:show', { top: peringkat.map(peringkatKePlayer), me: this.me });
      }, sisa);
    });

    s.on('sesi:end', ({ peringkat }) => {
      this.bersihkanTimer();
      this.perbaruiPeringkat(peringkat);
      if (!this.me || !this.room) return;
      this.room = { ...this.room, status: 'finished' };
      const total = this.question?.total ?? this.stats.dijawab;
      this.bus.emit('room:finished', {
        podium: peringkat.slice(0, 3).map(peringkatKePlayer),
        me: this.me,
        summary: {
          correctCount: this.stats.benar,
          totalQuestions: total,
          accuracyPercent: total > 0 ? Math.round((this.stats.benar / total) * 100) : 0,
          averageTimeSeconds:
            this.stats.dijawab > 0 ? Math.round(this.stats.totalMs / this.stats.dijawab / 1000) : 0,
          totalPoints: this.me.points,
          rank: this.rank,
        },
      });
    });

    s.on('error', ({ code, message }) => {
      this.bus.emit('room:error', { reason: code, message });
    });

    s.on('disconnect', () => this.bus.emit('connection', 'reconnecting'));
    s.io.on('reconnect_failed', () => {
      this.bus.emit('connection', 'disconnected');
      this.bus.emit('room:error', {
        reason: 'network',
        message: 'Koneksi ke ruang terputus. Coba gabung ulang.',
      });
    });
  }

  private perbaruiPeringkat(peringkat: PeringkatItem[]) {
    if (!this.me) return;
    this.previousRank = this.rank;
    const idx = peringkat.findIndex((p) => String(p.id) === this.me!.id);
    if (idx >= 0) {
      this.rank = idx + 1;
      this.me = { ...this.me, points: peringkat[idx].skor };
    } else {
      this.rank = 0;
    }
  }

  private kirimHasil() {
    if (this.resultEmitted) return;
    if (this.hasilTimer) clearTimeout(this.hasilTimer);
    this.hasilTimer = null;
    const q = this.question;
    const r = this.reveal;
    if (!q || !r || !this.me) return;

    this.resultEmitted = true;
    const h = this.hasil;
    const benar = h?.benar ?? false;
    const poin = h?.poin ?? 0;
    const skorTotal = h?.skorTotal ?? this.me.points;
    const ms = this.submitted?.ms ?? q.durationSeconds * 1000;

    this.me = { ...this.me, points: skorTotal };
    if (this.submitted?.key != null) {
      this.stats.dijawab += 1;
      this.stats.totalMs += ms;
    }
    if (benar) this.stats.benar += 1;

    const result: LiveAnswerResult = {
      questionId: q.id,
      selectedKey: this.submitted?.key ?? null,
      isCorrect: benar,
      correctKey: Array.isArray(r.kunci) ? kunciSebagaiArray(r.kunci) : r.kunci,
      earnedPoints: poin,
      timeSpentSeconds: Math.max(1, Math.round(ms / 1000)),
      totalPoints: skorTotal,
      currentRank: this.rank,
      previousRank: this.previousRank,
      explanation: r.pembahasan,
      classStats: distribusiKePersen(r.distribusi),
    };
    if (this.room) this.room = { ...this.room, status: 'reveal' };
    this.resultEmittedAt = Date.now();
    this.bus.emit('question:result', result);
  }

  private bersihkanTimer() {
    if (this.hasilTimer) clearTimeout(this.hasilTimer);
    if (this.leaderboardTimer) clearTimeout(this.leaderboardTimer);
    this.hasilTimer = null;
    this.leaderboardTimer = null;
  }

  private reset() {
    this.bersihkanTimer();
    disconnectSocket();
    this.socket = null;
    this.room = null;
    this.me = null;
    this.question = null;
    this.submitted = null;
    this.reveal = null;
    this.hasil = null;
    this.resultEmitted = false;
    this.resultEmittedAt = 0;
    this.rank = 0;
    this.previousRank = 0;
    this.stats = { benar: 0, dijawab: 0, totalMs: 0 };
  }
}

export const cmsArenaEngine = new CmsArenaEngine();
