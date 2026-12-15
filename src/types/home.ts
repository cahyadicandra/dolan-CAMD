import type { UserProfile } from './common';

export type { UserProfile };

export interface LiveSession {
  id: string;
  roomCode: string;
  title: string;
  subject: string;
  chapter: string;
  teacherName: string;
  joinedCount: number;
  isLive: boolean;
}

export interface PracticeModule {
  id: string;
  chapterLabel: string;
  title: string;
  subject: string;
  totalQuestions: number;
  completedQuestions: number;
  status: 'lanjutkan' | 'baru' | 'selesai';
  bestScore?: number | null;
  accentBg: string;
  accentText: string;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  initials: string;
  className: string;
  points: number;
  accuracy: number;
  isCurrentUser?: boolean;
}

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

export interface TeamLeaderboardEntry {
  /** huruf tim A–D, sama dengan warna petak */
  id: 'A' | 'B' | 'C' | 'D';
  name: string;
  members: number;
  points: number;
  rankDelta?: number;
  isMine?: boolean;
}
