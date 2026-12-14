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
        <View style={styles.labelWrap}>
          <Text style={styles.label} numberOfLines={4} adjustsFontSizeToFit minimumFontScale={0.45}>
            {option.label}
          </Text>
        </View>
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
  },
  selectedRing: {
    ...StyleSheet.absoluteFill,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: Palette.ink,
  },
  keyBox: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 15, 43, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBoxSelected: {
    backgroundColor: Palette.ink,
  },
  key: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Palette.ink,
  },
  keySelected: {
    color: Palette.text,
  },
  labelWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 26,
    paddingHorizontal: 4,
  },
  label: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
    color: Palette.ink,
  },
});
