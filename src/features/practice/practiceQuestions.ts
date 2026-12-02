import { SPEED_QUESTIONS } from '../../data/speed';
import type { QuizQuestion } from '../../types';

const PRACTICE_SPEED = SPEED_QUESTIONS.filter((q) => q.type !== 'pilihan_ganda_kompleks');

const PRACTICE_QUESTIONS_MAP: Record<string, QuizQuestion[]> = {
  // Latihan mandiri masih satu jawaban per soal; soal 'pilih lebih dari satu' hanya di arena.
  'prac-01': PRACTICE_SPEED.map((q, idx) => ({
    ...q,
    index: idx + 1,
    total: PRACTICE_SPEED.length,
  })),
  'prac-02': [
    {
      id: 'bio-1',
      index: 1,
      total: 3,
      question: 'Tulang penyusun rangka aksial manusia adalah?',
      durationSeconds: 20,
      options: [
        { key: 'A', label: 'Tulang tengkorak & belakang' },
        { key: 'B', label: 'Tulang lengan & kaki' },
        { key: 'C', label: 'Tulang panggul & selangka' },
        { key: 'D', label: 'Tulang jari tangan' },
      ],
      correctKey: 'A',
      explanation:
        'Rangka aksial terdiri dari tulang tengkorak, tulang belakang, tulang rusuk, dan tulang dada.',
      basePoints: 100,
    },
    {
      id: 'bio-2',
      index: 2,
      total: 3,
      question: 'Sendi yang memungkinkan gerakan ke segala arah disebut?',
      durationSeconds: 20,
      options: [
        { key: 'A', label: 'Sendi engsel' },
        { key: 'B', label: 'Sendi peluru' },
        { key: 'C', label: 'Sendi putar' },
        { key: 'D', label: 'Sendi geser' },
      ],
      correctKey: 'B',
      explanation:
        'Sendi peluru (misal pada bahu dan pinggul) memungkinkan gerakan ke segala arah.',
      basePoints: 100,
    },
    {
      id: 'bio-3',
      index: 3,
      total: 3,
      question: 'Otot yang bekerja secara tidak sadar dan tidak cepat lelah adalah?',
      durationSeconds: 20,
      options: [
        { key: 'A', label: 'Otot lurik' },
        { key: 'B', label: 'Otot rangka' },
        { key: 'C', label: 'Otot jantung' },
        { key: 'D', label: 'Otot bisep' },
      ],
      correctKey: 'C',
      explanation:
        'Otot jantung bekerja secara involunter (tidak sadar) terus-menerus tanpa kelelahan.',
      basePoints: 100,
    },
  ],
  'prac-03': [
    {
      id: 'fis-1',
      index: 1,
      total: 3,
      question: 'Jika resultan gaya pada benda sama dengan nol, maka benda...',
      durationSeconds: 20,
      options: [
        { key: 'A', label: 'Selalu bergerak dipercepat' },
        { key: 'B', label: 'Diam atau bergerak lurus beraturan' },
        { key: 'C', label: 'Pasti berhenti seketika' },
        { key: 'D', label: 'Berubah massa' },
      ],
      correctKey: 'B',
      explanation:
        'Sesuai Hukum I Newton, jika ΣF = 0 maka benda mempertahankan keadaan diam atau GLB.',
      basePoints: 100,
    },
    {
      id: 'fis-2',
      index: 2,
      total: 3,
      question: 'Benda bermassa 4 kg diberi gaya 20 N. Percepatannya adalah?',
      durationSeconds: 20,
      options: [
        { key: 'A', label: '4 m/s²' },
        { key: 'B', label: '5 m/s²' },
        { key: 'C', label: '16 m/s²' },
        { key: 'D', label: '80 m/s²' },
      ],
      correctKey: 'B',
      explanation: 'Hukum II Newton: a = F / m = 20 / 4 = 5 m/s².',
      basePoints: 100,
    },
    {
      id: 'fis-3',
      index: 3,
      total: 3,
      question: 'Gaya aksi dan reaksi pada Hukum III Newton memiliki sifat...',
      durationSeconds: 20,
      options: [
        { key: 'A', label: 'Bekerja pada benda yang sama' },
        { key: 'B', label: 'Sama besar dan searah' },
        { key: 'C', label: 'Sama besar dan berlawanan arah' },
        { key: 'D', label: 'Selalu saling meniadakan' },
      ],
      correctKey: 'C',
      explanation:
        'Gaya aksi-reaksi sama besar, berlawanan arah, dan bekerja pada dua benda berbeda.',
      basePoints: 100,
    },
  ],
  'prac-04': [
    {
      id: 'kim-1',
      index: 1,
      total: 2,
      question: 'Larutan dengan pH = 2 bersifat...',
      durationSeconds: 18,
      options: [
        { key: 'A', label: 'Asam kuat' },
        { key: 'B', label: 'Netral' },
        { key: 'C', label: 'Basa lemah' },
        { key: 'D', label: 'Basa kuat' },
      ],
      correctKey: 'A',
      explanation: 'Skala pH < 7 bersifat asam; semakin kecil pH semakin kuat asamnya.',
      basePoints: 100,
    },
    {
      id: 'kim-2',
      index: 2,
      total: 2,
      question: 'Kertas lakmus merah dicelupkan ke larutan basa akan berubah menjadi...',
      durationSeconds: 18,
      options: [
        { key: 'A', label: 'Tetap merah' },
        { key: 'B', label: 'Biru' },
        { key: 'C', label: 'Kuning' },
        { key: 'D', label: 'Tidak berwarna' },
      ],
      correctKey: 'B',
      explanation: 'Larutan basa mengubah kertas lakmus merah menjadi biru.',
      basePoints: 100,
    },
  ],
};

export function getQuestionsForModule(moduleId: string): QuizQuestion[] {
  return (
    PRACTICE_QUESTIONS_MAP[moduleId] ?? PRACTICE_QUESTIONS_MAP['prac-01']
  );
}
