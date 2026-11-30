import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing } from '../../constants/theme';
import { LiveSession } from '../../types';

interface LiveBannerCardProps {
  session: LiveSession;
  onJoinPress: () => void;
}

export function LiveBannerCard({ session, onJoinPress }: LiveBannerCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.liveRow}>
        <View style={styles.liveDot} />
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
    backgroundColor: '#4ADE80',
  },
  liveLabel: {
    color: '#DBEAFE',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    color: '#BFDBFE',
    fontSize: 13,
    marginBottom: Spacing.lg,
  },
  ctaButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.pill,
    paddingVertical: 10,
    paddingLeft: Spacing.lg,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
