import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ambilMaskot, WARNA_MASKOT } from '../../utils/maskot';

interface MaskotAvatarProps {
  maskot?: string | null;
  /** dipakai memilih maskot tetap bila `maskot` kosong */
  nama?: string;
  size?: number;
}

/** Maskot hewan Nusantara di dalam lingkaran warna petak, sama seperti smartboard. */
export function MaskotAvatar({ maskot, nama = '', size = 40 }: MaskotAvatarProps) {
  const m = ambilMaskot(maskot, nama);
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: WARNA_MASKOT[m.warna] },
      ]}
      accessibilityLabel={`Maskot ${m.nama}`}
    >
      <Text style={{ fontSize: size * 0.55 }}>{m.emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
