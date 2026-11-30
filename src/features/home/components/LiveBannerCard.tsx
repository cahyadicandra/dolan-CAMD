import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing } from '../../../constants/theme';
import { LiveSession } from '../../../types';

interface LiveBannerCardProps {
  session: LiveSession | null;
  onJoinPress: () => void;
  onPracticePress?: () => void;
}

export function LiveBannerCard({
  session,
  onJoinPress,
  onPracticePress,
}: LiveBannerCardProps) {
  const [pulseAnim] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!session) return;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.25,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();

    return () => {
      loop.stop();
    };
  }, [pulseAnim, session]);

  if (!session) {
    return (
      <View style={styles.emptyCard}>
        <View style={styles.liveRow}>
          <View style={styles.emptyDot} />
          <Text style={styles.emptyLabel}>Tidak ada sesi live</Text>
        </View>
        <Text style={styles.emptyTitle}>
          Belum ada sesi live. Coba latihan mandiri dulu.
        </Text>
        {onPracticePress ? (
          <Pressable
            onPress={onPracticePress}
            style={({ pressed }) => [
              styles.emptyButton,
              pressed && styles.ctaPressed,
            ]}
          >
            <Text style={styles.emptyButtonText}>Buka latihan mandiri →</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.liveRow}>
        <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
        <Text style={styles.liveLabel}>Sedang berlangsung di kelasmu</Text>
      </View>

      <Text style={styles.title}>{session.title}</Text>
      <Text style={styles.subtitle}>
        {session.teacherName} · {session.joinedCount} siswa sudah bergabung
      </Text>

      <Pressable
        onPress={onJoinPress}
        style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaPressed]}
      >
        <Text style={styles.ctaText}>Gabung sekarang</Text>
        <View style={styles.arrowCircle}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadows.elevated,
  },
  emptyCard: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.success,
  },
  emptyDot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.textMuted,
  },
  liveLabel: {
    color: Colors.primaryLight,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: Colors.surface,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  subtitle: {
    color: Colors.primaryLight,
    fontSize: 13,
    marginBottom: Spacing.lg,
  },
  ctaButton: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingVertical: 10,
    paddingLeft: Spacing.lg,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emptyButton: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    paddingVertical: 8,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyButtonText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  ctaPressed: {
    opacity: 0.9,
  },
  ctaText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  arrowCircle: {
    width: 30,
    height: 30,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '700',
  },
});
