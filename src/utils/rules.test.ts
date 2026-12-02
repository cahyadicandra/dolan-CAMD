import { describe, expect, it } from '@jest/globals';
import { ambilMaskot, pilihMaskotAcak } from './maskot';
import { bacaQrGabung } from './qr';
import { bentukJawaban, isJawabanBenar, poinKecepatan, teksKunci } from './soal';

describe('aturan soal (sama dengan Dolan-cms)', () => {
  it('PGK benar hanya jika sama persis', () => {
    expect(isJawabanBenar(['A', 'C'], ['C', 'A'])).toBe(true);
    expect(isJawabanBenar(['A', 'C'], ['A'])).toBe(false);
    expect(isJawabanBenar('B', 'B')).toBe(true);
    expect(isJawabanBenar('B', null)).toBe(false);
  });

  it('poin Speed Clash', () => {
    expect(poinKecepatan(true, 0, 20)).toBe(200);
    expect(poinKecepatan(true, 10, 20)).toBe(150);
    expect(poinKecepatan(true, 25, 20)).toBe(100);
    expect(poinKecepatan(false, 1, 20)).toBe(0);
  });

  it('bentuk jawaban & teks kunci', () => {
    expect(bentukJawaban('pilihan_ganda_kompleks', ['C', 'A'])).toEqual(['A', 'C']);
    expect(bentukJawaban('pilihan_ganda', ['B'])).toBe('B');
    expect(teksKunci('benar_salah', 'A')).toBe('Benar');
    expect(teksKunci('pilihan_ganda_kompleks', ['A', 'C'])).toBe('A, C');
  });
});

describe('QR', () => {
  it('membaca DOLAN-JOIN dan menolak DOLAN-PAIR', () => {
    expect(bacaQrGabung('DOLAN-JOIN:482913')).toEqual({ ok: true, kodeRuang: '482913' });
    expect(bacaQrGabung('DOLAN-PAIR:K7Q29D')).toEqual({ ok: false, alasan: 'qr_pairing' });
    expect(bacaQrGabung('dolan://arena/join?code=123456')).toEqual({ ok: true, kodeRuang: '123456' });
    expect(bacaQrGabung('halo 12')).toEqual({ ok: false, alasan: 'tidak_dikenal' });
  });
});

describe('maskot', () => {
  it('fallback stabil & hindari yang terpakai', () => {
    expect(ambilMaskot(null, 'Raka').id).toBe(ambilMaskot(undefined, 'Raka').id);
    expect(ambilMaskot('penyu').nama).toBe('Penyu');
    const semuaKecualiRusa = ['komodo', 'harimau', 'gajah', 'orangutan', 'badak', 'kakaktua', 'penyu'];
    expect(pilihMaskotAcak(semuaKecualiRusa)).toBe('rusa');
  });
});

describe('QR kelas', () => {
  it('membedakan QR kelas, QR lobi, dan QR pairing', () => {
    const { bacaQrDolan, isKodeKelasValid } = require('./qr');
    expect(bacaQrDolan('DOLAN-KELAS:nsa2pa')).toEqual({ ok: true, jenis: 'kelas', kode: 'NSA2PA' });
    expect(bacaQrDolan('DOLAN-JOIN:482913')).toEqual({ ok: true, jenis: 'sesi', kode: '482913' });
    expect(bacaQrDolan('DOLAN-KELAS:ABC10O')).toEqual({ ok: false, alasan: 'tidak_dikenal' });
    expect(bacaQrDolan('DOLAN-PAIR:K7Q29D')).toEqual({ ok: false, alasan: 'qr_pairing' });
    expect(isKodeKelasValid('k7q-29d')).toBe(true);
    expect(isKodeKelasValid('K7Q29')).toBe(false);
  });
});
