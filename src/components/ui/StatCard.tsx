import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing } from '../../constants/theme';

interface StatCardProps {
  label: string;
  value: string;
  caption: string;
  accentColor: string;
  progress?: number;
}

export function StatCard({
  label,
  value,
  caption,
  accentColor,
  progress = 0.7,
}: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.value}>{value}</Text>
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            {
              width: `${Math.min(100, Math.max(10, progress * 100))}%`,
              backgroundColor: accentColor,
            },
          ]}
        />
      </View>
      <Text style={[styles.caption, { color: accentColor }]} numberOfLines={1}>
        {caption}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  label: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  barTrack: {
    height: 4,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    marginBottom: 6,
  },
  barFill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  caption: {
    fontSize: 11,
    fontWeight: '600',
  },
});
