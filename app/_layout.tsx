import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ArenaProvider } from '../src/context/ArenaContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ArenaProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="arena" />
        </Stack>
      </ArenaProvider>
    </SafeAreaProvider>
  );
}
