import type { AnswerKey, PracticeModule, QuizQuestion } from '../../types';

export interface PracticeAnswerRecord {
  questionId: string;
  selectedKey: AnswerKey;
  correctKey: AnswerKey;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

export interface PracticeResultSummary {
  moduleId: string;
  score: number;
  correctCount: number;
  totalCount: number;
  accuracyPercent: number;
  avgTimeSeconds: number;
  answers: PracticeAnswerRecord[];
  wrongQuestions: QuizQuestion[];
  completedAt: string;
}

export interface ModuleProgress {
  moduleId: string;
  completedQuestions: number;
  totalQuestions: number;
  status: PracticeModule['status'];
  bestScore: number;
  lastResult?: PracticeResultSummary;
}

/**
 * Penyimpanan progres latihan mandiri.
 * TODO(Cahya): Ganti backend penyimpanan in-memory ini dengan AsyncStorage
 * setelah @react-native-async-storage/async-storage di-install di package.json.
 */
const progressStore = new Map<string, ModuleProgress>();

export async function getModuleProgress(
  moduleId: string,
): Promise<ModuleProgress | null> {
  return progressStore.get(moduleId) ?? null;
}

export async function getAllPracticeProgress(): Promise<
  Record<string, ModuleProgress>
> {
  const result: Record<string, ModuleProgress> = {};
  progressStore.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

export async function saveModuleProgress(
  progress: ModuleProgress,
): Promise<void> {
  const prev = progressStore.get(progress.moduleId);
  progressStore.set(progress.moduleId, {
    ...progress,
    bestScore: Math.max(prev?.bestScore ?? 0, progress.bestScore),
  });
}

export async function applyStoredProgress(
  modules: PracticeModule[],
): Promise<PracticeModule[]> {
  const all = await getAllPracticeProgress();
  return modules.map((mod) => {
    const saved = all[mod.id];
    if (!saved) return mod;
    return {
      ...mod,
      completedQuestions: saved.completedQuestions,
      status: saved.status,
    };
  });
}
