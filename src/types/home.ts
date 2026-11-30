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
