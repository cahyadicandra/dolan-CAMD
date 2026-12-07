import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Petak } from '../../components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../constants/theme';
import type { Kesulitan } from '../../types/api';
import type { PracticeModule } from '../../types';

const LABEL_KESULITAN: Record<Kesulitan, string> = { mudah: 'Mudah', sedang: 'Sedang', sulit: 'Sulit' };

interface ModulRowProps {
  item: PracticeModule;
  level: string;
  kesulitan: Kesulitan;
  nilaiTerbaik?: number;
  onPress: () => void;
}

/** Satu modul di daftar "Semua latihan": petak bab, judul, mapel·soal·level, label status/kesulitan. */
export function ModulRow({ item, level, kesulitan, nilaiTerbaik, onPress }: ModulRowProps) {
  const bab = item.chapterLabel.replace(/\D/g, '');
  const badge =
    item.status === 'selesai'
      ? { text: 'Selesai', color: Colors.success, bg: Colors.successLight }
      : item.status === 'baru'
        ? { text: 'Baru', color: Palette.tileA, bg: 'rgba(128, 134, 242, 0.18)' }
        : { text: LABEL_KESULITAN[kesulitan], color: Colors.warning, bg: Colors.warningLight };

  const meta =
    item.status === 'selesai' && nilaiTerbaik !== undefined
      ? `${item.subject} · ${item.totalQuestions} soal · nilai terbaik ${nilaiTerbaik}`
      : `${item.subject} · ${item.totalQuestions} soal · ${level}`;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Petak color={item.accentText} radius={12} depth={4} style={styles.tile}>
        <Text style={styles.tileText}>B{bab || '•'}</Text>
      </Petak>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {meta}
        </Text>
      </View>
      <View style={[styles.badge, { backgroundColor: badge.bg }]}>
        <Text style={[styles.badgeText, { color: badge.color }]}>{badge.text}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  pressed: {
    opacity: 0.7,
  },
  tile: {
    width: 46,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: {
    fontFamily: Fonts.display,
    fontSize: 17,
    color: Palette.ink,
  },
  body: {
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
  badge: {
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
  },
});
