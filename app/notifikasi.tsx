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
import { Colors, Radius, Shadows, Spacing } from '../src/constants/theme';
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
      return { bg: Colors.primaryLight, color: Colors.primary };
    case 'rank_up':
      return { bg: Colors.successLight, color: Colors.success };
    case 'badge_unlocked':
      return { bg: Colors.warningLight, color: Colors.warning };
    default:
      return { bg: Colors.surfaceMuted, color: Colors.textSecondary };
  }
}

export default function NotifikasiScreen() {
  const router = useRouter();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const list = await getNotifications();
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  }, [loadNotifications]);

  const handlePressItem = async (item: NotificationItem) => {
    if (!item.isRead) {
      await markNotificationRead(item.id);
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
      );
    }

    if (item.type === 'live_session' && item.roomCode) {
      router.push({
        pathname: '/arena/join',
        params: { code: item.roomCode },
      });
    }
  };

  const handleMarkAllRead = async () => {
    const unread = items.filter((n) => !n.isRead);
    await Promise.all(unread.map((n) => markNotificationRead(n.id)));
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const hasUnread = items.some((n) => !n.isRead);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Notifikasi</Text>
        {hasUnread ? (
          <Pressable onPress={handleMarkAllRead}>
            <Text style={styles.markAllText}>Baca semua</Text>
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
                      <Text style={styles.cardTitle} numberOfLines={1}>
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
    paddingVertical: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.card,
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '700',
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
    padding: Spacing.lg,
    gap: Spacing.md,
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
    fontSize: 14,
    color: Colors.textSecondary,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
  },
  cardUnread: {
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  pressed: {
    opacity: 0.9,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.danger,
  },
  cardDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  cardTime: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
});
