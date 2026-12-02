import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts, Spacing } from '../../constants/theme';
import type { MaskotId } from '../../types/api';
import { MASKOT } from '../../utils/maskot';
import { MaskotAvatar } from './MaskotAvatar';

interface MaskotPickerProps {
  value: MaskotId | null;
  onChange: (id: MaskotId) => void;
  /** maskot yang sudah dipakai teman di sesi ini (ditandai, tetap boleh dipilih) */
  dipakai?: string[];
}

/** Pilihan 8 maskot hewan Nusantara (enum `maskot` di docs/API.md). */
export function MaskotPicker({ value, onChange, dipakai = [] }: MaskotPickerProps) {
  return (
    <View style={styles.grid}>
      {MASKOT.map((m) => {
        const aktif = value === m.id;
        const terpakai = dipakai.includes(m.id) && !aktif;
        return (
          <Pressable
            key={m.id}
            onPress={() => onChange(m.id)}
            style={({ pressed }) => [
              styles.item,
              aktif && styles.itemActive,
              terpakai && styles.itemUsed,
              pressed && styles.pressed,
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected: aktif }}
            accessibilityLabel={m.nama}
          >
            <View style={[styles.ring, aktif && styles.ringActive]}>
              <MaskotAvatar maskot={m.id} size={48} />
            </View>
            <Text numberOfLines={1} style={[styles.label, aktif && styles.labelActive]}>
              {m.nama}
            </Text>
            {terpakai && <Text style={styles.usedTag}>dipakai</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.md,
  },
  item: {
    width: '25%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  itemActive: {
    opacity: 1,
  },
  itemUsed: {
    opacity: 0.45,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  label: {
    color: Colors.arenaTextSecondary,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
  },
  labelActive: {
    color: Colors.primary,
    fontFamily: Fonts.bodyBold,
  },
  usedTag: {
    position: 'absolute',
    top: 4,
    right: 6,
    fontSize: 9,
    color: Colors.textMuted,
    fontFamily: Fonts.bodySemi,
  },
  ring: {
    padding: 3,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  ringActive: {
    borderColor: Colors.primary,
  },
});
