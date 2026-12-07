# Mekanisme latihan mandiri & peringkat

Aturan ini dipakai aplikasi siswa (`src/features/practice/mekanisme.ts`, diuji di `mekanisme.test.ts`).
Server Dolan-cms sebaiknya memakai rumus yang sama supaya poin di HP dan di laporan guru tidak berbeda.

## 1. Alur satu soal

```
pilih jawaban ──► pilih keyakinan ──► "Periksa jawaban" ──► kunci + pembahasan ──► soal berikutnya
   (boleh ganti)   Ragu / Cukup yakin / Yakin
        ▲
   "Petunjuk": coret 1 opsi salah, poin soal ini ×½
```

- **Keyakinan wajib dipilih** sebelum memeriksa. Inilah bahan umpan balik metakognisi di hasil.
- **Petunjuk** mencoret satu opsi yang salah. Tidak butuh kolom baru di bank soal, jadi berlaku untuk semua soal.
  Opsi yang dicoret selalu sama untuk soal yang sama. Tidak tersedia untuk soal benar/salah (2 opsi).
- Tanpa batas waktu. Waktu tetap dicatat untuk ringkasan, tapi tidak memengaruhi poin.
- Garis progres di atas: hijau = benar, merah = salah, oranye = soal sekarang.

## 2. Poin & skor

| Level Bloom soal | Poin jika benar | Dengan petunjuk |
|---|---|---|
| C1–C2 | 10 | 5 |
| C3 | 15 | 8 |
| C4–C6 (HOTS) | 20 | 10 |

- **Skor** latihan = persen soal benar (0–100). Skor tidak masuk rapor; yang disimpan adalah skor terbaik per modul.
- **Poin** dijumlah ke peringkat (lihat §4).
- Kesulitan modul (Mudah/Sedang/Sulit) dihitung dari rata-rata level soalnya: < 2,2 mudah, < 3,2 sedang, selebihnya sulit.

## 3. Hasil latihan

- **Per level berpikir:** persen benar untuk C1–C2, C3, C4–C6 (hanya grup yang ada soalnya).
- **Umpan balik keyakinan** (prioritas dari atas):
  1. Ada soal **yakin tapi salah** → "Kamu yakin di N soal yang ternyata salah. Coba bahas ulang soal nomor …"
  2. Ada soal **ragu tapi benar** → "Kamu ragu di soal …, padahal benar. Kamu lebih paham dari yang kamu kira."
  3. Selain itu → keyakinan sejalan dengan hasil.
- **Kisi jawaban:** satu petak per soal (hijau benar, merah salah, titik = yakin tapi salah). Ketuk untuk pembahasan.
- **Ulangi soal yang salah:** latihan ulang hanya berisi soal yang salah.

## 4. Peringkat kelas

- **Siswa:** poin periode (minggu ini / bulan ini) = poin sesi game di kelas + poin latihan mandiri.
  - Agar latihan tidak bisa "digiling", poin latihan dihitung **sekali per soal per periode**
    (mengulang soal yang sama tidak menambah poin, tapi skor terbaik tetap diperbarui).
- **Tim:** total panen tim di sesi Rebut Sawah (Territory Grid) pada periode itu.
  Perlu keputusan: tim saat ini dibentuk per sesi; untuk klasemen tim yang stabil, guru perlu tim tetap per kelas.
- **Perubahan posisi** (▲/▼) dibanding periode sebelumnya.
- **Bar posisiku** selalu terlihat: peringkat sendiri dan selisih poin ke satu posisi di atas.
- Siswa tanpa kelas tidak punya peringkat kelas (diminta gabung kelas dulu).

## 5. Yang dibutuhkan dari server (usulan)

| Method | Path | Body / Response |
|---|---|---|
| GET | `/siswa/latihan` | daftar paket (bab) yang soal `direview`-nya bisa dilatih + progres & skor terbaik siswa |
| GET | `/siswa/latihan/:babId/soal` | soal latihan dengan `kunci` & `pembahasan` (latihan mandiri memeriksa di HP) |
| POST | `/siswa/latihan/:babId/hasil` | `{ jawaban: [{ soalId, opsi, keyakinan, pakaiPetunjuk, detik }] }` → server menghitung ulang poin dengan aturan §2 |
| GET | `/siswa/peringkat?periode=minggu\|bulan&jenis=siswa\|tim` | `{ peringkat: [...], saya: { rank, poin, selisihKeAtas } }` |

Server **menghitung ulang** poin dari jawaban mentah; poin dari HP hanya untuk tampilan, supaya tidak bisa dicurangi.
