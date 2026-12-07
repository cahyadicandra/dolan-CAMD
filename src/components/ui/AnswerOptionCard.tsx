import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Fonts, Palette } from '../../constants/theme';
import { AnswerKey, AnswerOption } from '../../types';
import { Petak } from './Petak';

interface AnswerOptionCardProps {
  option: AnswerOption;
  onSelect: (key: AnswerKey) => void;
  disabled?: boolean;
  selected?: boolean;
}

const WARNA: Record<AnswerKey, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

/**
 * Kartu opsi = `.option-card` di smartboard: petak warna tim, kotak huruf di kiri atas,
 * bibir bawah gelap. Terpilih: bingkai tinta + kotak huruf gelap.
 */
export function AnswerOptionCard({ option, onSelect, disabled = false, selected = false }: AnswerOptionCardProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onSelect(option.key)}
      style={({ pressed }) => [styles.press, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={`Opsi ${option.key}: ${option.label}`}
    >
      <Petak color={WARNA[option.key]} radius={18} depth={6} style={styles.card}>
        {selected ? <View pointerEvents="none" style={styles.selectedRing} /> : null}
        <View style={[styles.keyBox, selected && styles.keyBoxSelected]}>
          <Text style={[styles.key, selected && styles.keySelected]}>{option.key}</Text>
        </View>
        <Text style={styles.label} numberOfLines={4} adjustsFontSizeToFit minimumFontScale={0.7}>
          {option.label}
        </Text>
      </Petak>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: {
    flex: 1,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  card: {
    flex: 1,
    minHeight: 120,
    padding: 14,
    justifyContent: 'space-between',
  },
  selectedRing: {
    ...StyleSheet.absoluteFill,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: Palette.ink,
  },
  keyBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(18, 15, 43, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBoxSelected: {
    backgroundColor: Palette.ink,
  },
  key: {
    fontFamily: Fonts.display,
    fontSize: 20,
    color: Palette.ink,
  },
  keySelected: {
    color: Palette.text,
  },
  label: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 19,
    lineHeight: 23,
    color: Palette.ink,
  },
});
