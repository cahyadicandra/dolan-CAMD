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
import { Colors, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { ProfileAvatar } from '../../src/features/profile/components/ProfileAvatar';
import {
  getBadges,
  getGameHistory,
  getStudentProfile,
  updateStudentProfile,
  type EditableStudentProfile,
} from '../../src/services/profileService';
import type { BadgeItem, GameHistoryItem } from '../../src/types/home';

export default function ProfilScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<EditableStudentProfile | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [history, setHistory] = useState<GameHistoryItem[]>([]);

  const loadProfileData = useCallback(async () => {
    const [p, b, h] = await Promise.all([
      getStudentProfile(),
      getBadges(),
      getGameHistory(),
    ]);
    setProfile(p);
    setBadges(b);
    setHistory(h);
  }, []);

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
      'Sesi saat ini akan direset dan kembali ke layar awal.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => router.replace('/'),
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
        {/* Header Profil */}
        <View style={styles.profileCard}>
          <View
            style={[
              styles.cardAccentStrip,
              { backgroundColor: profile.cardAccentColor },
            ]}
          />
          <ProfileAvatar
            initials={profile.initials}
            avatarMode={profile.avatarMode}
            avatarColor={profile.avatarColor}
            avatarEmoji={profile.avatarEmoji}
            frameId={profile.frameId}
            size={84}
          />
          <Text style={styles.nickname}>{profile.nickname}</Text>
          <Text style={styles.fullName}>{profile.fullName}</Text>
          <Text style={styles.meta}>
            {profile.className} · {profile.schoolName}
          </Text>
          {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}

          {profile.favoriteSubjects.length > 0 ? (
            <View style={styles.favRow}>
              {profile.favoriteSubjects.map((sub) => (
                <View key={sub} style={styles.favChip}>
                  <Text style={styles.favChipText}>{sub}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <Pressable
            onPress={() => router.push('/profil/edit' as never)}
            style={({ pressed }) => [
              styles.editButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="create-outline" size={16} color={Colors.primary} />
            <Text style={styles.editButtonText}>Edit profil</Text>
          </Pressable>
        </View>

        {/* Ringkasan Statistik */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{profile.weeklyPoints}</Text>
            <Text style={styles.summaryLabel}>Poin Minggu</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>#{profile.classRank}</Text>
            <Text style={styles.summaryLabel}>Peringkat</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{profile.streakDays} Hari</Text>
            <Text style={styles.summaryLabel}>Beruntun</Text>
          </View>
        </View>

        <View style={styles.extraStatsRow}>
          <View style={styles.extraStatBox}>
            <Text style={styles.extraStatValue}>{profile.totalGames}</Text>
            <Text style={styles.extraStatLabel}>Total game dimainkan</Text>
          </View>
          <View style={styles.extraStatBox}>
            <Text style={styles.extraStatValue}>{profile.accuracyPercent}%</Text>
            <Text style={styles.extraStatLabel}>Rata-rata akurasi</Text>
          </View>
        </View>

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
                    color={badge.unlocked ? Colors.warning : Colors.textMuted}
                  />
                </View>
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
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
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
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  fullName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  meta: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  bio: {
    fontSize: 13,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.sm,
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
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  editButton: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    ...Shadows.card,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: Colors.border,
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
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
  },
  extraStatLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  badgeCard: {
    width: '48.5%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: 6,
    ...Shadows.card,
  },
  badgeCardLocked: {
    backgroundColor: Colors.surfaceMuted,
    opacity: 0.75,
  },
  badgeIconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.warningLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeIconLocked: {
    backgroundColor: Colors.border,
  },
  badgeName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  badgeTextLocked: {
    color: Colors.textSecondary,
  },
  badgeDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 15,
  },
  historyList: {
    gap: Spacing.sm,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  historyBody: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  historyMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  historyPoints: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.success,
  },
  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    ...Shadows.card,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  settingDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
  logoutText: {
    color: Colors.danger,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.88,
  },
});
