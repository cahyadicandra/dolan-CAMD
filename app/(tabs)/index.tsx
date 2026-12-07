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
import { DolanWordmark } from '../../src/components/ui/DolanLogo';
import { MaskotAvatar } from '../../src/components/ui/MaskotAvatar';
import { Eyebrow, SectionTitle } from '../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { Petak } from '../../src/components/ui/Petak';
import { useAuth } from '../../src/context/AuthContext';
import { HomeSkeleton, LiveBannerCard, PracticeCard, useHomeData } from '../../src/features/home';

function sapaan(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Pagi';
  if (hour >= 11 && hour < 15) return 'Siang';
  if (hour >= 15 && hour < 18) return 'Sore';
  return 'Malam';
}

export default function BerandaScreen() {
  const router = useRouter();
  const { data, loading, error, refresh, refreshLiveSessions } = useHomeData();
  const { akun } = useAuth();
  const kelas = akun?.kelas ?? null;
  const [refreshing, setRefreshing] = useState(false);

  // Refresh data saat layar kembali fokus (mis. setelah membaca notifikasi)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Polling jumlah siswa sesi live tiap 10 detik & saat app kembali aktif
  useEffect(() => {
    const intervalId = setInterval(() => refreshLiveSessions(), 10000);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') refreshLiveSessions();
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

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="light" />
        <HomeSkeleton />
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Beranda gagal dimuat</Text>
          <Text style={styles.errorSubtitle}>{error}</Text>
          <Pressable onPress={refresh} style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
            <Text style={styles.retryText}>Coba lagi</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) return null;

  const { profile, liveSessions, unreadNotificationsCount } = data;
  const activeSession = liveSessions.find((s) => s.isLive) ?? null;
  const growthUp = profile.weeklyGrowthPercent >= 0;
  const namaSiswa = (akun?.nama ?? profile.name).split(' ')[0];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" />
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
        {/* Bar atas: wordmark + notifikasi + avatar */}
        <View style={styles.topBar}>
          <DolanWordmark size={26} />
          <View style={styles.topActions}>
            <Pressable
              hitSlop={10}
              style={styles.iconButton}
              onPress={() => router.push('/notifikasi' as never)}
              accessibilityLabel="Notifikasi"
            >
              <Ionicons name="notifications-outline" size={21} color={Colors.textPrimary} />
              {unreadNotificationsCount > 0 ? (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadNotificationsCount}</Text>
                </View>
              ) : null}
            </Pressable>
            <Pressable onPress={() => router.push('/(tabs)/profil')} accessibilityLabel="Profil">
              <MaskotAvatar nama={akun?.nama ?? profile.name} size={36} />
            </Pressable>
          </View>
        </View>

        {/* Sapaan */}
        <View style={styles.hello}>
          <Eyebrow style={!kelas && styles.eyebrowMuted}>
            {kelas ? `${kelas.nama} · ${kelas.sekolah.nama}` : 'Belum gabung kelas'}
          </Eyebrow>
          <Text style={styles.helloTitle}>
            {sapaan()}, {namaSiswa}.
          </Text>
        </View>

        {!kelas ? (
          <Pressable
            onPress={() => router.push('/kelas/gabung' as never)}
            style={({ pressed }) => pressed && styles.pressedDown}
            accessibilityRole="button"
            accessibilityLabel="Gabung kelas"
          >
            <Petak color={Palette.tileA} radius={22} depth={6} style={styles.joinTile}>
              <Text style={styles.joinEyebrow}>Satu langkah lagi</Text>
              <Text style={styles.joinTitle}>Gabung ke kelasmu</Text>
              <Text style={styles.joinBody}>
                Pindai QR kelas dari guru supaya sesi kelasmu dan peringkat kelas muncul di sini.
              </Text>
              <View style={styles.joinBtn}>
                <Ionicons name="scan-outline" size={18} color={Palette.text} />
                <Text style={styles.joinBtnText}>Pindai QR kelas</Text>
              </View>
            </Petak>
          </Pressable>
        ) : (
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
        )}

        {/* Kode ruang / QR lobi: sesi dari guru mana pun, tidak harus kelas sendiri */}
        <View style={styles.codeRow}>
          <Pressable
            style={({ pressed }) => [styles.codeField, pressed && styles.pressed]}
            onPress={() => router.push('/arena/join')}
            accessibilityLabel="Masukkan kode ruang"
          >
            <Text style={styles.codeFieldLabel}>Kode ruang</Text>
            <View style={styles.slots}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={[styles.slot, i === 2 && styles.slotGap]} />
              ))}
            </View>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.scanButton, pressed && styles.pressed]}
            onPress={() => router.push('/arena/scan' as never)}
            accessibilityLabel="Pindai QR lobi atau QR kelas"
          >
            <Ionicons name="scan-outline" size={22} color={Palette.onAccent} />
          </Pressable>
        </View>
        <Text style={styles.codeHint}>Bisa ikut sesi dari kelas atau sekolah lain juga.</Text>

        {/* Statistik minggu ini, satu strip */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{profile.weeklyPoints}</Text>
            <Text style={styles.statLabel}>poin minggu ini</Text>
            <Text style={[styles.statNote, { color: growthUp ? Colors.success : Colors.danger }]}>
              {growthUp ? '▲' : '▼'} {Math.abs(profile.weeklyGrowthPercent)}%
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {kelas ? `#${profile.classRank}` : '–'}
              {kelas ? <Text style={styles.statValueSmall}>/{profile.totalStudents}</Text> : null}
            </Text>
            <Text style={styles.statLabel}>di kelas</Text>
            <Text style={styles.statNote}>peringkat</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{profile.accuracyPercent}%</Text>
            <Text style={styles.statLabel}>akurasi</Text>
            <Text style={[styles.statNote, { color: Colors.primary }]}>{profile.streakDays} hari beruntun</Text>
          </View>
        </View>

        {/* Latihan mandiri */}
        <View style={styles.sectionHeader}>
          <SectionTitle>Latihan mandiri</SectionTitle>
          <Pressable onPress={() => router.push('/(tabs)/latihan')} hitSlop={8}>
            <Text style={styles.seeAll}>Semua →</Text>
          </Pressable>
        </View>

        {topPracticeModules.length === 0 ? (
          <Text style={styles.emptyPracticeText}>Belum ada modul latihan.</Text>
        ) : (
          <View>
            {topPracticeModules.map((item, i) => (
              <PracticeCard
                key={item.id}
                item={item}
                last={i === topPracticeModules.length - 1}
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
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 10,
    color: Palette.onAccent,
  },
  hello: {
    gap: 6,
    marginTop: Spacing.sm,
  },
  helloTitle: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  codeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  codeField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    height: 56,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  codeFieldLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  codeHint: {
    marginTop: -Spacing.md,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  slots: {
    flexDirection: 'row',
    gap: 5,
  },
  slot: {
    width: 14,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
  },
  slotGap: {
    marginRight: 8,
  },
  scanButton: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  pressed: {
    opacity: 0.85,
  },
  pressedDown: {
    transform: [{ translateY: 2 }],
  },
  eyebrowMuted: {
    color: Colors.textMuted,
  },
  joinTile: {
    padding: Spacing.xl,
    gap: 6,
  },
  joinEyebrow: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: 'rgba(18, 15, 43, 0.65)',
  },
  joinTitle: {
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: -0.8,
    color: Palette.ink,
  },
  joinBody: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(18, 15, 43, 0.75)',
  },
  joinBtn: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.ink,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  joinBtnText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Palette.text,
  },
  stats: {
    flexDirection: 'row',
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  stat: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderStrong,
    marginHorizontal: Spacing.md,
  },
  statValue: {
    fontFamily: Fonts.display,
    fontSize: 26,
    letterSpacing: -0.6,
    color: Colors.textPrimary,
  },
  statValueSmall: {
    fontFamily: Fonts.displaySemi,
    fontSize: 15,
    color: Colors.textMuted,
  },
  statLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  statNote: {
    marginTop: 6,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.textMuted,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
    marginBottom: -Spacing.md,
  },
  seeAll: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  emptyPracticeText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xxl,
    gap: Spacing.sm,
  },
  errorTitle: {
    fontFamily: Fonts.display,
    fontSize: 24,
    color: Colors.textPrimary,
  },
  errorSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  retryText: {
    fontFamily: Fonts.bodyBold,
    color: Palette.onAccent,
    fontSize: 14,
  },
});
