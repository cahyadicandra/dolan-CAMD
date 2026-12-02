import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Petak } from '../../../components/ui/Petak';
import { Colors, Fonts, Palette, Spacing } from '../../../constants/theme';
import { PracticeModule } from '../../../types';

interface PracticeCardProps {
  item: PracticeModule;
  onPress: () => void;
  /** baris terakhir di dalam panel: tanpa garis bawah */
  last?: boolean;
}

/** Satu baris modul latihan: petak bab berwarna mapel + judul + progres. */
export function PracticeCard({ item, onPress, last }: PracticeCardProps) {
  const babNo = item.chapterLabel.replace(/\D/g, '') || '•';
  const progress = item.totalQuestions > 0 ? item.completedQuestions / item.totalQuestions : 0;
  const status =
    item.status === 'lanjutkan'
      ? { text: `${item.completedQuestions}/${item.totalQuestions}`, color: Colors.primary }
      : item.status === 'selesai'
        ? { text: 'Selesai', color: Colors.success }
        : { text: 'Baru', color: Colors.textSecondary };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && styles.pressed]}
    >
      <Petak color={item.accentText} radius={12} depth={4} style={styles.tile}>
        <Text style={styles.babLabel}>BAB</Text>
        <Text style={styles.babNo}>{babNo}</Text>
      </Petak>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {item.subject} · {item.totalQuestions} soal
        </Text>
        {item.status === 'lanjutkan' ? (
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
        ) : null}
      </View>

      <Text style={[styles.status, { color: status.color }]}>{status.text}</Text>
      <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 14,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  pressed: {
    opacity: 0.7,
  },
  tile: {
    width: 48,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  babLabel: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 8,
    letterSpacing: 1,
    color: 'rgba(18, 15, 43, 0.6)',
  },
  babNo: {
    fontFamily: Fonts.display,
    fontSize: 22,
    lineHeight: 24,
    color: Palette.ink,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  meta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  track: {
    marginTop: 6,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  status: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  },
});
