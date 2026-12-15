import { describe, expect, it } from '@jest/globals';
import type { QuizQuestion } from '../../types';
import { opsiDicoret, poinSoal, ringkasLatihan, type JawabanLatihan } from './mekanisme';

const soal = (id: string, kunci: QuizQuestion['correctKey'], n = 4): QuizQuestion => ({
  id,
  index: 1,
  total: 1,
  question: '?',
  durationSeconds: 20,
  options: (['A', 'B', 'C', 'D'] as const).slice(0, n).map((k) => ({ key: k, label: k })),
  correctKey: kunci,
  explanation: '',
  basePoints: 100,
});

const j = (nomor: number, benar: boolean, keyakinan: JawabanLatihan['keyakinan'], level: JawabanLatihan['level'] = 'C2'): JawabanLatihan => ({
  questionId: `s${nomor}`,
  nomor,
  benar,
  keyakinan,
  pakaiPetunjuk: false,
  poin: poinSoal(benar, level, false),
  level,
  detik: 30,
});

describe('mekanisme latihan', () => {
  it('poin mengikuti level dan petunjuk', () => {
    expect(poinSoal(true, 'C1', false)).toBe(10);
    expect(poinSoal(true, 'C3', false)).toBe(15);
    expect(poinSoal(true, 'C5', false)).toBe(20);
    expect(poinSoal(true, 'C5', true)).toBe(10);
    expect(poinSoal(false, 'C5', false)).toBe(0);
  });

  it('petunjuk mencoret opsi salah yang tetap, tidak untuk benar/salah', () => {
    const s = soal('q-x', 'B');
    const dicoret = opsiDicoret(s);
    expect(dicoret).not.toBeNull();
    expect(dicoret).not.toBe('B');
    expect(opsiDicoret(s)).toBe(dicoret);
    expect(opsiDicoret(soal('bs', 'A', 2))).toBeNull();
    expect(opsiDicoret(soal('pgk', ['A', 'B', 'C', 'D']))).toBeNull();
  });

  it('ringkasan: skor, per level, dan insight terlalu yakin', () => {
    const r = ringkasLatihan([
      j(1, true, 'yakin', 'C1'),
      j(2, true, 'cukup', 'C2'),
      j(3, false, 'yakin', 'C3'),
      j(4, true, 'ragu', 'C3'),
      j(5, false, 'yakin', 'C4'),
    ]);
    expect(r.skor).toBe(60);
    expect(r.poin).toBe(10 + 10 + 15);
    expect(r.perLevel).toEqual([
      { grup: 'C1–C2', benar: 2, total: 2, persen: 100 },
      { grup: 'C3', benar: 1, total: 2, persen: 50 },
      { grup: 'C4–C6', benar: 0, total: 1, persen: 0 },
    ]);
    expect(r.terlaluYakin).toEqual([3, 5]);
    expect(r.insight.nada).toBe('waspada');
    expect(r.insight.teks).toContain('3 dan 5');
  });

  it('insight ragu tapi benar', () => {
    const r = ringkasLatihan([j(1, true, 'ragu'), j(2, true, 'yakin')]);
    expect(r.insight.nada).toBe('semangat');
  });
});
