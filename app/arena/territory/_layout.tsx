import React from 'react';
import { Stack } from 'expo-router';
import { TerritoryProvider } from '../../../src/context/TerritoryContext';

export default function TerritoryLayout() {
  return (
    <TerritoryProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#120F2B' },
          animation: 'fade',
        }}
      />
    </TerritoryProvider>
  );
}
