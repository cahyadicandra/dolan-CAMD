import { SPEED_QUESTIONS } from '../../data/speed';
import { warnaUntuk } from '../../services/api/mappers';
import { ambilMaskot } from '../../utils/maskot';
import { isJawabanBenar, poinKecepatan } from '../../utils/soal';
import {
  AnswerSubmitPayload,
  LeaderboardShowPayload,
  LiveAnswerResult,
  LiveQuestion,
  Player,
  Room,
  RoomFinishedPayload,
  RoomJoinPayload,
} from '../../types/speed';

type EventHandler = (data: any) => void;

interface BotPlayer extends Player {
  baseAccuracy: number; // 0..1
}

const INITIAL_BOTS: BotPlayer[] = [
  { id: 'bot-1', nickname: 'Dimas Pratama', maskot: 'harimau', avatarColor: warnaUntuk('harimau', ''), points: 0, connected: true, baseAccuracy: 0.9 },
  { id: 'bot-2', nickname: 'Nadia Kusuma', maskot: 'orangutan', avatarColor: warnaUntuk('orangutan', ''), points: 0, connected: true, baseAccuracy: 0.8 },
  { id: 'bot-3', nickname: 'Bima Sakti', maskot: 'gajah', avatarColor: warnaUntuk('gajah', ''), points: 0, connected: true, baseAccuracy: 0.75 },
  { id: 'bot-4', nickname: 'Alya Putri', maskot: 'penyu', avatarColor: warnaUntuk('penyu', ''), points: 0, connected: true, baseAccuracy: 0.7 },
  { id: 'bot-5', nickname: 'Reza Fauzi', maskot: 'kakaktua', avatarColor: warnaUntuk('kakaktua', ''), points: 0, connected: true, baseAccuracy: 0.65 },
];

export class SpeedMockScenario {
  private listeners: Map<string, Set<EventHandler>> = new Map();
  private timers: ReturnType<typeof setTimeout>[] = [];
  private currentQuestionIdx = 0;
  private currentRoom: Room | null = null;
  private me: Player | null = null;
  private bots: BotPlayer[] = [];
  private activeQuestion: LiveQuestion | null = null;
  private questionAnswered = false;
  private userStats = {
    correctCount: 0,
    totalTimeMs: 0,
    answeredQuestions: 0,
  };

