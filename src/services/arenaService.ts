import { USE_MOCK } from '../config/env';
import { speedMockScenario } from '../features/speed/mockScenario';
import type { MaskotId } from '../types/api';
import type {
  AnswerSubmitPayload,
  LeaderboardShowPayload,
  LiveAnswerResult,
  LiveQuestion,
  Player,
  Room,
  RoomFinishedPayload,
  RoomJoinPayload,
} from '../types/speed';
import { cmsArenaEngine } from './api/cmsArenaEngine';
import type { ArenaEngine, JoinResult } from './arenaEngine';

/**
 * Pintu masuk alur ASALink Arena untuk layar.
 * - `EXPO_PUBLIC_API_URL` kosong -> simulasi lokal (mock)
 * - terisi -> Dolan-cms (REST + socket.io, docs/API.md)
 */
const engine: ArenaEngine = USE_MOCK ? speedMockScenario : cmsArenaEngine;

export const isMockMode = USE_MOCK;

// Data untuk masuk ulang (rejoin) bila aplikasi tertutup di tengah sesi
export interface SavedSession {
  code: string;
  playerId: string;
  nickname: string;
  maskot?: MaskotId;
  nis?: string;
  savedAt: number;
}

let memorySavedSession: SavedSession | null = null;

export interface ArenaService {
  validateRoomCode(code: string): Promise<{ valid: boolean; normalized: string; reason?: string }>;
  joinRoom(payload: RoomJoinPayload): Promise<JoinResult>;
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
  /** Kode ruang = 6 angka (docs/API.md: `kodeRuang`). */
  async validateRoomCode(code: string) {
    const normalized = code.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(normalized)) {
      return { valid: false, normalized, reason: 'Kode ruang harus 6 digit angka.' };
    }
    return { valid: true, normalized };
  },

  async joinRoom(payload: RoomJoinPayload) {
    const res = await engine.joinRoom(payload);
    if (res.ok) {
      this.saveSession({
        code: payload.code,
        playerId: payload.playerId || `usr-${Date.now()}`,
        nickname: payload.nickname,
        maskot: payload.maskot,
        nis: payload.nis,
        savedAt: Date.now(),
      });
    }
    return res;
  },

  submitAnswer(payload: AnswerSubmitPayload) {
    engine.submitAnswer(payload);
  },

  leaveRoom() {
    this.clearSession();
    engine.leaveRoom();
  },

  on(event: string, handler: (data: any) => void): () => void {
    return engine.on(event, handler);
  },

  off(event: string, handler: (data: any) => void): void {
    engine.off(event, handler);
  },

  saveSession(session: SavedSession) {
    memorySavedSession = session;
  },

  loadSession() {
    if (!memorySavedSession) return null;
    // Sesi dianggap hangus setelah 2 jam
    if (Date.now() - memorySavedSession.savedAt > 2 * 60 * 60 * 1000) {
      memorySavedSession = null;
      return null;
    }
    return memorySavedSession;
  },

  clearSession() {
    memorySavedSession = null;
  },
};
