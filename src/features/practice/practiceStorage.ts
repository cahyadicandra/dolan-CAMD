import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AnswerKey, PracticeModule, QuizQuestion } from '../../types';
import type { JawabanLatihan } from './mekanisme';
import { getQuestionsForModule } from './practiceQuestions';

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
  /** detail per soal untuk hasil: keyakinan, petunjuk, poin, level (lihat mekanisme.ts) */
  jawaban?: JawabanLatihan[];
  /** soal yang dikerjakan, urut sesuai nomor */
  soal?: QuizQuestion[];
  /** poin latihan yang didapat */
  poin?: number;
  /** judul modul untuk ditampilkan */
  judul?: string;
  /** true jika sesi ini adalah mode ulangi soal salah */
  isRetry?: boolean;
}

export interface ModuleProgress {
  moduleId: string;
  completedQuestions: number;
  totalQuestions: number;
  status: PracticeModule['status'];
  bestScore: number;
  /** jawaban sementara untuk fitur "Lanjutkan dari soal N" */
  draftJawaban?: JawabanLatihan[];
  lastResult?: PracticeResultSummary;
}

const STORAGE_KEY = 'dolan.practice.progress.v1';

let cache: Record<string, ModuleProgress> | null = null;

async function ensureLoaded(): Promise<Record<string, ModuleProgress>> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    cache = raw ? (JSON.parse(raw) as Record<string, ModuleProgress>) : {};
  } catch {
    cache = {};
  }
  return cache;
}

async function persist(store: Record<string, ModuleProgress>): Promise<void> {
  cache = store;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Abaikan kegagalan tulis storage agar alur latihan tidak terhenti
  }
}

export async function getModuleProgress(
  moduleId: string,
): Promise<ModuleProgress | null> {
  const store = await ensureLoaded();
  return store[moduleId] ?? null;
}

export async function getAllPracticeProgress(): Promise<
  Record<string, ModuleProgress>
> {
  const store = await ensureLoaded();
  return { ...store };
}

export async function saveModuleProgress(
  progress: ModuleProgress,
): Promise<void> {
  const store = await ensureLoaded();
  const prev = store[progress.moduleId];
  const updated: ModuleProgress = {
    ...progress,
    bestScore: Math.max(prev?.bestScore ?? 0, progress.bestScore),
    lastResult: progress.lastResult ?? prev?.lastResult,
  };
  await persist({ ...store, [progress.moduleId]: updated });
}

/**
 * Menyimpan hasil sesi "Ulangi soal yang salah" tanpa merusak `totalQuestions`,
 * `completedQuestions`, `status`, ataupun `bestScore` modul utama.
 */
export async function saveRetryResult(
  moduleId: string,
  result: PracticeResultSummary,
): Promise<void> {
  const store = await ensureLoaded();
  const prev = store[moduleId];
  const totalActual = getQuestionsForModule(moduleId).length || result.totalCount;
  const updated: ModuleProgress = prev
    ? {
        ...prev,
        lastResult: { ...result, isRetry: true },
      }
    : {
        moduleId,
        completedQuestions: totalActual,
        totalQuestions: totalActual,
        status: 'selesai',
        bestScore: 0,
        lastResult: { ...result, isRetry: true },
      };
  await persist({ ...store, [moduleId]: updated });
}

export async function applyStoredProgress(
  modules: PracticeModule[],
): Promise<PracticeModule[]> {
  const all = await getAllPracticeProgress();
  return modules.map((mod) => {
    const actualCount = getQuestionsForModule(mod.id).length;
    const totalQuestions = actualCount > 0 ? actualCount : mod.totalQuestions;
    const saved = all[mod.id];
    if (!saved) {
      const clampedCompleted = Math.min(mod.completedQuestions, totalQuestions);
      return {
        ...mod,
        totalQuestions,
        completedQuestions: clampedCompleted,
      };
    }
    const clampedCompleted = Math.min(saved.completedQuestions, totalQuestions);
    return {
      ...mod,
      totalQuestions,
      completedQuestions: clampedCompleted,
      status: saved.status,
    };
  });
}
