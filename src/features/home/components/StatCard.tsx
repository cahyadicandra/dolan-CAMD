import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing, Fonts } from '../../../constants/theme';

interface StatCardProps {
  label: string;
  value: string;
  numericValue?: number;
  formatValue?: (n: number) => string;
  caption: string;
  accentColor: string;
  captionColor?: string;
  progress?: number;
}

export function StatCard({
  label,
  value,
  numericValue,
  formatValue,
  caption,
  accentColor,
  captionColor,
  progress = 0.7,
}: StatCardProps) {
  const [animatedValue, setAnimatedValue] = useState(() =>
    numericValue !== undefined && formatValue ? formatValue(0) : value,
  );

  useEffect(() => {
    if (numericValue === undefined || !formatValue) {
      return;
    }

    const durationMs = 550;
    const startTime = Date.now();
    let frameId: number;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(numericValue * eased);
      setAnimatedValue(formatValue(current));

      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [formatValue, numericValue]);

  const displayValue =
    numericValue !== undefined && formatValue ? animatedValue : value;

  return (
    <View style={styles.card}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.value}>{displayValue}</Text>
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
      <Text
        style={[styles.caption, { color: captionColor ?? accentColor }]}
        numberOfLines={1}
      >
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
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  value: {
    fontFamily: Fonts.display,
    fontSize: 20,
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
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
  },
});
