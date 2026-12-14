import { USE_MOCK } from '../config/env';
import { Palette } from '../constants/theme';
import {
  MOCK_CLASS_LEADERBOARD,
  MOCK_HOME_PRACTICE_MODULES,
  MOCK_HOME_USER,
  MOCK_LIVE_SESSIONS,
  MOCK_NOTIFICATIONS,
  MOCK_SCHOOL_LEADERBOARD,
} from '../data/home';
import { CLASS_TEAMS } from '../data/teams';
import type {
  MobileBerandaResponse,
  MobileHasilLatihanResponse,
  MobileJawabResponse,
  MobileLatihanItem,
  MobileMulaiLatihanResponse,
  MobilePeringkatResponse,
  TimId,
} from '../types/api';
import type {
  LeaderboardEntryExtended,
  LeaderboardPeriod,
  LeaderboardScope,
  LiveSession,
  NotificationItem,
  PracticeFilter,
  PracticeModule,
  TeamLeaderboardEntry,
  UserProfile,
} from '../types/home';
import { http } from './api/http';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const TILE_COLORS = [Palette.tileA, Palette.tileB, Palette.tileC, Palette.tileD] as const;

let notificationsStore: NotificationItem[] = MOCK_NOTIFICATIONS.map((item) => ({
  ...item,
}));
const readNotificationIds = new Set<string>();

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function mapBerandaToLiveSessions(beranda: MobileBerandaResponse): LiveSession[] {
  return beranda.sesiBerlangsung.map((s) => ({
    id: String(s.id),
    roomCode: s.kodeRoom,
    title: s.nama,
    subject: s.kuisJudul,
    chapter: s.template === 'rebut_sawah' ? 'Rebut Sawah' : 'Speed Clash',
    teacherName: s.mode === 'arena' ? 'Arena Kelas' : 'Mode Latihan',
    joinedCount: 0,
    isLive: true,
  }));
}

function filterModules(modules: PracticeModule[], filter?: PracticeFilter): PracticeModule[] {
  let result = modules;

  if (filter?.subject && filter.subject !== 'Semua') {
    result = result.filter((m) => m.subject === filter.subject);
  }

  if (filter?.status && filter.status !== 'semua') {
    result = result.filter((m) => m.status === filter.status);
  }

  if (filter?.search?.trim()) {
    const query = filter.search.trim().toLowerCase();
    result = result.filter(
      (m) =>
        m.title.toLowerCase().includes(query) ||
        m.subject.toLowerCase().includes(query) ||
        m.chapterLabel.toLowerCase().includes(query),
    );
  }

  return result;
}

export async function getBerandaData(): Promise<MobileBerandaResponse> {
  return http.get<MobileBerandaResponse>('/mobile/beranda');
}

export async function getProfileStats(): Promise<UserProfile> {
  if (USE_MOCK) {
    await delay(250);
    return { ...MOCK_HOME_USER };
  }

  const [beranda, peringkat] = await Promise.all([
    http.get<MobileBerandaResponse>('/mobile/beranda'),
    http.get<MobilePeringkatResponse>('/mobile/peringkat?periode=minggu').catch(() => null),
  ]);

  const saya = peringkat?.siswa.find((s) => s.saya) ?? null;

  return {
    id: String(beranda.siswa.id),
    name: beranda.siswa.nama,
    initials: computeInitials(beranda.siswa.nama),
    className: beranda.siswa.kelas,
    schoolName: 'SMA Nusantara',
    weeklyPoints: saya?.poin ?? beranda.statistik.poinSesi,
    weeklyGrowthPercent: 0,
    classRank: saya?.peringkat ?? 1,
    totalStudents: peringkat?.siswa.length ?? 1,
    accuracyPercent: beranda.statistik.akurasi,
    streakDays: beranda.statistik.latihanSelesai,
  };
}

export async function getLiveSessions(): Promise<LiveSession[]> {
  if (USE_MOCK) {
    await delay(200);
    return MOCK_LIVE_SESSIONS.map((session) => ({ ...session }));
  }

  const beranda = await http.get<MobileBerandaResponse>('/mobile/beranda');
  return mapBerandaToLiveSessions(beranda);
}

export async function getPracticeModules(filter?: PracticeFilter): Promise<PracticeModule[]> {
  if (USE_MOCK) {
    await delay(250);
    return filterModules(
      MOCK_HOME_PRACTICE_MODULES.map((m) => ({ ...m })),
      filter,
    );
  }

  const list = await http.get<MobileLatihanItem[]>('/mobile/latihan');
  const modules: PracticeModule[] = list.map((k, idx) => {
    const color = TILE_COLORS[idx % TILE_COLORS.length];
    const selesai = k.skorTerakhir !== null;
    return {
      id: String(k.id),
      chapterLabel: k.bab?.trim() || `Kuis ${k.id}`,
      title: k.judul,
      subject: k.mapel,
      totalQuestions: k.jumlahSoal,
      completedQuestions: selesai ? k.jumlahSoal : 0,
      status: selesai ? 'selesai' : 'baru',
      bestScore: k.skorTerakhir,
      accentBg: color,
      accentText: color,
    };
  });

  return filterModules(modules, filter);
}

