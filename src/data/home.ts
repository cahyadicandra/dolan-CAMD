import type {
  BadgeItem,
  GameHistoryItem,
  LeaderboardEntry,
  LeaderboardEntryExtended,
  LiveSession,
  NotificationItem,
  PracticeModule,
  TeamLeaderboardEntry,
  UserProfile,
} from '../types/home';

export const MOCK_USER: UserProfile = {
  id: 'usr-01',
  name: 'Rara',
  initials: 'RA',
  className: 'XII IPA 2',
  schoolName: 'SMA Nusantara',
  weeklyPoints: 940,
  weeklyGrowthPercent: 20,
  classRank: 2,
  totalStudents: 32,
  accuracyPercent: 78,
  streakDays: 4,
};

export const MOCK_LIVE_SESSION: LiveSession = {
  id: 'live-01',
  roomCode: '482 913',
  title: 'Speed Clash Matematika · Bab 3',
  subject: 'Matematika',
  chapter: 'Bab 3',
  teacherName: 'Bu Sari',
  joinedCount: 18,
  isLive: true,
};

export const MOCK_PRACTICE_MODULES: PracticeModule[] = [
  {
    id: 'prac-01',
    chapterLabel: 'Bab 3',
    title: 'Barisan dan deret',
    subject: 'Matematika',
    totalQuestions: 9,
    completedQuestions: 0,
    status: 'baru',
    accentBg: 'rgba(242, 173, 85, 0.18)',
    accentText: '#F2AD55',
  },
  {
    id: 'prac-02',
    chapterLabel: 'Bab 2',
    title: 'Sistem gerak manusia',
    subject: 'Biologi',
    totalQuestions: 3,
    completedQuestions: 0,
    status: 'baru',
    accentBg: 'rgba(128, 134, 242, 0.2)',
    accentText: '#A9ADFF',
  },
  {
    id: 'prac-03',
    chapterLabel: 'Bab 4',
    title: 'Hukum Newton & Gerak',
    subject: 'Fisika',
    totalQuestions: 3,
    completedQuestions: 3,
    status: 'selesai',
    accentBg: 'rgba(69, 201, 173, 0.18)',
    accentText: '#45C9AD',
  },
  {
    id: 'prac-04',
    chapterLabel: 'Bab 1',
    title: 'Larutan Asam dan Basa',
    subject: 'Kimia',
    totalQuestions: 2,
    completedQuestions: 0,
    status: 'baru',
    accentBg: 'rgba(238, 143, 191, 0.18)',
    accentText: '#EE8FBF',
  },
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'lb-1',
    rank: 1,
    name: 'Dimas Pratama',
    initials: 'DP',
    className: 'XII IPA 2',
    points: 1020,
    accuracy: 89,
  },
  {
    id: 'lb-2',
    rank: 2,
    name: 'Rara',
    initials: 'RA',
    className: 'XII IPA 2',
    points: 940,
    accuracy: 78,
    isCurrentUser: true,
  },
  {
    id: 'lb-3',
    rank: 3,
    name: 'Nadia Kusuma',
    initials: 'NK',
    className: 'XII IPA 2',
    points: 895,
    accuracy: 82,
  },
  {
    id: 'lb-4',
    rank: 4,
    name: 'Bima Sakti',
    initials: 'BS',
    className: 'XII IPA 2',
    points: 840,
    accuracy: 74,
  },
  {
    id: 'lb-5',
    rank: 5,
    name: 'Alya Putri',
    initials: 'AP',
    className: 'XII IPA 2',
    points: 790,
    accuracy: 71,
  },
  {
    id: 'lb-6',
    rank: 6,
    name: 'Fajar Ramadhan',
    initials: 'FR',
    className: 'XII IPA 2',
    points: 760,
    accuracy: 69,
  },
  {
    id: 'lb-7',
    rank: 7,
    name: 'Intan Permata',
    initials: 'IP',
    className: 'XII IPA 2',
    points: 715,
    accuracy: 66,
  },
];

export const MOCK_HOME_USER: UserProfile = {
  ...MOCK_USER,
};

export const MOCK_LIVE_SESSIONS: LiveSession[] = [MOCK_LIVE_SESSION];

export const MOCK_HOME_PRACTICE_MODULES: PracticeModule[] = [
  ...MOCK_PRACTICE_MODULES,
];

export const MOCK_CLASS_LEADERBOARD: LeaderboardEntryExtended[] =
  MOCK_LEADERBOARD.map((entry, idx) => ({
    ...entry,
    rankDelta: [0, 1, -1, 0, 2, -1, 0][idx] ?? 0,
  }));

