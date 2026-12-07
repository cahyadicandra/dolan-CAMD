import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Palette, Radius, Spacing } from '../src/constants/theme';
import {
  getNotifications,
  markNotificationRead,
} from '../src/services/homeService';
import type { NotificationItem } from '../src/types/home';

function getNotificationIcon(
  type: NotificationItem['type'],
): keyof typeof Ionicons.glyphMap {
  switch (type) {
    case 'live_session':
      return 'flash';
    case 'rank_up':
      return 'trending-up';
    case 'badge_unlocked':
      return 'ribbon';
    default:
      return 'notifications';
  }
}

function getNotificationAccent(type: NotificationItem['type']): {
  bg: string;
  color: string;
} {
  switch (type) {
    case 'live_session':
      return { bg: Palette.tileB, color: Palette.ink };
    case 'rank_up':
      return { bg: Palette.tileC, color: Palette.ink };
    case 'badge_unlocked':
      return { bg: Palette.tileBarn, color: Palette.ink };
    default:
      return { bg: Colors.surfaceMuted, color: Colors.textSecondary };
  }
}

export default function NotifikasiScreen() {
  const router = useRouter();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const list = await getNotifications();
      setItems(list);
    } catch {
      // Pertahankan daftar yang ada jika gagal memuat
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    getNotifications()
      .then((list) => {
        if (aktif) setItems(list);
      })
      .catch(() => {})
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  }, [loadNotifications]);

  const handlePressItem = async (item: NotificationItem) => {
    if (!item.isRead) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
      );
      markNotificationRead(item.id).catch(() => {});
    }

    if (item.type === 'live_session' && item.roomCode) {
      router.push({
        pathname: '/arena/join',
        params: { code: item.roomCode },
      });
    } else if (item.type === 'rank_up') {
      router.replace('/(tabs)/peringkat');
    } else if (item.type === 'badge_unlocked') {
      router.replace('/(tabs)/profil');
    }
  };

  const handleMarkAllRead = async () => {
    if (markingAll) return;
    setMarkingAll(true);
    try {
      const unread = items.filter((n) => !n.isRead);
      await Promise.all(unread.map((n) => markNotificationRead(n.id)));
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // Abaikan agar UI tidak crash
    } finally {
      setMarkingAll(false);
    }
  };

  const hasUnread = items.some((n) => !n.isRead);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Notifikasi</Text>
        {hasUnread ? (
          <Pressable disabled={markingAll} onPress={handleMarkAllRead}>
            <Text style={[styles.markAllText, markingAll && { opacity: 0.45 }]}>Baca semua</Text>
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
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
          {items.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons
                name="notifications-off-outline"
                size={40}
                color={Colors.textMuted}
              />
              <Text style={styles.emptyText}>Belum ada notifikasi.</Text>
            </View>
          ) : (
            items.map((item) => {
              const accent = getNotificationAccent(item.type);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => handlePressItem(item)}
                  style={({ pressed }) => [
                    styles.card,
                    !item.isRead && styles.cardUnread,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[styles.iconBox, { backgroundColor: accent.bg }]}
                  >
                    <Ionicons
                      name={getNotificationIcon(item.type)}
                      size={20}
                      color={accent.color}
                    />
                  </View>
                  <View style={styles.cardBody}>
                    <View style={styles.titleRow}>
                      <Text style={[styles.cardTitle, item.isRead && { color: Colors.textSecondary }]} numberOfLines={2}>
                        {item.title}
                      </Text>
                      {!item.isRead ? <View style={styles.unreadDot} /> : null}
                    </View>
                    <Text style={styles.cardDesc}>{item.body}</Text>
                    <Text style={styles.cardTime}>{item.createdAtLabel}</Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  markAllText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  spacer: {
    width: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  emptyBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xxxl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  card: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  cardUnread: {
    opacity: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  cardTitle: {
    flex: 1,
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  unreadDot: {
    marginTop: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  cardDesc: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  cardTime: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: Colors.textMuted,
  },
});
