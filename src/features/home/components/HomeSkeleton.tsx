import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors, Radius, Spacing } from '../../../constants/theme';

export function HomeSkeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.row}>
          <View style={styles.avatar} />
          <View style={styles.headerLines}>
            <View style={styles.lineShort} />
            <View style={styles.lineMedium} />
          </View>
        </View>
        <View style={styles.bell} />
      </View>

      <View style={styles.banner} />
      <View style={styles.roomCard} />

      <View style={styles.statsRow}>
        <View style={styles.statCard} />
        <View style={styles.statCard} />
        <View style={styles.statCard} />
      </View>

      <View style={styles.practiceCard} />
      <View style={styles.practiceCard} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
  },
  headerLines: {
    gap: 6,
  },
  lineShort: {
    width: 110,
    height: 12,
    borderRadius: Radius.sm,
    backgroundColor: Colors.border,
  },
  lineMedium: {
    width: 160,
    height: 18,
    borderRadius: Radius.sm,
    backgroundColor: Colors.border,
  },
  bell: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
  },
  banner: {
    height: 150,
    borderRadius: Radius.xl,
    backgroundColor: Colors.border,
  },
  roomCard: {
    height: 68,
    borderRadius: Radius.lg,
    backgroundColor: Colors.border,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    height: 96,
    borderRadius: Radius.lg,
    backgroundColor: Colors.border,
  },
  practiceCard: {
    height: 74,
    borderRadius: Radius.lg,
    backgroundColor: Colors.border,
  },
});
