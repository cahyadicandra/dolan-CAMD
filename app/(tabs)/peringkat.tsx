import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaskotAvatar } from '../../src/components/ui/MaskotAvatar';
import { Petak } from '../../src/components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { getLeaderboard, getProfileStats } from '../../src/services/homeService';
import { useAuth } from '../../src/context/AuthContext';
import type {
  LeaderboardEntryExtended,
  LeaderboardPeriod,
  LeaderboardScope,
  UserProfile,
} from '../../src/types/home';

const PERIODS: { key: LeaderboardPeriod; label: string }[] = [
  { key: 'minggu', label: 'Minggu ini' },
  { key: 'bulan', label: 'Bulan ini' },
  { key: 'semua', label: 'Semua' },
];

const SCOPES: { key: LeaderboardScope; label: string }[] = [
  { key: 'kelas', label: 'Kelas' },
  { key: 'sekolah', label: 'Sekolah' },
];

function RankDeltaBadge({ delta = 0 }: { delta?: number }) {
  if (delta === 0) {
    return <Text style={styles.deltaNeutral}>—</Text>;
  }
  const isUp = delta > 0;
  return (
    <View style={styles.deltaRow}>
      <Ionicons
        name={isUp ? 'caret-up' : 'caret-down'}
        size={12}
        color={isUp ? Colors.success : Colors.danger}
      />
      <Text
        style={[
          styles.deltaText,
          { color: isUp ? Colors.success : Colors.danger },
        ]}
      >
        {Math.abs(delta)}
      </Text>
    </View>
  );
}

function LeaderboardSkeleton() {
  return (
    <View style={styles.skeletonWrap}>
      <View style={styles.skeletonPodium} />
      <View style={styles.skeletonRow} />
      <View style={styles.skeletonRow} />
      <View style={styles.skeletonRow} />
    </View>
  );
}

