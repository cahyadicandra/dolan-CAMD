import { Stack } from 'expo-router';
import React from 'react';
import { Colors } from '../../src/constants/theme';

export default function ArenaLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.arenaBg },
      }}
    >
      <Stack.Screen name="join" />
      <Stack.Screen name="play" />
      <Stack.Screen name="result" />
    </Stack>
  );
}
