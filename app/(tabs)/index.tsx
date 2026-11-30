import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing } from '../../src/constants/theme';
import {
  HomeSkeleton,
  LiveBannerCard,
  PracticeCard,
  StatCard,
  useHomeData,
} from '../../src/features/home';

function getDynamicGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export default function BerandaScreen() {
  const router = useRouter();
  const { data, loading, error, refresh, refreshLiveSessions } = useHomeData();
  const [refreshing, setRefreshing] = useState(false);

  // Refresh data saat layar kembali fokus (mis. setelah membaca notifikasi)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Polling jumlah siswa sesi live tiap 10 detik & saat app kembali aktif
  useEffect(() => {
    const intervalId = setInterval(() => {
      refreshLiveSessions();
    }, 10000);

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshLiveSessions();
      }
    });

    return () => {
      clearInterval(intervalId);
      subscription.remove();
    };
  }, [refreshLiveSessions]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const practiceModules = data?.practiceModules;
  const topPracticeModules = useMemo(() => {
    if (!practiceModules) return [];
    const statusPriority = { lanjutkan: 0, baru: 1, selesai: 2 } as const;
    return [...practiceModules]
      .sort((a, b) => statusPriority[a.status] - statusPriority[b.status])
      .slice(0, 3);
  }, [practiceModules]);

  const formatPoints = useCallback((n: number) => String(n), []);
  const formatRank = useCallback((n: number) => `#${Math.max(1, n)}`, []);
  const formatPercent = useCallback((n: number) => `${n}%`, []);

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />
        <HomeSkeleton />
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="dark" />
        <View style={styles.errorContainer}>
          <Ionicons
            name="cloud-offline-outline"
            size={44}
            color={Colors.textMuted}
          />
          <Text style={styles.errorTitle}>Gagal memuat beranda</Text>
          <Text style={styles.errorSubtitle}>{error}</Text>
          <Pressable
            onPress={refresh}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.retryText}>Coba lagi</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) return null;

  const { profile, liveSessions, unreadNotificationsCount } = data;
  const activeSession = liveSessions.find((s) => s.isLive) ?? null;

  const weeklyProgress = Math.min(1, profile.weeklyPoints / 1200);
  const rankProgress =
    profile.totalStudents > 1
      ? 1 - (profile.classRank - 1) / profile.totalStudents
      : 1;
  const growthPrefix = profile.weeklyGrowthPercent >= 0 ? '+' : '';
  const growthColor =
    profile.weeklyGrowthPercent >= 0 ? Colors.success : Colors.danger;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header Profile */}
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{profile.initials}</Text>
            </View>
            <View>
              <Text style={styles.classText}>
                {profile.className} · {profile.schoolName}
              </Text>
              <Text style={styles.greeting}>
                {getDynamicGreeting()}, {profile.name}
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.notifButton}
            onPress={() => router.push('/notifikasi' as never)}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={Colors.textPrimary}
            />
            {unreadNotificationsCount > 0 ? (
              <View style={styles.notifBadge} />
            ) : null}
          </Pressable>
        </View>

        {/* Live Session Banner */}
        <LiveBannerCard
          session={activeSession}
          onJoinPress={() => {
            if (!activeSession) return;
            router.push({
              pathname: '/arena/join',
              params: { code: activeSession.roomCode.replace(/\s/g, '') },
            });
          }}
          onPracticePress={() => router.push('/(tabs)/latihan')}
        />

        {/* Room Code Shortcut Card */}
        <Pressable
          style={({ pressed }) => [styles.roomCard, pressed && styles.pressed]}
          onPress={() => router.push('/arena/join')}
        >
          <View style={styles.qrIconBox}>
            <Ionicons name="qr-code-outline" size={22} color={Colors.primary} />
          </View>
          <View style={styles.roomCardBody}>
            <Text style={styles.roomCardTitle}>Punya kode room?</Text>
            <Text style={styles.roomCardSubtitle}>
              Ketik kode atau pindai QR di smartboard
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={Colors.textMuted}
          />
        </Pressable>

        {/* 3 Stats Cards */}
        <View style={styles.statsRow}>
          <StatCard
            label="Poin minggu ini"
            value={String(profile.weeklyPoints)}
            numericValue={profile.weeklyPoints}
            formatValue={formatPoints}
            caption={`${growthPrefix}${profile.weeklyGrowthPercent}%`}
            accentColor={Colors.orange}
            captionColor={growthColor}
            progress={weeklyProgress}
          />
          <StatCard
            label="Peringkat kelas"
            value={`#${profile.classRank}`}
            numericValue={profile.classRank}
            formatValue={formatRank}
            caption={`dari ${profile.totalStudents}`}
            accentColor={Colors.primary}
            progress={rankProgress}
          />
          <StatCard
            label="Akurasi"
            value={`${profile.accuracyPercent}%`}
            numericValue={profile.accuracyPercent}
            formatValue={formatPercent}
            caption={`${profile.streakDays} hari beruntun`}
            accentColor={Colors.success}
            progress={profile.accuracyPercent / 100}
          />
        </View>

        {/* Latihan Mandiri */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Latihan mandiri</Text>
          <Pressable onPress={() => router.push('/(tabs)/latihan')}>
            <Text style={styles.seeAll}>Semua</Text>
          </Pressable>
        </View>

        {topPracticeModules.length === 0 ? (
          <View style={styles.emptyPracticeCard}>
            <Text style={styles.emptyPracticeText}>
              Belum ada modul latihan tersedia.
            </Text>
          </View>
        ) : (
          <View style={styles.practiceList}>
            {topPracticeModules.map((item) => (
              <PracticeCard
                key={item.id}
                item={item}
                onPress={() => router.push(`/latihan/${item.id}` as never)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: Colors.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '800',
  },
  classText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  notifButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.card,
  },
  notifBadge: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.danger,
  },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.9,
  },
  qrIconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roomCardBody: {
    flex: 1,
  },
  roomCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  roomCardSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  practiceList: {
    gap: Spacing.md,
  },
  emptyPracticeCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.card,
  },
  emptyPracticeText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xxl,
    gap: Spacing.sm,
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
  },
  errorSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  retryText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
});