export default function PeringkatScreen() {
  const [period, setPeriod] = useState<LeaderboardPeriod>('minggu');
  const [scope, setScope] = useState<LeaderboardScope>('kelas');
  const { akun } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<LeaderboardEntryExtended[]>([]);
  const [, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pelacakan visibilitas baris "(Kamu)" untuk sticky bar
  const [scrollY, setScrollY] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [currentUserLayout, setCurrentUserLayout] = useState<{
    y: number;
    height: number;
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [lb, prof] = await Promise.all([
        getLeaderboard(period, scope),
        getProfileStats(),
      ]);
      setEntries(lb);
      setProfile(prof);
    } finally {
      setLoading(false);
    }
  }, [period, scope]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getLeaderboard(period, scope), getProfileStats()])
      .then(([lb, prof]) => {
        if (cancelled) return;
        setEntries(lb);
        setProfile(prof);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period, scope]);

  const handlePeriodChange = (nextPeriod: LeaderboardPeriod) => {
    if (nextPeriod === period) return;
    setLoading(true);
    setCurrentUserLayout(null);
    setPeriod(nextPeriod);
  };

  const handleScopeChange = (nextScope: LeaderboardScope) => {
    if (nextScope === scope) return;
    setLoading(true);
    setCurrentUserLayout(null);
    setScope(nextScope);
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // Baris milik siswa sendiri memakai nama akun yang sedang masuk
  const tampil = useMemo(
    () => entries.map((e) => (e.isCurrentUser && akun ? { ...e, name: akun.nama } : e)),
    [entries, akun],
  );
  const topThree = useMemo(() => tampil.slice(0, 3), [tampil]);
  const restEntries = useMemo(() => tampil.slice(3), [tampil]);
  const currentUserEntry = useMemo(
    () => tampil.find((e) => e.isCurrentUser) ?? null,
    [tampil],
  );

  // Urutan podium visual: #2 (kiri), #1 (tengah), #3 (kanan)
  const podiumOrder = useMemo(() => {
    const first = topThree.find((e) => e.rank === 1);
    const second = topThree.find((e) => e.rank === 2);
    const third = topThree.find((e) => e.rank === 3);
    return [second, first, third].filter(
      (item): item is LeaderboardEntryExtended => Boolean(item),
    );
  }, [topThree]);

  const showStickyCurrentUser = useMemo(() => {
    if (!currentUserEntry || !currentUserLayout || viewportHeight === 0) {
      return false;
    }
    const rowTop = currentUserLayout.y;
    const rowBottom = rowTop + currentUserLayout.height;
    const isVisible =
      rowBottom > scrollY + 12 && rowTop < scrollY + viewportHeight - 12;
    return !isVisible;
  }, [currentUserEntry, currentUserLayout, scrollY, viewportHeight]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollY(e.nativeEvent.contentOffset.y);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onLayout={(e) => setViewportHeight(e.nativeEvent.layout.height)}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        <View>
          <Text style={[styles.subtitle, !akun?.kelas && { color: Colors.textMuted }]}>
            {akun?.kelas
              ? scope === 'kelas'
                ? `${akun.kelas.nama} · ${akun.kelas.sekolah.nama}`
                : akun.kelas.sekolah.nama
              : 'Belum gabung kelas'}
          </Text>
          <Text style={styles.title}>
            {scope === 'kelas' ? 'Peringkat kelas' : 'Peringkat sekolah'}
          </Text>
        </View>

        {/* Segmented Controls */}
        <View style={styles.controlsWrap}>
          <View style={styles.segmentedRow}>
            {PERIODS.map((p) => {
              const active = p.key === period;
              return (
                <Pressable
                  key={p.key}
                  onPress={() => handlePeriodChange(p.key)}
                  style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      active && styles.segmentTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.scopeRow}>
            {SCOPES.map((s) => {
              const active = s.key === scope;
              return (
                <Pressable
                  key={s.key}
                  onPress={() => handleScopeChange(s.key)}
                  style={[styles.scopeBtn, active && styles.scopeBtnActive]}
                >
                  <Text
                    style={[
                      styles.scopeText,
                      active && styles.scopeTextActive,
                    ]}
                  >
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {!akun?.kelas ? (
          <View style={styles.noClass}>
            <Text style={styles.noClassTitle}>Peringkat muncul setelah gabung kelas</Text>
            <Text style={styles.noClassBody}>
              Pindai QR kelas dari gurumu. Setelah itu kamu bersaing dengan teman sekelas di sini.
            </Text>
            <Pressable onPress={() => router.push('/kelas/gabung' as never)} hitSlop={8}>
              <Text style={styles.noClassLink}>Gabung kelas →</Text>
            </Pressable>
          </View>
        ) : loading ? (
          <LeaderboardSkeleton />
        ) : (
          <>
            {/* Podium 3 besar: blok petak bertingkat seperti podium smartboard */}
            {podiumOrder.length > 0 ? (
              <View style={styles.podiumRow}>
                {podiumOrder.map((entry) => {
                  const tinggi = entry.rank === 1 ? 112 : entry.rank === 2 ? 84 : 64;
                  const warna = entry.rank === 1 ? Palette.tileB : entry.rank === 2 ? Palette.tileA : Palette.tileC;
                  return (
                    <View
                      key={entry.id}
                      style={styles.podiumItem}
                      onLayout={
                        entry.isCurrentUser
                          ? (e) => setCurrentUserLayout(e.nativeEvent.layout)
                          : undefined
                      }
                    >
                      {entry.isCurrentUser ? <Text style={styles.youTag}>Kamu</Text> : null}
                      <MaskotAvatar nama={entry.name} size={entry.rank === 1 ? 52 : 44} />
                      <Text style={styles.podiumName} numberOfLines={1}>
                        {entry.name.split(' ')[0]}
                      </Text>
                      <Text style={styles.podiumPoints}>{entry.points}</Text>
                      <Petak color={warna} radius={14} depth={6} style={[styles.podiumBlock, { height: tinggi }]}>
                        <Text style={styles.podiumRank}>{entry.rank}</Text>
                      </Petak>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {/* List Peringkat 4 ke Bawah */}
            <View style={styles.list}>
              {restEntries.map((entry) => (
                <View
                  key={entry.id}
                  onLayout={
                    entry.isCurrentUser
                      ? (e) => setCurrentUserLayout(e.nativeEvent.layout)
                      : undefined
                  }
                  style={[
                    styles.rowCard,
                    entry.isCurrentUser && styles.currentUserCard,
                  ]}
                >
                  <View style={styles.rankCol}>
                    <Text style={styles.rank}>#{entry.rank}</Text>
                    <RankDeltaBadge delta={entry.rankDelta} />
                  </View>
                  <MaskotAvatar nama={entry.name} size={36} />
                  <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>
                      {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                    </Text>
                    <Text style={styles.meta}>
                      {scope === 'sekolah' ? `${entry.className} · ` : ''}
                      Akurasi {entry.accuracy}%
                    </Text>
                  </View>
                  <Text style={styles.points}>{entry.points}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {/* Sticky Bar untuk Posisi User Sendiri */}
      {showStickyCurrentUser && currentUserEntry ? (
        <View style={styles.stickyContainer}>
          <View style={[styles.rowCard, styles.currentUserCard, styles.stickyCard]}>
            <View style={styles.rankCol}>
              <Text style={styles.rank}>#{currentUserEntry.rank}</Text>
              <RankDeltaBadge delta={currentUserEntry.rankDelta} />
            </View>
            <View style={[styles.avatar, styles.currentUserAvatar]}>
              <Text style={styles.avatarText}>{currentUserEntry.initials}</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={1}>
                {currentUserEntry.name} (Kamu)
              </Text>
              <Text style={styles.meta}>
                Akurasi {currentUserEntry.accuracy}%
              </Text>
            </View>
            <Text style={styles.points}>{currentUserEntry.points} poin</Text>
          </View>
        </View>
      ) : null}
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
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: Colors.primary,
    marginBottom: 6,
  },
  controlsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  segmentBtn: {
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -StyleSheet.hairlineWidth,
  },
  segmentBtnActive: {
    borderBottomColor: Colors.primary,
  },
  segmentText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textMuted,
  },
  segmentTextActive: {
    color: Colors.textPrimary,
  },
  scopeRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: 3,
  },
  scopeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9,
  },
  scopeBtnActive: {
    backgroundColor: Colors.surfaceMuted,
  },
  scopeText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textMuted,
  },
  scopeTextActive: {
    color: Colors.textPrimary,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  podiumItem: {
    flex: 1,
    alignItems: 'center',
  },
  podiumFirst: {
    marginBottom: Spacing.md,
  },
  crownIcon: {
    marginBottom: -2,
  },
  podiumFrame: {
    padding: 3,
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: Colors.border,
    position: 'relative',
  },
  podiumFrameGold: {
    borderColor: Colors.warning,
  },
  podiumFrameSelf: {
    borderColor: Colors.primary,
  },
  podiumAvatar: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    backgroundColor: Colors.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  podiumAvatarText: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.surface,
    fontSize: 16,
  },
  rankBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  rankBadgeGold: {
    backgroundColor: Colors.warning,
  },
  rankBadgeText: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.surface,
    fontSize: 10,
  },
  podiumName: {
    marginTop: 8,
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  podiumPoints: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  list: {
    marginTop: -Spacing.sm,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 12,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  currentUserCard: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
    borderBottomColor: 'transparent',
  },
  rankCol: {
    width: 34,
    alignItems: 'center',
  },
  rank: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.textSecondary,
  },
  deltaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  deltaText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
  },
  deltaNeutral: {
    fontFamily: Fonts.body,
    fontSize: 10,
    color: Colors.textMuted,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.textSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentUserAvatar: {
    backgroundColor: Colors.success,
  },
  avatarText: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.surface,
    fontSize: 14,
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  meta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  points: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  stickyContainer: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    bottom: Spacing.md,
  },
  stickyCard: {
    ...Shadows.elevated,
  },
  skeletonWrap: {
    gap: Spacing.md,
  },
  skeletonPodium: {
    height: 150,
    borderRadius: Radius.xl,
    backgroundColor: Colors.border,
  },
  skeletonRow: {
    height: 68,
    borderRadius: Radius.lg,
    backgroundColor: Colors.border,
  },
  youTag: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.primary,
    marginBottom: 6,
  },
  podiumBlock: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 10,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  podiumRank: {
    fontFamily: Fonts.display,
    fontSize: 34,
    color: Palette.ink,
  },
  noClass: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  noClassTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  noClassBody: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  noClassLink: {
    marginTop: Spacing.xs,
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
});
