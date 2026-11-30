import { speedMockScenario } from '../features/speed/mockScenario';
import {
  AnswerKey,
  AnswerSubmitPayload,
  LeaderboardShowPayload,
  LiveAnswerResult,
  LiveQuestion,
  Player,
  Room,
  RoomFinishedPayload,
  RoomJoinPayload,
} from '../types/speed';

// Struktur penyimpanan lokal sederhana untuk rejoin
export interface SavedSession {
  code: string;
  playerId: string;
  nickname: string;
  savedAt: number;
}

let memorySavedSession: SavedSession | null = null;

export interface ArenaService {
  validateRoomCode(code: string): Promise<{ valid: boolean; normalized: string; reason?: string }>;
  joinRoom(payload: RoomJoinPayload): Promise<{ ok: true; room: Room } | { ok: false; reason: string; message: string }>;
  submitAnswer(payload: AnswerSubmitPayload): void;
  leaveRoom(): void;
  on(event: 'room:joined', handler: (data: { room: Room; me: Player }) => void): () => void;
  on(event: 'room:state', handler: (data: { room: Room; players: Player[] }) => void): () => void;
  on(event: 'room:error', handler: (data: { reason: string; message: string }) => void): () => void;
  on(event: 'question:show', handler: (data: LiveQuestion) => void): () => void;
  on(event: 'question:result', handler: (data: LiveAnswerResult) => void): () => void;
  on(event: 'leaderboard:show', handler: (data: LeaderboardShowPayload) => void): () => void;
  on(event: 'room:finished', handler: (data: RoomFinishedPayload) => void): () => void;
  on(event: string, handler: (data: any) => void): () => void;
  off(event: string, handler: (data: any) => void): void;
  saveSession(session: SavedSession): void;
  loadSession(): SavedSession | null;
  clearSession(): void;
}

export const arenaService: ArenaService = {
  /**
   * Validasi awal kode room 6 digit
   */
  async validateRoomCode(code: string): Promise<{ valid: boolean; normalized: string; reason?: string }> {
    const normalized = code.replace(/\s+/g, '');
    if (normalized.length !== 6 || !/^\d{6}$/.test(normalized)) {
      return { valid: false, normalized, reason: 'Kode room harus terdiri dari 6 digit angka.' };
    }
    return { valid: true, normalized };
  },

  /**
   * Bergabung ke room (menggunakan mock engine / socket saat siap)
   */
  async joinRoom(
    payload: RoomJoinPayload
  ): Promise<{ ok: true; room: Room } | { ok: false; reason: string; message: string }> {
    const res = await speedMockScenario.joinRoom(payload);
    if (res.ok) {
      this.saveSession({
        code: payload.code,
        playerId: payload.playerId || `usr-${Date.now()}`,
        nickname: payload.nickname,
        savedAt: Date.now(),
      });
    }
    return res;
  },

  /**
   * Kirim jawaban siswa
   */
  submitAnswer(payload: AnswerSubmitPayload): void {
    speedMockScenario.submitAnswer(payload);
  },

  /**
   * Keluar dari room
   */
  leaveRoom(): void {
    this.clearSession();
    speedMockScenario.leaveRoom();
  },

  /**
   * Event subscriptions (implementasi tunggal yang aman untuk Babel/Metro)
   */
  on(event: string, handler: (data: any) => void): () => void {
    return speedMockScenario.on(event, handler);
  },

  off(event: string, handler: (data: any) => void): void {
    speedMockScenario.off(event, handler);
  },

  /**
   * Pengelolaan sesi untuk fitur rejoin
   */
  saveSession(session: SavedSession): void {
    memorySavedSession = session;
  },

  loadSession(): SavedSession | null {
    if (!memorySavedSession) return null;
    // Anggap sesi hangus jika lebih dari 2 jam
    if (Date.now() - memorySavedSession.savedAt > 2 * 60 * 60 * 1000) {
      memorySavedSession = null;
      return null;
    }
    return memorySavedSession;
  },

  clearSession(): void {
    memorySavedSession = null;
  },
};
