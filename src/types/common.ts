import type { LevelBloom, TipeSoal } from './api';

export type AnswerKey = 'A' | 'B' | 'C' | 'D';

/** Satu huruf (PG, benar/salah) atau beberapa huruf (pilihan_ganda_kompleks). */
export type Answer = AnswerKey | AnswerKey[];

export interface AnswerOption {
  key: AnswerKey;
  label: string;
}

export interface QuizQuestion {
  id: string;
  index: number;
  total: number;
  question: string;
  /** Tipe soal dari bank soal CMS. Kosong = pilihan_ganda. */
  type?: TipeSoal;
  /** level berpikir Bloom dari bank soal CMS */
  levelBloom?: LevelBloom;
  durationSeconds: number;
  options: AnswerOption[];
  correctKey: Answer;
  explanation: string;
  basePoints: number;
}

export interface ArenaAnswerResult {
  question: QuizQuestion;
  selectedKey: Answer | null;
  isCorrect: boolean;
  earnedPoints: number;
  timeSpentSeconds: number;
  totalPoints: number;
  currentRank: number;
}

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  className: string;
  schoolName: string;
  weeklyPoints: number;
  weeklyGrowthPercent: number;
  classRank: number;
  totalStudents: number;
  accuracyPercent: number;
  streakDays: number;
}

export interface StudentAvatar {
  kind: 'initial' | 'emoji' | 'photo';
  value: string;
  color: string;
}

export interface StudentProfile extends UserProfile {
  nickname: string;
  avatar: StudentAvatar;
  frameId?: string;
  bio?: string;
  favoriteSubject?: string;
}

export type ConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'lost';