export const MOCK_SCHOOL_LEADERBOARD: LeaderboardEntryExtended[] = [
  {
    id: 'lb-s1',
    rank: 1,
    name: 'Rafi Akbar',
    initials: 'RA',
    className: 'XII IPA 1',
    schoolName: 'SMA Nusantara',
    points: 1240,
    accuracy: 93,
    rankDelta: 0,
  },
  {
    id: 'lb-s2',
    rank: 2,
    name: 'Dimas Pratama',
    initials: 'DP',
    className: 'XII IPA 2',
    schoolName: 'SMA Nusantara',
    points: 1020,
    accuracy: 89,
    rankDelta: 2,
  },
  {
    id: 'lb-s3',
    rank: 3,
    name: 'Sinta Dewi',
    initials: 'SD',
    className: 'XII IPS 1',
    schoolName: 'SMA Nusantara',
    points: 985,
    accuracy: 86,
    rankDelta: -1,
  },
  {
    id: 'lb-s4',
    rank: 4,
    name: 'Rara',
    initials: 'RA',
    className: 'XII IPA 2',
    schoolName: 'SMA Nusantara',
    points: 940,
    accuracy: 78,
    rankDelta: 1,
    isCurrentUser: true,
  },
  {
    id: 'lb-s5',
    rank: 5,
    name: 'Nadia Kusuma',
    initials: 'NK',
    className: 'XII IPA 2',
    schoolName: 'SMA Nusantara',
    points: 895,
    accuracy: 82,
    rankDelta: -1,
  },
  {
    id: 'lb-s6',
    rank: 6,
    name: 'Bima Sakti',
    initials: 'BS',
    className: 'XII IPA 2',
    schoolName: 'SMA Nusantara',
    points: 840,
    accuracy: 74,
    rankDelta: 0,
  },
  {
    id: 'lb-s7',
    rank: 7,
    name: 'Alya Putri',
    initials: 'AP',
    className: 'XII IPA 2',
    schoolName: 'SMA Nusantara',
    points: 790,
    accuracy: 71,
    rankDelta: 2,
  },
  {
    id: 'lb-s8',
    rank: 8,
    name: 'Fajar Ramadhan',
    initials: 'FR',
    className: 'XII IPS 2',
    schoolName: 'SMA Nusantara',
    points: 745,
    accuracy: 69,
    rankDelta: -2,
  },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'live_session',
    title: 'Bu Sari memulai Speed Clash Matematika',
    body: 'Bab 3 · Barisan & Deret sedang berlangsung. Ketuk untuk gabung!',
    createdAtLabel: '2 menit lalu',
    isRead: false,
    roomCode: '482913',
  },
  {
    id: 'notif-2',
    type: 'rank_up',
    title: 'Kamu naik ke peringkat #2!',
    body: 'Naik 1 peringkat di kelas XII IPA 2 minggu ini.',
    createdAtLabel: '1 jam lalu',
    isRead: false,
  },
  {
    id: 'notif-3',
    type: 'badge_unlocked',
    title: 'Lencana baru: Kilat ⚡',
    body: 'Kamu menjawab soal kuis kurang dari 3 detik.',
    createdAtLabel: 'Kemarin',
    isRead: true,
  },
];

export const MOCK_BADGES: BadgeItem[] = [
  {
    id: 'badge-kilat',
    name: 'Kilat',
    description: 'Jawab soal kuis dalam waktu kurang dari 3 detik.',
    iconName: 'flash',
    unlocked: true,
    unlockedAt: '29 Nov 2026',
  },
  {
    id: 'badge-perfect',
    name: 'Perfect 10',
    description: 'Raih skor sempurna pada 1 modul latihan.',
    iconName: 'ribbon',
    unlocked: true,
    unlockedAt: '27 Nov 2026',
  },
  {
    id: 'badge-petani',
    name: 'Petani Ulung',
    description: 'Menangkan mode Rebut Sawah di kelas.',
    iconName: 'leaf',
    unlocked: false,
  },
  {
    id: 'badge-streak',
    name: '7 Hari Beruntun',
    description: 'Selesaikan latihan atau kuis 7 hari berturut-turut.',
    iconName: 'flame',
    unlocked: false,
  },
];

export const MOCK_GAME_HISTORY: GameHistoryItem[] = [
  {
    id: 'hist-1',
    dateLabel: '30 Nov 2026',
    mode: 'Speed Clash',
    title: 'Matematika · Bab 3',
    rank: 2,
    points: 420,
  },
  {
    id: 'hist-2',
    dateLabel: '29 Nov 2026',
    mode: 'Latihan Mandiri',
    title: 'Fisika · Hukum Newton & Gerak',
    points: 100,
  },
  {
    id: 'hist-3',
    dateLabel: '27 Nov 2026',
    mode: 'Rebut Sawah',
    title: 'Biologi · Sistem Gerak',
    rank: 3,
    points: 310,
  },
];

/** Klasemen tim Rebut Sawah di kelas (poin = total panen tim di sesi Territory Grid). */
export const MOCK_TEAM_LEADERBOARD: TeamLeaderboardEntry[] = [
  { id: 'A', name: 'Komering', members: 8, points: 2140, rankDelta: 1, isMine: true },
  { id: 'C', name: 'Musi', members: 8, points: 2060, rankDelta: -1 },
  { id: 'B', name: 'Ogan', members: 8, points: 1880, rankDelta: 0 },
  { id: 'D', name: 'Lematang', members: 8, points: 1720, rankDelta: 0 },
];
