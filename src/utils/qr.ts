/**
 * Pembaca isi QR DOLAN.
 * - Gabung sesi permainan : `DOLAN-JOIN:<kodeRuang>`  (6 angka, lobi smartboard, docs/API.md §3.8)
 * - Gabung kelas          : `DOLAN-KELAS:<kodeKelas>` (6 huruf/angka, dari CMS guru, usulan v0.8)
 * - Pairing smartboard    : `DOLAN-PAIR:<kode>`       -> bukan untuk siswa, tolak.
 * Format lama `dolan://arena/join?code=` dan 6 angka polos tetap dibaca sebagai kode ruang.
 */
export type HasilQrDolan =
  | { ok: true; jenis: 'sesi'; kode: string }
  | { ok: true; jenis: 'kelas'; kode: string }
  | { ok: false; alasan: 'qr_pairing' | 'tidak_dikenal' };

/** Huruf & angka yang dipakai kode kelas/pairing (tanpa I, O, 0, 1 yang mirip). */
const KODE_KELAS = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;

export function bacaQrDolan(raw: string): HasilQrDolan {
  const teks = raw.trim();

  const join = /^DOLAN-JOIN:\s*(\d{6})$/i.exec(teks);
  if (join) return { ok: true, jenis: 'sesi', kode: join[1] };

  const kelas = /^DOLAN-KELAS:\s*([A-Z0-9]{6})$/i.exec(teks);
  if (kelas && KODE_KELAS.test(kelas[1].toUpperCase())) {
    return { ok: true, jenis: 'kelas', kode: kelas[1].toUpperCase() };
  }

  if (/^DOLAN-PAIR:/i.test(teks)) return { ok: false, alasan: 'qr_pairing' };

  const deeplink = /^dolan:\/\/arena\/join\?code=(\d{6})/i.exec(teks);
  if (deeplink) return { ok: true, jenis: 'sesi', kode: deeplink[1] };

  if (/^\d{6}$/.test(teks)) return { ok: true, jenis: 'sesi', kode: teks };

  return { ok: false, alasan: 'tidak_dikenal' };
}

export function isKodeKelasValid(kode: string) {
  return KODE_KELAS.test(kode.toUpperCase().replace(/[\s-]/g, ''));
}

/** Kompatibel dengan pemanggil lama: hanya QR sesi. */
export type HasilQr = { ok: true; kodeRuang: string } | { ok: false; alasan: 'qr_pairing' | 'tidak_dikenal' };

export function bacaQrGabung(raw: string): HasilQr {
  const h = bacaQrDolan(raw);
  if (h.ok && h.jenis === 'sesi') return { ok: true, kodeRuang: h.kode };
  if (h.ok) return { ok: false, alasan: 'tidak_dikenal' };
  return h;
}

export const PESAN_QR: Record<'qr_pairing' | 'tidak_dikenal', string> = {
  qr_pairing: 'Ini QR untuk menghubungkan smartboard dengan guru, bukan untuk siswa.',
  tidak_dikenal: 'QR tidak dikenali. Pindai QR kelas dari guru atau QR lobi di smartboard.',
};
