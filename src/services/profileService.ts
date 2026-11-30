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
  '#10B981',
  '#2B5BF5',
  '#F97316',
  '#8B5CF6',
  '#EC4899',
  '#0EA5E9',
  '#EAB308',
  '#EF4444',
] as const;

export const CARD_ACCENT_COLORS = [
  '#2B5BF5',
  '#10B981',
  '#F97316',
  '#8B5CF6',
  '#EC4899',
  '#0F172A',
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
  { id: 'default', label: 'Polos', borderColor: '#E2E8F0' },
  {
    id: 'kilat',
    label: 'Kilat',
    borderColor: '#F59E0B',
    requiredBadgeId: 'badge-kilat',
    requiredBadgeName: 'Kilat',
  },
  {
    id: 'perfect',
    label: 'Juara',
    borderColor: '#2B5BF5',
    requiredBadgeId: 'badge-perfect',
    requiredBadgeName: 'Perfect 10',
  },
  {
    id: 'petani',
    label: 'Sawah',
    borderColor: '#10B981',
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
  avatarColor: '#10B981',
  avatarEmoji: '🦊',
  frameId: 'kilat',
  cardAccentColor: '#2B5BF5',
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
  return MOCK_BADGES.map((b) => ({ ...b }));
}

export async function getGameHistory(): Promise<GameHistoryItem[]> {
  return MOCK_GAME_HISTORY.map((h) => ({ ...h }));
}

const BLOCKED_WORDS = ['anjing', 'bangsat', 'goblok', 'tolol', 'babi'];

export function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
}
