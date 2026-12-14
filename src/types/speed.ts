import type { MaskotId, TemplateGame } from './api';
import type { Answer, AnswerKey, AnswerOption, QuizQuestion, ArenaAnswerResult } from './index';

// Re-export untuk kenyamanan import dari speed
export type { Answer, AnswerKey, AnswerOption, QuizQuestion, ArenaAnswerResult };

export type RoomMode = 'speed' | 'territory';
export type RoomStatus = 'lobby' | 'question' | 'reveal' | 'leaderboard' | 'finished';

export interface Room {
  code: string;
  mode: RoomMode;
  title: string;
  subject: string;
  chapter: string;
  teacherName: string;
  status: RoomStatus;
  playerCount: number;
  /** id sesi di CMS (SesiGame.id); kosong di mode mock */
  sesiId?: number;
  /** template asli dari CMS */
  template?: TemplateGame;
  /** true jika sesi berstatus berlangsung di API saat bergabung */
  isSessionActive?: boolean;
  /** true jika terhubung ke API v1 tanpa Socket.io realtime */
  isRestOnly?: boolean;
}

export interface Player {
  id: string;
  nickname: string;
  avatarColor: string;
  frameId?: string;
  points: number;
  connected: boolean;
  teamId?: string;
  isCaptain?: boolean;
  maskot?: MaskotId;
}

export type LiveQuestion = Omit<QuizQuestion, 'correctKey' | 'explanation'> & {
  startedAt: number;
  serverNow: number;
  isIsian?: boolean;
  apiOpsiIdByKey?: Partial<Record<AnswerKey, number>>;
};

export interface LiveAnswerResult {
  questionId: string;
  selectedKey: Answer | null;
  isCorrect: boolean;
  correctKey: Answer;
  correctKeyText?: string;
  earnedPoints: number;
  timeSpentSeconds: number;
  totalPoints: number;
  currentRank: number;
  previousRank: number;
  explanation: string;
  /** persentase siswa yang memilih tiap opsi */
  classStats?: Partial<Record<AnswerKey, number>>;
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

// Socket Event Payloads
export interface RoomJoinPayload {
  code: string;
  nickname: string;
  playerId?: string;
  maskot?: MaskotId;
  /** identitas siswa di CMS (mode API) */
  nis?: string;
}

export interface RoomJoinedPayload {
  room: Room;
  me: Player;
}

export type RoomErrorReason =
  | 'not_found'
  | 'full'
  | 'started'
  | 'name_taken'
  | 'not_in_class'
  | 'unsupported'
  | 'network';

export interface RoomErrorPayload {
  reason: RoomErrorReason;
  message?: string;
}

export interface RoomStatePayload {
  room: Room;
  players: Player[];
}

export interface AnswerSubmitPayload {
  questionId: string;
  key: Answer | null;
  isian?: string;
  answeredInMs: number;
}

export interface LeaderboardShowPayload {
  top: Player[];
  me: Player;
}

export interface RoomFinishedPayload {
  podium: Player[];
  me: Player;
  summary: {
    correctCount: number;
    totalQuestions: number;
    accuracyPercent: number;
    averageTimeSeconds: number;
    totalPoints: number;
    rank: number;
  };
}
