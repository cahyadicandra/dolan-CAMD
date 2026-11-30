import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface DolanLogoProps {
  size?: number;
}

export function DolanLogo({ size = 88 }: DolanLogoProps) {
  const padding = size * 0.14;
  const gap = size * 0.08;
  const radius = size * 0.24;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: radius,
          padding,
          gap,
        },
      ]}
    >
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, styles.tileOrange]} />
        <View style={[styles.tile, styles.tileBlue]}>
          <Text style={[styles.star, { fontSize: size * 0.2 }]}>★</Text>
        </View>
      </View>
      <View style={[styles.row, { gap }]}>
        <View style={[styles.tile, styles.tileMint]} />
        <View style={[styles.tile, styles.tileSoftBlue]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-6deg' }],
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
  },
  tile: {
    flex: 1,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileOrange: {
    backgroundColor: '#FDBA74',
  },
  tileBlue: {
    backgroundColor: '#2B5BF5',
  },
  tileMint: {
    backgroundColor: '#5EEAD4',
  },
  tileSoftBlue: {
    backgroundColor: '#93C5FD',
  },
  star: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
