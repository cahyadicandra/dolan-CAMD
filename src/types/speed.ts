import { AnswerKey, AnswerOption, QuizQuestion, ArenaAnswerResult } from './index';

// Re-export untuk kenyamanan import dari speed
export { AnswerKey, AnswerOption, QuizQuestion, ArenaAnswerResult };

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
}

export type LiveQuestion = Omit<QuizQuestion, 'correctKey' | 'explanation'> & {
  startedAt: number;
  serverNow: number;
};

export interface LiveAnswerResult {
  questionId: string;
  selectedKey: AnswerKey | null;
  isCorrect: boolean;
  correctKey: AnswerKey;
  earnedPoints: number;
  timeSpentSeconds: number;
  totalPoints: number;
  currentRank: number;
  previousRank: number;
  explanation: string;
  classStats?: Record<AnswerKey, number>;
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

// Socket Event Payloads
export interface RoomJoinPayload {
  code: string;
  nickname: string;
  playerId?: string;
}

export interface RoomJoinedPayload {
  room: Room;
  me: Player;
}

export type RoomErrorReason = 'not_found' | 'full' | 'started' | 'name_taken';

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
  key: AnswerKey | null;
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
