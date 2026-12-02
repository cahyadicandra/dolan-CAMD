# Integrasi aplikasi siswa ↔ Dolan-cms

Acuan: `Dolan-cms/docs/API.md` **v0.7**. Dokumen ini mencatat apa yang sudah disesuaikan di aplikasi mobile
dan apa yang masih perlu disepakati di kontrak (usulan **v0.8**).

## Cara menyambung ke server

1. Jalankan server Dolan-cms (`cd server && npm run dev`, port 5000).
2. Salin `.env.example` jadi `.env.local`, isi `EXPO_PUBLIC_API_URL=http://<IP-LAN-laptop>:5000/api`.
3. `npx expo start`. Tanpa `EXPO_PUBLIC_API_URL`, aplikasi memakai simulasi (mock) seperti sebelumnya.

> Build Android (development/production) memblokir `http://` biasa. Untuk uji di jaringan kelas tanpa HTTPS
> perlu izin *cleartext* lewat config plugin (cek docs `expo-build-properties` SDK 58) atau pasang HTTPS di server.

## Sudah sesuai kontrak

| Bagian | Di aplikasi |
|---|---|
| Tema (warna, font, logo) | `src/constants/theme.ts` = token `global.css` / `dashboard.css` CMS; font Plus Jakarta Sans + Bricolage Grotesque; ikon & splash baru |
| Objek & enum (§1–2) | `src/types/api.ts` |
| Aturan soal & skor | `src/utils/soal.ts` (port `utils/soal.js`), `src/utils/maskot.ts` (port `utils/maskot.js`) |
| Response `{ data }` / `{ message, errors }`, Bearer token | `src/services/api/http.ts` |
| Socket `io(url, { auth: { token } })` | `src/services/api/socket.ts` |
| `POST /sesi/join` + `siswa:join`, `sesi:pemain`, `soal:show`, `jawaban:submit`, `soal:reveal`, `jawaban:hasil`, `leaderboard:update`, `sesi:end`, `error` | `src/services/api/cmsArenaEngine.ts` (diterjemahkan ke event layar lewat `mappers.ts`) |
| QR `DOLAN-JOIN:<kodeRuang>` & `DOLAN-KELAS:<kodeKelas>`; QR `DOLAN-PAIR:` ditolak | `src/utils/qr.ts`, `app/arena/scan.tsx` (kamera asli, `expo-camera`) |
| Akun siswa & gabung kelas (usulan v0.8) | `app/(auth)/`, `app/kelas/gabung.tsx`, `src/services/auth/`, `src/context/AuthContext.tsx`; token di `expo-secure-store` |
| Maskot wajib saat join | `src/components/ui/MaskotPicker.tsx` di layar gabung |
| Tipe soal `benar_salah` & `pilihan_ganda_kompleks` | `app/arena/play.tsx` (2 opsi / multi-pilih + tombol Kirim) |

## Usulan v0.8: akun siswa mandiri + gabung kelas lewat QR

Menggantikan usulan "NIS" sebelumnya. Alur baru:

```
SISWA (aplikasi)                       SERVER                          GURU (dashboard)
1. Daftar: nama, email, kata sandi ──► POST /siswa/daftar
   (tanpa sekolah & kelas)             akun.kelas = null
                                                                      2. Kelas & siswa: buka kelas,
                                                                         tampilkan QR "DOLAN-KELAS:<kodeKelas>"
3. Pindai QR kelas / ketik kode   ──► POST /siswa/kelas { kodeKelas }
                                       akun.kelas = { kelas, sekolah } ──► siswa muncul di daftar kelas
4. Pindai QR lobi / ketik kode    ──► POST /sesi/join { kodeRuang, maskot }   (siswa dikenali dari token;
                                       boleh sesi kelas/sekolah lain, tidak perlu langkah 3)
```

### Objek baru / berubah

```json
// AkunSiswa (pengganti Siswa yang dibuat guru)
{ "id": 10, "nama": "Raka", "email": "raka@mail.com",
  "kelas": { "id": 1, "nama": "XI IPA 2", "waliKelas": "Bu Rina",
             "sekolah": { "id": 1, "nama": "SMA Nusantara" } },
  "createdAt": "2026-12-01T08:00:00.000Z" }

// Kelas (CMS) mendapat sekolah + kode gabung
{ "id": 1, "nama": "XI IPA 2", "waliKelas": "Bu Rina", "jumlahSiswa": 32,
  "sekolah": { "id": 1, "nama": "SMA Nusantara" },
  "kodeKelas": "K7Q29D" }
```

