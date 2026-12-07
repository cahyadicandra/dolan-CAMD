import React from 'react';
import { Stack } from 'expo-router';
import { Colors } from '../../src/constants/theme';
import { useSpeedArenaEvents } from '../../src/context/ArenaContext';

export default function ArenaLayout() {
  // Listener event otomatis navigasi Speed Clash
  useSpeedArenaEvents();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.arenaBg },
      }}
    >
      <Stack.Screen name="join" />
      <Stack.Screen name="scan" />
      <Stack.Screen name="lobby" />
      <Stack.Screen name="play" />
      <Stack.Screen name="result" />
      <Stack.Screen name="leaderboard" />
      <Stack.Screen name="finish" />
      <Stack.Screen name="territory" />
    </Stack>
  );
}
