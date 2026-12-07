import {
  MOCK_BADGES,
  MOCK_GAME_HISTORY,
  MOCK_HOME_USER,
} from '../data/home';
import type { BadgeItem, GameHistoryItem } from '../types/home';

export type AvatarMode = 'initials' | 'emoji';

export interface ProfileSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  theme: 'terang' | 'otomatis';
}

export interface EditableStudentProfile {
  id: string;
  nickname: string;
  fullName: string;
  initials: string;
  className: string;
  schoolName: string;
  bio: string;
  avatarMode: AvatarMode;
  avatarColor: string;
  avatarEmoji: string;
  frameId: string;
  cardAccentColor: string;
  favoriteSubjects: string[];
  weeklyPoints: number;
  classRank: number;
  streakDays: number;
  totalGames: number;
  accuracyPercent: number;
  settings: ProfileSettings;
}

export interface FrameOption {
  id: string;
  label: string;
  borderColor: string;
  requiredBadgeId?: string;
  requiredBadgeName?: string;
}

export const AVATAR_COLORS = [
  '#45C9AD',
  '#8086F2',
  '#F59E3B',
  '#EE8FBF',
  '#F2AD55',
  '#F7D774',
  '#6FB7F2',
  '#EF6B7B',
] as const;

export const CARD_ACCENT_COLORS = [
  '#F59E3B',
  '#8086F2',
  '#45C9AD',
  '#EE8FBF',
  '#F2AD55',
  '#F7D774',
] as const;

export const EMOJI_OPTIONS = [
  '🦊',
  '🐼',
  '🦁',
  '🐸',
  '🦉',
  '🚀',
  '⚡',
  '🎯',
  '📚',
  '🌟',
  '🧠',
  '🏆',
] as const;

export const SUBJECT_OPTIONS = [
  'Matematika',
  'Biologi',
  'Fisika',
  'Kimia',
  'Bahasa Indonesia',
  'Bahasa Inggris',
] as const;

export const FRAME_OPTIONS: FrameOption[] = [
  { id: 'default', label: 'Polos', borderColor: 'rgba(255, 255, 255, 0.2)' },
  {
    id: 'kilat',
    label: 'Kilat',
    borderColor: '#F59E3B',
    requiredBadgeId: 'badge-kilat',
    requiredBadgeName: 'Kilat',
  },
  {
    id: 'perfect',
    label: 'Juara',
    borderColor: '#8086F2',
    requiredBadgeId: 'badge-perfect',
    requiredBadgeName: 'Perfect 10',
  },
  {
    id: 'petani',
    label: 'Sawah',
    borderColor: '#45C9AD',
    requiredBadgeId: 'badge-petani',
    requiredBadgeName: 'Petani Ulung',
  },
];

let profileStore: EditableStudentProfile = {
  id: MOCK_HOME_USER.id,
  nickname: MOCK_HOME_USER.name,
  fullName: 'Rara Ayuningtyas',
  initials: MOCK_HOME_USER.initials,
  className: MOCK_HOME_USER.className,
  schoolName: MOCK_HOME_USER.schoolName,
  bio: 'Suka matematika & kuis cepat di kelas.',
  avatarMode: 'initials',
  avatarColor: '#45C9AD',
  avatarEmoji: '🦊',
  frameId: 'kilat',
  cardAccentColor: '#F59E3B',
  favoriteSubjects: ['Matematika', 'Fisika'],
  weeklyPoints: MOCK_HOME_USER.weeklyPoints,
  classRank: MOCK_HOME_USER.classRank,
  streakDays: MOCK_HOME_USER.streakDays,
  totalGames: 24,
  accuracyPercent: MOCK_HOME_USER.accuracyPercent,
  settings: {
    soundEnabled: true,
    vibrationEnabled: true,
    theme: 'terang',
  },
};

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

let badgesStore: BadgeItem[] = MOCK_BADGES.map((b) => ({ ...b }));

/** id akun yang datanya sedang dipakai profileStore */
let akunTersinkron: number | null = null;

/**
 * Samakan profil dengan akun yang sedang masuk (dipanggil AuthContext tiap akun berubah).
 * Akun baru: identitas diambil dari akun, kustomisasi direset agar tidak bocor dari akun sebelumnya.
 * Akun yang sama: nama panggilan & kustomisasi tetap, hanya kelas & sekolah yang diperbarui.
 */
export function sinkronkanAkun(
  akun: { id: number; nama: string; kelas: { nama: string; sekolah: { nama: string } } | null } | null,
) {
  if (!akun) {
    akunTersinkron = null;
    return;
  }
  if (akunTersinkron !== akun.id) {
    akunTersinkron = akun.id;
    const panggilan = akun.nama.trim().split(/\s+/)[0] ?? akun.nama;
    profileStore = {
      ...profileStore,
      id: String(akun.id),
      nickname: panggilan,
      fullName: akun.nama,
      initials: computeInitials(panggilan),
      bio: '',
      avatarMode: 'initials',
      avatarColor: AVATAR_COLORS[0],
      avatarEmoji: EMOJI_OPTIONS[0],
      frameId: 'default',
      cardAccentColor: CARD_ACCENT_COLORS[0],
      favoriteSubjects: [],
      settings: {
        soundEnabled: true,
        vibrationEnabled: true,
        theme: 'terang',
      },
    };
  }
  profileStore = {
    ...profileStore,
    className: akun.kelas?.nama ?? '',
    schoolName: akun.kelas?.sekolah.nama ?? '',
  };
}

export async function getStudentProfile(): Promise<EditableStudentProfile> {
  return {
    ...profileStore,
    favoriteSubjects: [...profileStore.favoriteSubjects],
    settings: { ...profileStore.settings },
  };
}

/**
 * TODO(Cahya): Sambungkan dengan useSession().updateProfile() setelah SessionContext tersedia.
 */
export async function updateStudentProfile(
  patch: Partial<EditableStudentProfile>,
): Promise<EditableStudentProfile> {
  const nextNickname = patch.nickname ?? profileStore.nickname;
  profileStore = {
    ...profileStore,
    ...patch,
    initials: computeInitials(nextNickname),
    settings: {
      ...profileStore.settings,
      ...(patch.settings ?? {}),
    },
  };
  return getStudentProfile();
}

export async function getBadges(): Promise<BadgeItem[]> {
  return badgesStore.map((b) => ({ ...b }));
}

export function unlockBadge(badgeId: string): void {
  badgesStore = badgesStore.map((b) =>
    b.id === badgeId && !b.unlocked
      ? { ...b, unlocked: true, unlockedAt: 'Hari ini' }
      : b,
  );
}

export async function getGameHistory(): Promise<GameHistoryItem[]> {
  return MOCK_GAME_HISTORY.map((h) => ({ ...h }));
}

const BLOCKED_WORDS = ['anjing', 'bangsat', 'goblok', 'tolol', 'babi'];

export function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
}
