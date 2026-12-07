import {
  MOCK_CLASS_LEADERBOARD,
  MOCK_HOME_PRACTICE_MODULES,
  MOCK_HOME_USER,
  MOCK_LIVE_SESSIONS,
  MOCK_NOTIFICATIONS,
  MOCK_SCHOOL_LEADERBOARD,
} from '../data/home';
import { CLASS_TEAMS } from '../data/teams';
import type { TimId } from '../types/api';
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

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let notificationsStore: NotificationItem[] = MOCK_NOTIFICATIONS.map((item) => ({
  ...item,
}));

export async function getProfileStats(): Promise<UserProfile> {
  await delay(250);
  return { ...MOCK_HOME_USER };
}

export async function getLiveSessions(): Promise<LiveSession[]> {
  await delay(200);
  return MOCK_LIVE_SESSIONS.map((session) => ({ ...session }));
}

export async function getPracticeModules(
  filter?: PracticeFilter,
): Promise<PracticeModule[]> {
  await delay(250);
  let modules = MOCK_HOME_PRACTICE_MODULES.map((m) => ({ ...m }));

  if (filter?.subject && filter.subject !== 'Semua') {
    modules = modules.filter((m) => m.subject === filter.subject);
  }

  if (filter?.status && filter.status !== 'semua') {
    modules = modules.filter((m) => m.status === filter.status);
  }

  if (filter?.search?.trim()) {
    const query = filter.search.trim().toLowerCase();
    modules = modules.filter(
      (m) =>
        m.title.toLowerCase().includes(query) ||
        m.subject.toLowerCase().includes(query) ||
        m.chapterLabel.toLowerCase().includes(query),
    );
  }

  return modules;
}

export async function getLeaderboard(
  period: LeaderboardPeriod = 'minggu',
  scope: LeaderboardScope = 'kelas',
): Promise<LeaderboardEntryExtended[]> {
  await delay(300);
  const base =
    scope === 'sekolah' ? MOCK_SCHOOL_LEADERBOARD : MOCK_CLASS_LEADERBOARD;

  const multiplier = period === 'minggu' ? 1 : period === 'bulan' ? 3 : 8;

  return base.map((entry) => ({
    ...entry,
    points: entry.points * multiplier,
  }));
}

export async function getTeamLeaderboard(
  period: LeaderboardPeriod = 'minggu',
  myTeamId?: TimId | null,
): Promise<TeamLeaderboardEntry[]> {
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

export async function getNotifications(): Promise<NotificationItem[]> {
  await delay(200);
  return notificationsStore.map((item) => ({ ...item }));
}

export async function markNotificationRead(id: string): Promise<void> {
  await delay(100);
  notificationsStore = notificationsStore.map((item) =>
    item.id === id ? { ...item, isRead: true } : item,
  );
}
