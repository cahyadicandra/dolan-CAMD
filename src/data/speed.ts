import { QuizQuestion } from '../types';

export const MOCK_ARENA_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-3',
    index: 3,
    total: 10,
    question: 'Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?',
    durationSeconds: 18,
    options: [
      { key: 'A', label: '100' },
      { key: 'B', label: '110' },
      { key: 'C', label: '120' },
      { key: 'D', label: '90' },
    ],
    correctKey: 'B',
    explanation: 'S10 = 10/2 × (2 × 2 + 9 × 2) = 5 × 22 = 110',
    basePoints: 120,
  },
  {
    id: 'q-4',
    index: 4,
    total: 10,
    question: 'Suku ke-8 dari barisan aritmetika 3, 7, 11, 15, ... adalah?',
    durationSeconds: 18,
    options: [
      { key: 'A', label: '27' },
      { key: 'B', label: '31' },
      { key: 'C', label: '35' },
      { key: 'D', label: '29' },
    ],
    correctKey: 'B',
    explanation: 'U8 = a + (n - 1)b = 3 + 7 × 4 = 3 + 28 = 31',
    basePoints: 120,
  },
  {
    id: 'q-5',
    index: 5,
    total: 10,
    question: 'Rasio dari barisan geometri 4, 12, 36, 108, ... adalah?',
    durationSeconds: 15,
    options: [
      { key: 'A', label: '2' },
      { key: 'B', label: '4' },
      { key: 'C', label: '3' },
      { key: 'D', label: '6' },
    ],
    correctKey: 'C',
    explanation: 'r = U2 / U1 = 12 / 4 = 3',
    basePoints: 100,
  },
];
