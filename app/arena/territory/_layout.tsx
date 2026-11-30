import React from 'react';
import { Stack } from 'expo-router';
import { TerritoryProvider } from '../../../src/context/TerritoryContext';

export default function TerritoryLayout() {
  return (
    <TerritoryProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0B0F26' },
          animation: 'fade',
        }}
      />
    </TerritoryProvider>
  );
}
