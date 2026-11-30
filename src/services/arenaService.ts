import { MOCK_ARENA_QUESTIONS, MOCK_LIVE_SESSION } from '../data/mockData';
import { LiveSession, QuizQuestion } from '../types';

/**
 * Service layer untuk koneksi ASALink Arena (Smartboard / WebSocket / REST API).
 * Saat ini menggunakan mock data agar alur UI dapat diuji secara lokal.
 */
export const arenaService = {
  async validateRoomCode(code: string): Promise<{ valid: boolean; session?: LiveSession }> {
    const normalized = code.replace(/\s+/g, '');
    if (normalized.length < 4) {
      return { valid: false };
    }
    return {
      valid: true,
      session: {
        ...MOCK_LIVE_SESSION,
        roomCode: code.trim(),
      },
    };
  },

  async fetchQuestions(): Promise<QuizQuestion[]> {
    return MOCK_ARENA_QUESTIONS;
  },
};
