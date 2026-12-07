import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { Colors, Fonts, Radius } from '../../constants/theme';

interface TombolProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** utama = oranye; garis = berbingkai */
  varian?: 'utama' | 'garis';
  style?: StyleProp<ViewStyle>;
}

/** Tombol DOLAN: oranye dengan bibir bawah (seperti petak), atau berbingkai. */
export function Tombol({ label, onPress, disabled, loading, varian = 'utama', style }: TombolProps) {
  const utama = varian === 'utama';
  const mati = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={mati}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!mati, busy: !!loading }}
      style={({ pressed }) => [
        styles.base,
        utama ? styles.utama : styles.garis,
        mati && styles.mati,
        pressed && !mati && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={utama ? Colors.onPrimary : Colors.textPrimary} />
      ) : (
        <Text style={[styles.text, utama ? styles.textUtama : styles.textGaris]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 54,
  },
  utama: {
    backgroundColor: Colors.primary,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  garis: {
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  mati: {
    opacity: 0.45,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  text: {
    fontSize: 16,
  },
  textUtama: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.onPrimary,
  },
  textGaris: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textPrimary,
  },
});
