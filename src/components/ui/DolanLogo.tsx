import React from 'react';
import { StyleSheet, Text, View, type TextStyle, type StyleProp } from 'react-native';
import { Colors, Fonts, Palette } from '../../constants/theme';

interface DolanLogoProps {
  size?: number;
}

/** Ikon DOLAN: papan 2×2 petak sawah dengan warna tim A–D (sama dengan smartboard). */
export function DolanLogo({ size = 88 }: DolanLogoProps) {
  const padding = size * 0.12;
  const gap = size * 0.07;
  const radius = size * 0.26;
  const tileRadius = size * 0.12;

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: radius, padding, gap },
      ]}
    >
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { borderRadius: tileRadius, backgroundColor: Palette.tileA }]} />
        <View style={[styles.tile, { borderRadius: tileRadius, backgroundColor: Palette.accent }]}>
          <Text style={[styles.star, { fontSize: size * 0.2 }]}>★</Text>
        </View>
      </View>
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, { borderRadius: tileRadius, backgroundColor: Palette.tileC }]} />
        <View style={[styles.tile, { borderRadius: tileRadius, backgroundColor: Palette.tileD }]} />
      </View>
    </View>
  );
}

interface DolanWordmarkProps {
  size?: number;
  style?: StyleProp<TextStyle>;
}

/** Wordmark "dolan." seperti di login dashboard guru & topbar smartboard. */
export function DolanWordmark({ size = 34, style }: DolanWordmarkProps) {
  return (
    <Text
      style={[
        styles.wordmark,
        { fontSize: size, lineHeight: size * 1.1, letterSpacing: -size * 0.05 },
        style,
      ]}
    >
      dolan<Text style={styles.wordmarkDot}>.</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-6deg' }],
    shadowColor: '#050314',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
  },
  tile: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  star: {
    color: Palette.onAccent,
    fontFamily: Fonts.bodyBold,
  },
  wordmark: {
    fontFamily: Fonts.display,
    color: Colors.textPrimary,
  },
  wordmarkDot: {
    color: Colors.primary,
  },
});
