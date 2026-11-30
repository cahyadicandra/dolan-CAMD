# DOLAN — Digital Olah Logika Ajar Nusantara

Aplikasi pembelajaran interaktif berbasis **Expo (React Native + TypeScript + Expo Router)** yang menggabungkan latihan mandiri dan mode kuis kelas secara real-time (**ASALink Arena**).

> *Main sambil mikir — Dikembangkan oleh Pendidikan Teknologi Informasi, Universitas Nurul Heda*

## Struktur Project

```text
DOLAN/
├── app/                          # File-based routing (Expo Router)
│   ├── _layout.tsx               # Root Stack + SafeArea + ArenaProvider
│   ├── index.tsx                 # Splash Screen DOLAN
│   ├── (tabs)/                   # Navigasi Bottom Tabs
│   │   ├── _layout.tsx           # Konfigurasi Tab Bar (Beranda, Latihan, Peringkat, Profil)
│   │   ├── index.tsx             # Beranda (Live Banner, Kode Room, Statistik, Latihan)
│   │   ├── latihan.tsx           # Daftar modul latihan mandiri + filter mapel
│   │   ├── peringkat.tsx         # Peringkat kelas (Leaderboard)
│   │   └── profil.tsx            # Profil siswa
│   └── arena/                    # Alur ASALink Arena (Dark Theme)
│       ├── _layout.tsx           # Stack khusus Arena
│       ├── join.tsx              # Masuk room (Kode room, Nama panggilan, Pindai QR)
│       ├── play.tsx              # Layar soal kuis interaktif (Timer + Grid A/B/C/D)
│       └── result.tsx            # Hasil jawaban, peringkat, total poin & pembahasan
├── src/
│   ├── components/
│   │   └── ui/                   # Komponen UI reusable (DolanLogo, LiveBannerCard, dll.)
│   ├── constants/
│   │   └── theme.ts              # Design tokens (Warna Light & Arena Dark, Spacing, Radius)
│   ├── context/
│   │   └── ArenaContext.tsx      # State global sesi ASALink Arena
│   ├── data/
│   │   └── mockData.ts           # Data simulasi (siswa, sesi live, latihan, soal, peringkat)
│   ├── hooks/
│   │   └── useCountdown.ts       # Hook timer hitung mundur soal kuis
│   ├── services/
│   │   └── arenaService.ts       # Layer integrasi API / WebSocket smartboard
│   └── types/
│       └── index.ts              # Definisi tipe TypeScript
├── assets/                       # Ikon aplikasi & aset statis
├── app.json                      # Konfigurasi Expo & Expo Router
├── package.json
└── tsconfig.json
```

## Menjalankan Aplikasi

```bash
# Jalankan Metro bundler
npx expo start

# Jalankan di Android / iOS / Web
npm run android
npm run ios
npm run web
```