- `kodeKelas`: 6 karakter dari `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (aturan yang sama dengan kode pairing), unik, tidak kedaluwarsa, bisa diganti guru.
- QR kelas berisi teks **`DOLAN-KELAS:<kodeKelas>`**. Aplikasi membedakannya dari `DOLAN-JOIN:` (lobi) dan menolak `DOLAN-PAIR:`.
- Token baru **`siswaToken`** sekarang didapat dari daftar/masuk (bukan dari `/sesi/join`) dan dipakai untuk semua endpoint siswa.

### Endpoint siswa (Auth: `siswa`, kecuali daftar & masuk)

| Method | Path | Body | Response `data` | Galat |
|---|---|---|---|---|
| POST | `/siswa/daftar` | `{ nama, email, password }` | `{ token, akun }` | 409 email sudah terdaftar, 400 validasi (nama ≥ 3, password ≥ 8) |
| POST | `/siswa/masuk` | `{ email, password }` | `{ token, akun }` | 401 "Email atau kata sandi salah" |
| GET | `/siswa/me` | - | `AkunSiswa` | 401 token kedaluwarsa |
| POST | `/siswa/kelas` | `{ kodeKelas }` | `AkunSiswa` (kelas terisi) | 404 kode tidak ditemukan |
| DELETE | `/siswa/kelas` | - | `AkunSiswa` (kelas `null`) | |

Siswa hanya ada di **satu kelas** sekaligus. `POST /siswa/kelas` saat sudah punya kelas = pindah kelas.

### Kelas vs sesi: dua hal terpisah

| | Gabung **kelas** (`DOLAN-KELAS:`) | Gabung **sesi game** (`DOLAN-JOIN:` / kode ruang) |
|---|---|---|
| Syarat | akun siswa | akun siswa saja, **tidak perlu anggota kelas sesi** |
| Berlaku | tetap, sampai pindah/keluar | satu sesi |
| Dipakai untuk | sesi live di beranda, peringkat kelas, laporan per kelas | ikut main; skor masuk laporan sesi |

Siswa dari kelas atau sekolah lain boleh ikut sesi siapa pun selama punya kode ruang / QR lobi.
Supaya guru tahu siapa tamunya, `PemainSesi` membawa asal pemain:

```json
{ "siswaId": 10, "nama": "Raka", "maskot": "komodo",
  "asal": { "kelas": "XI IPA 2", "sekolah": "SMA Nusantara" },
  "tamu": true }
```

- `asal`: `null` jika siswa belum punya kelas.
- `tamu`: `true` jika siswa bukan anggota kelas sesi.

Laporan sesi (`GET /laporan/sesi/:id`) memakai `tamu` & `asal` yang sama, sedangkan laporan kelas
(`GET /laporan/kelas/:id`) hanya menghitung anggota kelas.

### Perubahan di sisi CMS (guru)

| Endpoint | Perubahan |
|---|---|
| `GET /kelas/:id` | sertakan `kodeKelas` & `sekolah` untuk ditampilkan sebagai QR di dashboard |
| `POST /kelas/:id/kode-baru` | ganti `kodeKelas` (QR lama tidak berlaku) |
| `GET /kelas/:id/siswa` | berisi siswa yang bergabung lewat kode; `nis` jadi opsional |
| `DELETE /kelas/:id/siswa/:siswaId` | guru mengeluarkan siswa dari kelas (pengganti `DELETE /siswa/:id`) |
| `POST /kelas/:id/siswa` | tidak wajib lagi (siswa mendaftar sendiri) |
| `POST /sesi/join` | body jadi `{ kodeRuang, maskot }` + header `siswaToken`. **Tidak** lagi 403 untuk siswa beda kelas; `pemain[]` membawa `asal` & `tamu` |

## Perlu disepakati (sisa)

1. **Akun siswa & QR kelas** di atas: perlu dicatat di `API.md` dan diimplementasikan di server + dashboard (tombol "Tampilkan QR kelas" di halaman Kelas & siswa).
2. **Nama guru di sesi.** Tambah `SesiGame.guru: { id, nama }` supaya lobi bisa menampilkan "Guru: Bu Rina".
3. **Peringkat pribadi.** `leaderboard:update` hanya top 5, jadi siswa di luar 5 besar tidak tahu peringkatnya.
   Usulan: tambahkan `peringkat` (posisi siswa) di `jawaban:hasil`, dan `peringkatSaya` di `sesi:end`.
4. **Territory Grid.** Kontrak: smartboard yang memilih petak (`grid:pick`), tanpa kapten/voting. Aplikasi (mock)
   punya kapten yang memilih petak dan voting tim di HP. Pilih salah satu:
   (a) aplikasi hanya menonton papan + menjawab, atau (b) tambah event `grid:pick` dari HP kapten & `tim:vote`.
   Sampai diputuskan, join ke sesi Territory Grid lewat server ditolak dengan pesan yang jelas.
5. **Coin Wager.** UI taruhan belum dibuat (prioritas rendah, sama seperti di CMS); join ditolak dengan pesan.
6. **Endpoint untuk siswa** (beranda, peringkat mingguan, riwayat, notifikasi, latihan mandiri dari soal `direview`)
   belum ada di kontrak. Layar tersebut masih memakai data mock.
