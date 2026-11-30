import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing } from '../../../constants/theme';
import { PracticeModule } from '../../../types';

interface PracticeCardProps {
  item: PracticeModule;
  onPress: () => void;
}

export function PracticeCard({ item, onPress }: PracticeCardProps) {
  const statusDetail =
    item.status === 'lanjutkan'
      ? `lanjutkan ${item.completedQuestions}/${item.totalQuestions}`
      : item.status === 'selesai'
      ? 'selesai'
      : 'baru';

  return (
    <View style={styles.card}>
      <View style={[styles.badge, { backgroundColor: item.accentBg }]}>
        <Text style={[styles.badgeText, { color: item.accentText }]}>
          {item.chapterLabel}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {item.subject} · {item.totalQuestions} soal · {statusDetail}
        </Text>
      </View>

      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.playButton, pressed && styles.playButtonPressed]}
      >
        <Text style={styles.playText}>Main</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  playButton: {
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: Radius.md,
  },
  playButtonPressed: {
    opacity: 0.85,
  },
  playText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
