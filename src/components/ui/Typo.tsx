import React from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';
import { Colors, Fonts } from '../../constants/theme';

interface TypoProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}

/** Label kecil kapital berjarak lebar, oranye (seperti "MULAI HARI INI" di dashboard guru). */
export function Eyebrow({ children, style, numberOfLines }: TypoProps) {
  return (
    <Text numberOfLines={numberOfLines} style={[styles.eyebrow, style]}>
      {children}
    </Text>
  );
}

/** Judul bagian dengan font display Bricolage. */
export function SectionTitle({ children, style }: TypoProps) {
  return <Text style={[styles.section, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: Colors.primary,
  },
  section: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
});
