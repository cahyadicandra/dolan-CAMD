import React, { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

interface PetakProps {
  /** warna dasar petak (tile A–D, lumbung, dsb.) */
  color: string;
  radius?: number;
  /** tebal "bibir" bawah seperti ubin papan (inset shadow di CMS) */
  depth?: number;
  /** garis-garis miring halus seperti petak sawah */
  striped?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

const STRIPE_GAP = 14;
const STRIPE_COUNT = 40;

/**
 * Petak sawah DOLAN: ubin berwarna dengan garis miring samar dan bibir bawah lebih gelap.
 * Padanan `.auth-tile` / `.option-card` di Dolan-cms.
 */
export function Petak({
  color,
  radius = 16,
  depth = 5,
  striped = true,
  style,
  children,
}: PetakProps) {
  const stripes = useMemo(
    () =>
      striped
        ? Array.from({ length: STRIPE_COUNT }, (_, i) => (
            <View key={i} style={[styles.stripe, { left: i * STRIPE_GAP - 200 }]} />
          ))
        : null,
    [striped],
  );

  return (
    <View
      style={[
        styles.tile,
        { backgroundColor: color, borderRadius: radius, borderBottomWidth: depth },
        style,
      ]}
    >
      {striped ? (
        <View pointerEvents="none" style={[styles.stripeLayer, { borderRadius: radius }]}>
          {stripes}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    overflow: 'hidden',
    borderBottomColor: 'rgba(0, 0, 0, 0.16)',
  },
  stripeLayer: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  stripe: {
    position: 'absolute',
    top: -200,
    width: 2,
    height: 900,
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    transform: [{ rotate: '45deg' }],
  },
});
