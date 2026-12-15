import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../src/components/ui/Petak';
import { Eyebrow } from '../../src/components/ui/Typo';
import { useAuth } from '../../src/context/AuthContext';
import { Colors, Radius, Shadows, Spacing, Fonts, Palette } from '../../src/constants/theme';
import { getTeamById } from '../../src/data/teams';
import { ProfileAvatar } from '../../src/features/profile/components/ProfileAvatar';
import { USE_MOCK } from '../../src/config/env';
import { getBerandaData, getProfileStats } from '../../src/services/homeService';
import {
  getBadges,
  getGameHistory,
  getStudentProfile,
  sinkronkanAkun,
  updateStudentProfile,
  type EditableStudentProfile,
} from '../../src/services/profileService';
import type { BadgeItem, GameHistoryItem } from '../../src/types/home';

export default function ProfilScreen() {
  const router = useRouter();
  const { akun, keluar } = useAuth();
  const kelas = akun?.kelas ?? null;
  const timSaya = getTeamById(akun?.tim);
  const [profile, setProfile] = useState<EditableStudentProfile | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [history, setHistory] = useState<GameHistoryItem[]>([]);

  const loadProfileData = useCallback(async () => {
    // pastikan profil sudah memakai akun terbaru sebelum dibaca
    sinkronkanAkun(akun);
    const [p, b, h, stats, beranda] = await Promise.all([
      getStudentProfile(),
      getBadges(),
      getGameHistory(),
      USE_MOCK ? Promise.resolve(null) : getProfileStats().catch(() => null),
      USE_MOCK ? Promise.resolve(null) : getBerandaData().catch(() => null),
    ]);
    if (stats) {
      setProfile({
        ...p,
        weeklyPoints: stats.weeklyPoints,
        classRank: stats.classRank,
        accuracyPercent: stats.accuracyPercent,
        totalGames: (beranda?.statistik.latihanSelesai ?? 0) + (beranda?.statistik.sesiDiikuti ?? 0),
      });
    } else {
      setProfile(p);
    }
    setBadges(b);
    if (beranda) {
      setHistory(
        beranda.latihanTerakhir.map((l) => ({
          id: String(l.percobaanId),
          dateLabel: l.selesaiAt ?? l.mulaiAt,
          mode: 'Latihan Mandiri',
          title: l.kuisJudul,
          points: l.skor ?? 0,
        })),
      );
    } else {
      setHistory(h);
    }
  }, [akun]);

  useFocusEffect(
    useCallback(() => {
      loadProfileData();
    }, [loadProfileData]),
  );

  const handleToggleSetting = async (
    key: 'soundEnabled' | 'vibrationEnabled',
    value: boolean,
  ) => {
    if (!profile) return;
    const updated = await updateStudentProfile({
      settings: {
        ...profile.settings,
        [key]: value,
      },
    });
    setProfile(updated);
  };

  const handleLogout = () => {
    Alert.alert(
      'Keluar dari akun?',
      'Kamu perlu masuk lagi dengan email dan kata sandi.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: async () => {
            await keluar();
            router.replace('/(auth)/masuk');
          },
        },
      ],
    );
  };

  if (!profile) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header profil */}
        <View style={[styles.header, { borderLeftWidth: 3, borderLeftColor: profile.cardAccentColor, paddingLeft: Spacing.md }]}>
          <View style={styles.headerRow}>
            <ProfileAvatar
              initials={profile.initials}
              avatarMode={profile.avatarMode}
              avatarColor={profile.avatarColor}
              avatarEmoji={profile.avatarEmoji}
              frameId={profile.frameId}
              size={72}
            />
            <View style={styles.headerText}>
              <Eyebrow numberOfLines={1} style={!kelas && { color: Colors.textMuted }}>
                {kelas ? `${kelas.nama} · ${kelas.sekolah.nama}` : 'Belum gabung kelas'}
              </Eyebrow>
              <Text style={styles.nickname}>{profile.nickname}</Text>
              <Text style={styles.fullName}>
                {profile.fullName || akun?.email}
              </Text>
            </View>
          </View>

          {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
          {profile.favoriteSubjects.length > 0 ? (
            <Text style={styles.favLine}>
              Mapel favorit: <Text style={styles.favStrong}>{profile.favoriteSubjects.join(', ')}</Text>
            </Text>
          ) : null}

          <Pressable
            onPress={() => router.push('/profil/edit' as never)}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Text style={styles.editButtonText}>Ubah profil</Text>
          </Pressable>
        </View>

        {/* Ringkasan, satu strip */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{profile.weeklyPoints}</Text>
            <Text style={styles.summaryLabel}>poin minggu ini</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{kelas ? `#${profile.classRank}` : '–'}</Text>
            <Text style={styles.summaryLabel}>di kelas</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{profile.accuracyPercent}%</Text>
            <Text style={styles.summaryLabel}>akurasi</Text>
          </View>
        </View>
        <Text style={styles.summaryFoot}>
          {profile.totalGames} game dimainkan · {profile.streakDays} hari beruntun
        </Text>

        {/* Lencana */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lencana</Text>
          <View style={styles.badgesGrid}>
            {badges.map((badge) => (
              <View
                key={badge.id}
                style={[
                  styles.badgeCard,
                  !badge.unlocked && styles.badgeCardLocked,
                ]}
              >
                <View
                  style={[
                    styles.badgeIconCircle,
                    !badge.unlocked && styles.badgeIconLocked,
                  ]}
                >
                  <Ionicons
                    name={badge.iconName as keyof typeof Ionicons.glyphMap}
                    size={22}
                    color={badge.unlocked ? Palette.ink : Colors.textMuted}
                  />
                </View>
                <View style={styles.badgeBody}>
                  <Text
                    style={[
                      styles.badgeName,
                      !badge.unlocked && styles.badgeTextLocked,
                    ]}
                  >
                    {badge.name}
                  </Text>
                  <Text style={styles.badgeDesc}>{badge.description}</Text>
                </View>
                {!badge.unlocked ? <Ionicons name="lock-closed" size={14} color={Colors.textMuted} /> : null}
              </View>
            ))}
          </View>
        </View>

        {/* Riwayat Game */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Riwayat game</Text>
          <View style={styles.historyList}>
            {history.map((item) => (
              <View key={item.id} style={styles.historyRow}>
                <View style={styles.historyBody}>
                  <Text style={styles.historyTitle}>{item.title}</Text>
                  <Text style={styles.historyMeta}>
                    {item.mode} · {item.dateLabel}
                    {item.rank ? ` · Peringkat #${item.rank}` : ''}
                  </Text>
                </View>
                <Text style={styles.historyPoints}>+{item.points}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Kelas & tim */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kelas & Tim</Text>
          <Pressable
            onPress={() => router.push('/kelas/gabung' as never)}
            style={({ pressed }) => [styles.historyRow, pressed && styles.pressed]}
          >
            <View style={styles.historyBody}>
              <Text style={styles.historyTitle}>{kelas ? kelas.nama : 'Belum gabung kelas'}</Text>
              <Text style={styles.historyMeta}>
                {kelas ? kelas.sekolah.nama : 'Pindai QR kelas dari guru untuk bergabung'}
              </Text>
            </View>
            <Text style={styles.kelasAction}>{kelas ? 'Kelola' : 'Gabung'}</Text>
          </Pressable>

          {kelas ? (
            <Pressable
              onPress={() => router.push('/tim' as never)}
              style={({ pressed }) => [styles.historyRow, styles.teamRow, pressed && styles.pressed]}
            >
              {timSaya ? (
                <Petak color={timSaya.warna} radius={9} depth={3} style={styles.teamTile}>
                  <Text style={styles.teamTileLetter}>{timSaya.id}</Text>
                </Petak>
              ) : null}
              <View style={styles.historyBody}>
                <Text style={styles.historyTitle}>
                  {timSaya ? `Tim ${timSaya.nama}` : 'Belum gabung tim'}
                </Text>
                <Text style={styles.historyMeta}>
                  {timSaya
                    ? `Tim Rebut Sawah · ${kelas.nama}`
                    : 'Pilih tim di kelasmu untuk Rebut Sawah & peringkat tim'}
                </Text>
              </View>
              <Text style={styles.kelasAction}>{timSaya ? 'Lihat' : 'Gabung'}</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Pengaturan */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pengaturan</Text>
          <View style={styles.settingsCard}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Efek suara</Text>
              <Switch
                value={profile.settings.soundEnabled}
                onValueChange={(v) => handleToggleSetting('soundEnabled', v)}
                trackColor={{ true: Colors.primary, false: Colors.border }}
              />
            </View>
            <View style={styles.settingDivider} />
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Getar (haptic)</Text>
              <Switch
                value={profile.settings.vibrationEnabled}
                onValueChange={(v) =>
                  handleToggleSetting('vibrationEnabled', v)
                }
                trackColor={{ true: Colors.primary, false: Colors.border }}
              />
            </View>
          </View>
        </View>

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
          <Text style={styles.logoutText}>Keluar</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadows.card,
  },
  cardAccentStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
  },
  nickname: {
    fontFamily: Fonts.display,
    fontSize: 32,
    lineHeight: 34,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  fullName: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  meta: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  bio: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  favRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  favChip: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  favChipText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.primary,
  },
  editButton: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  editButtonText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  summaryCard: {
    flexDirection: 'row',
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  summaryItem: {
    flex: 1,
  },
  summaryValue: {
    fontFamily: Fonts.display,
    fontSize: 26,
    letterSpacing: -0.6,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderStrong,
    marginHorizontal: Spacing.md,
  },
  extraStatsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  extraStatBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  extraStatValue: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 18,
    color: Colors.primary,
  },
  extraStatLabel: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  badgesGrid: {
    gap: 0,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  badgeCardLocked: {
    opacity: 0.55,
  },
  badgeIconCircle: {
    width: 40,
    height: 42,
    borderRadius: 11,
    backgroundColor: Palette.tileB,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconLocked: {
    backgroundColor: Colors.surfaceMuted,
  },
  badgeName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  badgeTextLocked: {
    color: Colors.textSecondary,
  },
  badgeDesc: {
    fontFamily: Fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.textSecondary,
  },
  historyList: {
    gap: 0,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  historyBody: {
    flex: 1,
    gap: 2,
  },
  historyTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  historyMeta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  historyPoints: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.success,
  },
  settingsCard: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  settingDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderStrong,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  logoutText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.danger,
  },
  pressed: {
    opacity: 0.88,
  },
  header: {
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  favLine: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  favStrong: {
    fontFamily: Fonts.bodySemi,
    color: Colors.textPrimary,
  },
  summaryFoot: {
    marginTop: -Spacing.md,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textMuted,
  },
  badgeBody: {
    flex: 1,
    gap: 2,
  },
  kelasAction: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
  teamRow: {
    gap: Spacing.md,
  },
  teamTile: {
    width: 34,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamTileLetter: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Palette.ink,
  },
});
