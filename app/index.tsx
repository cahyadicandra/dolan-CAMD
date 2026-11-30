import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DolanLogo } from '../src/components/ui/DolanLogo';
import { Colors, Radius, Spacing } from '../src/constants/theme';

export default function SplashScreen() {
  const router = useRouter();
  const [progressAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 1800,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        router.replace('/(tabs)');
      }
    });
  }, [progressAnim, router]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['15%', '100%'],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Decorative subtle background tiles */}
      <View style={[styles.bgSquare, styles.bgSquareTopRight]} />
      <View style={[styles.bgSquare, styles.bgSquareBottomLeft]} />

      <Pressable
        style={styles.centerContent}
        onPress={() => router.replace('/(tabs)')}
      >
        <DolanLogo size={96} />

        <Text style={styles.brand}>DOLAN</Text>
        <Text style={styles.tagline}>
          Digital Olah Logika{'\n'}Ajar Nusantara
        </Text>

        <View style={styles.pill}>
          <Text style={styles.pillText}>Main sambil mikir</Text>
        </View>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
      </Pressable>

      <View style={styles.footer}>
        <View style={styles.universityBadge}>
          <Text style={styles.universityBadgeText}>UNUHA</Text>
        </View>
        <Text style={styles.footerCaption}>Dikembangkan oleh</Text>
        <Text style={styles.footerOrg}>Pendidikan Teknologi Informasi</Text>
        <Text style={styles.footerOrg}>Universitas Nurul Huda</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    justifyContent: 'space-between',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  bgSquare: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.08)',
    transform: [{ rotate: '15deg' }],
  },
  bgSquareTopRight: {
    top: -15,
    right: -25,
  },
  bgSquareBottomLeft: {
    bottom: 90,
    left: -30,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brand: {
    marginTop: Spacing.xxl,
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 3,
    color: '#FFFFFF',
  },
  tagline: {
    marginTop: Spacing.sm,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: '#DBEAFE',
    fontWeight: '500',
  },
  pill: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  pillText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  progressTrack: {
    marginTop: 48,
    width: 130,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    alignItems: 'center',
    gap: 2,
  },
  universityBadge: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  universityBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  footerCaption: {
    color: '#BFDBFE',
    fontSize: 11,
  },
  footerOrg: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