  on(event: string, handler: EventHandler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);
    return () => this.off(event, handler);
  }

  off(event: string, handler: EventHandler) {
    this.listeners.get(event)?.delete(handler);
  }

  emit(event: string, payload: any) {
    this.listeners.get(event)?.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.error(`Error in mock listener for ${event}:`, err);
      }
    });
  }

  private clearAllTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  private addTimer(fn: () => void, ms: number) {
    const timer = setTimeout(fn, ms);
    this.timers.push(timer);
    return timer;
  }

  joinRoom(payload: RoomJoinPayload): Promise<{ ok: true; room: Room } | { ok: false; reason: string; message: string }> {
    this.clearAllTimers();
    const cleanCode = payload.code.replace(/\s+/g, '');

    const isSpeedCode = cleanCode === '482913';
    const isTerritoryCode = cleanCode === '777888' || cleanCode === '555666';

    if (!isSpeedCode && !isTerritoryCode) {
      const error = { reason: 'not_found', message: 'Kode tidak ditemukan. Cek lagi kode di smartboard.' };
      this.emit('room:error', error);
      return Promise.resolve({ ok: false, ...error });
    }

    if (payload.nickname.trim().toLowerCase() === 'admin') {
      const error = { reason: 'name_taken', message: 'Nama sudah dipakai teman, coba nama lain.' };
      this.emit('room:error', error);
      return Promise.resolve({ ok: false, ...error });
    }

    const me: Player = {
      id: payload.playerId || `usr-${Date.now()}`,
      nickname: payload.nickname.trim(),
      maskot: ambilMaskot(payload.maskot, payload.nickname).id,
      avatarColor: warnaUntuk(payload.maskot, payload.nickname),
      points: 0,
      connected: true,
      teamId: isTerritoryCode ? 'team-merah' : undefined,
    };
    this.me = me;

    const mode = isTerritoryCode ? 'territory' : 'speed';
    const room: Room = {
      code: isTerritoryCode ? '777 888' : '482 913',
      mode,
      title: isTerritoryCode ? 'Rebut Sawah · Bab 3 Geometri' : 'Speed Clash Matematika · Bab 3',
      subject: 'Matematika',
      chapter: 'Bab 3',
      teacherName: 'Bu Sari',
      status: 'lobby',
      playerCount: isTerritoryCode ? 24 : 15,
    };
    this.currentRoom = room;

    if (mode === 'territory') {
      // Untuk territory, alur game diserahkan ke Daus (TerritoryContext)
      this.emit('room:joined', { room, me });
      return Promise.resolve({ ok: true, room });
    }

    this.bots = INITIAL_BOTS.map((b) => ({ ...b, points: 0 }));
    this.currentQuestionIdx = 0;
    this.userStats = { correctCount: 0, totalTimeMs: 0, answeredQuestions: 0 };

    this.emit('room:joined', { room, me });

    // Simulasi penambahan pemain di lobby
    this.addTimer(() => {
      if (!this.currentRoom) return;
      this.currentRoom.playerCount = 18;
      this.emit('room:state', {
        room: this.currentRoom,
        players: [me, ...this.bots],
      });
    }, 1500);

    // Mulai soal pertama setelah 3.5 detik di lobby
    this.addTimer(() => {
      this.startNextQuestion();
    }, 3500);

    return Promise.resolve({ ok: true, room });
  }

  private startNextQuestion() {
    if (this.currentQuestionIdx >= SPEED_QUESTIONS.length) {
      this.finishGame();
      return;
    }

    const rawQ = SPEED_QUESTIONS[this.currentQuestionIdx];
    const serverNow = Date.now();
    const liveQ: LiveQuestion = {
      id: rawQ.id,
      index: this.currentQuestionIdx + 1,
      total: SPEED_QUESTIONS.length,
      question: rawQ.question,
      type: rawQ.type,
      durationSeconds: rawQ.durationSeconds,
      options: rawQ.options,
      basePoints: rawQ.basePoints,
      startedAt: serverNow,
      serverNow,
    };

    this.activeQuestion = liveQ;
    this.questionAnswered = false;
    if (this.currentRoom) this.currentRoom.status = 'question';

    this.emit('question:show', liveQ);

    // Timeout jika user tidak menjawab sampai durasi habis
    this.addTimer(() => {
      if (!this.questionAnswered && this.activeQuestion?.id === rawQ.id) {
        this.handleAnswerSubmit({
          questionId: rawQ.id,
          key: null,
          answeredInMs: rawQ.durationSeconds * 1000,
        });
      }
    }, rawQ.durationSeconds * 1000 + 500);
  }

  submitAnswer(payload: AnswerSubmitPayload) {
    if (this.questionAnswered) return;
    this.handleAnswerSubmit(payload);
  }

  private handleAnswerSubmit(payload: AnswerSubmitPayload) {
    this.questionAnswered = true;
    const rawQ = SPEED_QUESTIONS[this.currentQuestionIdx];
    if (!rawQ || !this.me) return;

    const isCorrect = isJawabanBenar(rawQ.correctKey, payload.key);
    const durationMs = rawQ.durationSeconds * 1000;
    const timeSpentMs = Math.min(payload.answeredInMs, durationMs);
    const timeSpentSeconds = Math.max(1, Math.round(timeSpentMs / 1000));

    // Rumus Speed Clash CMS: benar ? 100 + round(100 × sisaWaktu / durasi) : 0
    const earnedPoints = poinKecepatan(isCorrect, timeSpentMs / 1000, rawQ.durationSeconds);

    const previousPoints = this.me.points;
    this.me.points += earnedPoints;

    this.userStats.answeredQuestions += 1;
    if (isCorrect) this.userStats.correctCount += 1;
    this.userStats.totalTimeMs += timeSpentMs;

    // Simulasi bot menjawab
    this.bots.forEach((bot) => {
      const botCorrect = Math.random() < bot.baseAccuracy;
      if (botCorrect) {
        const botRatio = 0.3 + Math.random() * 0.6;
        bot.points += poinKecepatan(true, rawQ.durationSeconds * (1 - botRatio), rawQ.durationSeconds);
      }
    });

    // Urutkan klasemen untuk hitung rank
    const allPlayers = [this.me, ...this.bots].sort((a, b) => b.points - a.points);
    const currentRank = allPlayers.findIndex((p) => p.id === this.me?.id) + 1;
    // Anggap previous rank berdasarkan skor lama
    const prevPlayers = [{ ...this.me, points: previousPoints }, ...this.bots].sort((a, b) => b.points - a.points);
    const previousRank = prevPlayers.findIndex((p) => p.id === this.me?.id) + 1;

    const kunci = Array.isArray(rawQ.correctKey) ? rawQ.correctKey : [rawQ.correctKey];
    const result: LiveAnswerResult = {
      questionId: rawQ.id,
      selectedKey: payload.key,
      isCorrect,
      correctKey: rawQ.correctKey,
      earnedPoints,
      timeSpentSeconds,
      totalPoints: this.me.points,
      currentRank,
      previousRank,
      explanation: rawQ.explanation,
      classStats: Object.fromEntries(
        rawQ.options.map((o) => [o.key, kunci.includes(o.key) ? 60 : Math.round(40 / Math.max(1, rawQ.options.length - 1))]),
      ),
    };

    if (this.currentRoom) this.currentRoom.status = 'reveal';
    this.emit('question:result', result);

    // Setelah 4 detik melihat hasil, tampilkan leaderboard antar-soal selama 3 detik
    this.addTimer(() => {
      if (this.currentRoom) this.currentRoom.status = 'leaderboard';
      const leaderboardPayload: LeaderboardShowPayload = {
        top: allPlayers.slice(0, 5),
        me: this.me!,
      };
      this.emit('leaderboard:show', leaderboardPayload);

      // Setelah 3 detik di leaderboard, lanjut ke soal berikutnya
      this.addTimer(() => {
        this.currentQuestionIdx += 1;
        this.startNextQuestion();
      }, 3000);
    }, 4000);
  }

  private finishGame() {
    if (!this.me || !this.currentRoom) return;
    this.currentRoom.status = 'finished';

    const allPlayers = [this.me, ...this.bots].sort((a, b) => b.points - a.points);
    const finalRank = allPlayers.findIndex((p) => p.id === this.me?.id) + 1;
    const avgTime = this.userStats.answeredQuestions > 0
      ? Math.round(this.userStats.totalTimeMs / this.userStats.answeredQuestions / 1000)
      : 0;

    const finishedPayload: RoomFinishedPayload = {
      podium: allPlayers.slice(0, 3),
      me: this.me,
      summary: {
        correctCount: this.userStats.correctCount,
        totalQuestions: SPEED_QUESTIONS.length,
        accuracyPercent: Math.round((this.userStats.correctCount / SPEED_QUESTIONS.length) * 100),
        averageTimeSeconds: avgTime,
        totalPoints: this.me.points,
        rank: finalRank,
      },
    };

    this.emit('room:finished', finishedPayload);
  }

  leaveRoom() {
    this.clearAllTimers();
    this.currentRoom = null;
    this.me = null;
    this.activeQuestion = null;
    this.questionAnswered = false;
  }
}

export const speedMockScenario = new SpeedMockScenario();
