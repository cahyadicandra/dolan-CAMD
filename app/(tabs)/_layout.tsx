import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { Colors, Fonts } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';

export default function TabsLayout() {
  const { status } = useAuth();
  // Tab utama hanya untuk siswa yang sudah masuk
  if (status === 'tamu') return <Redirect href="/(auth)/masuk" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopColor: Colors.borderStrong,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: Fonts.bodySemi,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={typeof color === 'string' ? color : Colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="latihan"
        options={{
          title: 'Latihan',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'list' : 'list-outline'}
              size={size}
              color={typeof color === 'string' ? color : Colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="peringkat"
        options={{
          title: 'Peringkat',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'trophy' : 'trophy-outline'}
              size={size}
              color={typeof color === 'string' ? color : Colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={size}
              color={typeof color === 'string' ? color : Colors.textMuted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
