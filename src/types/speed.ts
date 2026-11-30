import { AnswerKey, AnswerOption } from './common';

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
