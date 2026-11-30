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

export interface LiveSession {
  id: string;
  roomCode: string;
  title: string;
  subject: string;
  chapter: string;
  teacherName: string;
  joinedCount: number;
  isLive: boolean;
}

export interface PracticeModule {
  id: string;
  chapterLabel: string;
  title: string;
  subject: string;
  totalQuestions: number;
  completedQuestions: number;
  status: 'lanjutkan' | 'baru' | 'selesai';
  accentBg: string;
  accentText: string;
}

export type AnswerKey = 'A' | 'B' | 'C' | 'D';

export interface AnswerOption {
  key: AnswerKey;
  label: string;
}

export interface QuizQuestion {
  id: string;
  index: number;
  total: number;
  question: string;
  durationSeconds: number;
  options: AnswerOption[];
  correctKey: AnswerKey;
  explanation: string;
  basePoints: number;
}

export interface ArenaAnswerResult {
  question: QuizQuestion;
  selectedKey: AnswerKey | null;
  isCorrect: boolean;
  earnedPoints: number;
  timeSpentSeconds: number;
  totalPoints: number;
  currentRank: number;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  initials: string;
  className: string;
  points: number;
  accuracy: number;
  isCurrentUser?: boolean;
}
