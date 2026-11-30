import type {
  LeaderboardEntry,
  LiveSession,
  PracticeModule,
  UserProfile,
} from './index';

export type {
  LeaderboardEntry,
  LiveSession,
  PracticeModule,
  UserProfile,
};

export type PracticeStatusFilter = 'semua' | 'baru' | 'lanjutkan' | 'selesai';

export interface PracticeFilter {
  subject?: string;
  status?: PracticeStatusFilter;
  search?: string;
}

export type LeaderboardPeriod = 'minggu' | 'bulan' | 'semua';
export type LeaderboardScope = 'kelas' | 'sekolah';

export interface LeaderboardEntryExtended extends LeaderboardEntry {
  rankDelta?: number; // positif = naik, negatif = turun, 0 = tetap
  schoolName?: string;
}

export interface NotificationItem {
  id: string;
  type: 'live_session' | 'rank_up' | 'badge_unlocked' | 'info';
  title: string;
  body: string;
  createdAtLabel: string;
  isRead: boolean;
  roomCode?: string;
}

export interface BadgeItem {
  id: string;
  name: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface GameHistoryItem {
  id: string;
  dateLabel: string;
  mode: 'Speed Clash' | 'Rebut Sawah' | 'Latihan Mandiri';
  title: string;
  rank?: number;
  points: number;
}

export interface HomeData {
  profile: UserProfile;
  liveSessions: LiveSession[];
  practiceModules: PracticeModule[];
  unreadNotificationsCount: number;
}
