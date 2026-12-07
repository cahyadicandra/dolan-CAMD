import { Stack } from 'expo-router';
import React from 'react';
import { Colors } from '../../src/constants/theme';

/** Halaman tamu: masuk & daftar. Setelah berhasil, layar masing-masing yang menentukan tujuan. */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: Colors.background },
      }}
    />
  );
}