export async function getLeaderboard(
  period: LeaderboardPeriod = 'minggu',
  scope: LeaderboardScope = 'kelas',
): Promise<LeaderboardEntryExtended[]> {
  if (USE_MOCK) {
    await delay(300);
    const base = scope === 'sekolah' ? MOCK_SCHOOL_LEADERBOARD : MOCK_CLASS_LEADERBOARD;
    const multiplier = period === 'minggu' ? 1 : period === 'bulan' ? 3 : 8;
    return base.map((entry) => ({
      ...entry,
      points: entry.points * multiplier,
    }));
  }

  const apiPeriod = period === 'bulan' ? 'bulan' : 'minggu';
  const res = await http.get<MobilePeringkatResponse>(`/mobile/peringkat?periode=${apiPeriod}`);
  return res.siswa.map((s) => ({
    id: String(s.id),
    rank: s.peringkat,
    name: s.nama,
    initials: computeInitials(s.nama),
    className: '',
    points: s.poin,
    accuracy: 0,
    isCurrentUser: s.saya,
  }));
}

export async function getTeamLeaderboard(
  period: LeaderboardPeriod = 'minggu',
  myTeamId?: TimId | null,
): Promise<TeamLeaderboardEntry[]> {
  if (USE_MOCK) {
    await delay(300);
    const multiplier = period === 'minggu' ? 1 : period === 'bulan' ? 3 : 8;
    return [...CLASS_TEAMS]
      .sort((a, b) => b.poinMingguIni - a.poinMingguIni)
      .map((t) => ({
        id: t.id,
        name: t.nama,
        members: t.anggota.length + (myTeamId === t.id ? 1 : 0),
        points: t.poinMingguIni * multiplier,
        rankDelta: t.rankDelta,
        isMine: myTeamId === t.id,
      }));
  }

  const apiPeriod = period === 'bulan' ? 'bulan' : 'minggu';
  const res = await http.get<MobilePeringkatResponse>(`/mobile/peringkat?periode=${apiPeriod}`);
  return res.tim.map((t) => {
    const info = CLASS_TEAMS.find((x) => x.id === t.tim);
    return {
      id: t.tim,
      name: info?.nama ?? `Tim ${t.tim}`,
      members: t.jumlahSiswa,
      points: t.poin,
      isMine: myTeamId === t.tim,
    };
  });
}

export async function getNotifications(): Promise<NotificationItem[]> {
  if (USE_MOCK) {
    await delay(200);
    return notificationsStore.map((item) => ({ ...item }));
  }

  const beranda = await http.get<MobileBerandaResponse>('/mobile/beranda');
  const items: NotificationItem[] = [];

  for (const s of beranda.sesiBerlangsung) {
    const id = `sesi-${s.id}`;
    items.push({
      id,
      type: 'live_session',
      title: `Sesi aktif: ${s.nama}`,
      body: `${s.kuisJudul} · Kode room ${s.kodeRoom}`,
      createdAtLabel: 'Berlangsung sekarang',
      isRead: readNotificationIds.has(id),
      roomCode: s.kodeRoom,
    });
  }

  for (const l of beranda.latihanTerakhir) {
    const id = `latihan-${l.percobaanId}`;
    items.push({
      id,
      type: 'info',
      title: `Latihan: ${l.kuisJudul}`,
      body: l.selesaiAt ? `Selesai dengan skor ${l.skor ?? 0}` : 'Sedang berlangsung',
      createdAtLabel: l.selesaiAt ?? l.mulaiAt,
      isRead: readNotificationIds.has(id) || Boolean(l.selesaiAt),
    });
  }

  return items;
}

export async function markNotificationRead(id: string): Promise<void> {
  if (USE_MOCK) {
    await delay(100);
    notificationsStore = notificationsStore.map((item) =>
      item.id === id ? { ...item, isRead: true } : item,
    );
    return;
  }
  readNotificationIds.add(id);
}

// ---------- Endpoint Latihan Mobile ----------

export async function mulaiLatihanApi(kuisId: string | number): Promise<MobileMulaiLatihanResponse> {
  return http.post<MobileMulaiLatihanResponse>(`/mobile/latihan/${kuisId}/mulai`);
}

export async function jawabLatihanApi(
  percobaanId: number,
  body: {
    soalId: number;
    opsiId?: number;
    isian?: string;
    waktuMs?: number;
    yakin?: 'ragu' | 'cukup' | 'yakin';
  },
): Promise<MobileJawabResponse> {
  return http.post<MobileJawabResponse>(`/mobile/latihan/percobaan/${percobaanId}/jawab`, body);
}

export async function hasilLatihanApi(percobaanId: number): Promise<MobileHasilLatihanResponse> {
  return http.get<MobileHasilLatihanResponse>(`/mobile/latihan/percobaan/${percobaanId}/hasil`);
}
