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
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { getLeaderboard, getProfileStats } from '../../src/services/homeService';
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
  const [entries, setEntries] = useState<LeaderboardEntryExtended[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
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

  const topThree = useMemo(() => entries.slice(0, 3), [entries]);
  const restEntries = useMemo(() => entries.slice(3), [entries]);
  const currentUserEntry = useMemo(
    () => entries.find((e) => e.isCurrentUser) ?? null,
    [entries],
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
          <Text style={styles.title}>
            {scope === 'kelas' ? 'Peringkat Kelas' : 'Peringkat Sekolah'}
          </Text>
          {profile ? (
            <Text style={styles.subtitle}>
              {scope === 'kelas'
                ? `${profile.className} · ${profile.schoolName}`
                : profile.schoolName}
            </Text>
          ) : null}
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

        {loading ? (
          <LeaderboardSkeleton />
        ) : (
          <>
            {/* Podium 3 Besar */}
            {podiumOrder.length > 0 ? (
              <View style={styles.podiumRow}>
                {podiumOrder.map((entry) => {
                  const isFirst = entry.rank === 1;
                  return (
                    <View
                      key={entry.id}
                      style={[
                        styles.podiumItem,
                        isFirst && styles.podiumFirst,
                      ]}
                      onLayout={
                        entry.isCurrentUser
                          ? (e) => setCurrentUserLayout(e.nativeEvent.layout)
                          : undefined
                      }
                    >
                      {isFirst ? (
                        <Ionicons
                          name="trophy"
                          size={20}
                          color={Colors.warning}
                          style={styles.crownIcon}
                        />
                      ) : null}
                      <View
                        style={[
                          styles.podiumFrame,
                          isFirst && styles.podiumFrameGold,
                          entry.isCurrentUser && styles.podiumFrameSelf,
                        ]}
                      >
                        <View
                          style={[
                            styles.podiumAvatar,
                            entry.isCurrentUser && styles.currentUserAvatar,
                          ]}
                        >
                          <Text style={styles.podiumAvatarText}>
                            {entry.initials}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.rankBadge,
                            isFirst && styles.rankBadgeGold,
                          ]}
                        >
                          <Text style={styles.rankBadgeText}>#{entry.rank}</Text>
                        </View>
                      </View>
                      <Text style={styles.podiumName} numberOfLines={1}>
                        {entry.name}
                        {entry.isCurrentUser ? ' (Kamu)' : ''}
                      </Text>
                      <Text style={styles.podiumPoints}>
                        {entry.points} poin
                      </Text>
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
                  <View
                    style={[
                      styles.avatar,
                      entry.isCurrentUser && styles.currentUserAvatar,
                    ]}
                  >
                    <Text style={styles.avatarText}>{entry.initials}</Text>
                  </View>
                  <View style={styles.info}>
                    <Text style={styles.name} numberOfLines={1}>
                      {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                    </Text>
                    <Text style={styles.meta}>
                      {scope === 'sekolah' ? `${entry.className} · ` : ''}
                      Akurasi {entry.accuracy}%
                    </Text>
                  </View>
                  <Text style={styles.points}>{entry.points} poin</Text>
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
    padding: Spacing.lg,
    paddingBottom: 96,
    gap: Spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  controlsWrap: {
    gap: Spacing.sm,
  },
  segmentedRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.lg,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: Colors.surface,
    ...Shadows.card,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },
  scopeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  scopeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  scopeBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  scopeText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  scopeTextActive: {
    color: Colors.surface,
    fontWeight: '700',
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  podiumItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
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
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '800',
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
    color: Colors.surface,
    fontSize: 10,
    fontWeight: '800',
  },
  podiumName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  podiumPoints: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  list: {
    gap: Spacing.md,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
  },
  currentUserCard: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  rankCol: {
    width: 34,
    alignItems: 'center',
  },
  rank: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
  },
  deltaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  deltaText: {
    fontSize: 10,
    fontWeight: '700',
  },
  deltaNeutral: {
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
    color: Colors.surface,
    fontSize: 14,
    fontWeight: '800',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  points: {
    fontSize: 14,
    fontWeight: '800',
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
});
