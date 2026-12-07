import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DolanLogo, DolanWordmark } from '../src/components/ui/DolanLogo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../src/constants/theme';
import { useAuth } from '../src/context/AuthContext';

/**
 * Splash DOLAN. Latarnya papan "Rebut Sawah" miring seperti halaman login dashboard guru,
 * di atasnya wordmark "dolan." dengan aksen oranye.
 */

type TileKind = 'A' | 'B' | 'C' | 'D' | 'barn' | 'empty';

// Papan 7×9 petak, pola tetap (tidak acak) supaya tampilan konsisten.
const BOARD: TileKind[] = (
  'A.B.CDC' +
  '.CA..B.' +
  'D..BA.C' +
  'B.D.C.A' +
  '.A.*.D.' +
  'C.B.A.B' +
  'A.C..D.' +
  '.D.AB.C' +
  'B.A.C.D'
)
  .split('')
  .map((ch) => (ch === '.' ? 'empty' : ch === '*' ? 'barn' : (ch as TileKind)));

const TILE_COLOR: Record<TileKind, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
  barn: Palette.tileBarn,
  empty: 'rgba(255,255,255,0.035)',
};

export default function SplashScreen() {
  const router = useRouter();
  const [progress] = useState(() => new Animated.Value(0));
  const [enter] = useState(() => new Animated.Value(0));
  const [animDone, setAnimDone] = useState(false);
  const { status } = useAuth();

  // Setelah animasi selesai dan sesi akun sudah dipulihkan: tamu -> masuk, siswa -> beranda
  useEffect(() => {
    if (!animDone || status === 'memuat') return;
    router.replace(status === 'masuk' ? '/(tabs)' : '/(auth)/masuk');
  }, [animDone, status, router]);

  useEffect(() => {
    const enterAnim = Animated.timing(enter, {
      toValue: 1,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    const progressAnim = Animated.timing(progress, {
      toValue: 1,
      duration: 1800,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    });
    enterAnim.start();
    progressAnim.start(({ finished }) => {
      if (finished) setAnimDone(true);
    });
    return () => {
      enterAnim.stop();
      progressAnim.stop();
    };
  }, [enter, progress]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['12%', '100%'],
  });
  const lift = enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Papan petak miring di latar */}
      <View style={styles.boardWrap} pointerEvents="none">
        <View style={styles.board}>
          {BOARD.map((kind, i) => (
            <View
              key={i}
              style={[
                styles.tile,
                { backgroundColor: TILE_COLOR[kind] },
                kind === 'empty' && styles.tileEmpty,
                kind === 'barn' && styles.tileBarn,
              ]}
            />
          ))}
        </View>
      </View>
      {/* Vinyet supaya papan meredup ke tengah dan teks tetap terbaca */}
      <View style={styles.vignette} pointerEvents="none" />
      <View style={[styles.glow, styles.glowTop]} pointerEvents="none" />
      <View style={[styles.glow, styles.glowBottom]} pointerEvents="none" />

      <SafeAreaView style={styles.safe}>
        <Pressable style={styles.center} onPress={() => setAnimDone(true)}>
          <Animated.View style={[styles.brandBlock, { opacity: enter, transform: [{ translateY: lift }] }]}>
            <DolanLogo size={92} />
            <Text style={styles.eyebrow}>Aplikasi siswa</Text>
            <DolanWordmark size={60} />
            <Text style={styles.tagline}>
              Bab jadi permainan.{'\n'}Kelas jadi arena.
            </Text>
            <View style={styles.pill}>
              <View style={styles.pillDot} />
              <Text style={styles.pillText}>Main sambil mikir</Text>
            </View>
          </Animated.View>

          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerCaption}>Digital Olah Logika Ajar Nusantara</Text>
          <Text style={styles.footerOrg}>Pendidikan Teknologi Informasi · Universitas Nurul Huda</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const TILE = 74;
const GAP = 8;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
    overflow: 'hidden',
  },
  boardWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    width: TILE * 7 + GAP * 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    transform: [{ rotate: '-14deg' }, { scale: 1.15 }],
    opacity: 0.55,
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: 14,
  },
  tileEmpty: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  tileBarn: {
    borderWidth: 8,
    borderColor: 'rgba(18,15,43,0.25)',
  },
  vignette: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(18,15,43,0.72)',
  },
  glow: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
  },
  glowTop: {
    top: -160,
    right: -140,
    backgroundColor: 'rgba(128,134,242,0.1)',
  },
  glowBottom: {
    bottom: -180,
    left: -150,
    backgroundColor: 'rgba(69,201,173,0.07)',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xs,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: Colors.primary,
  },
  tagline: {
    marginTop: Spacing.md,
    fontFamily: Fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  pill: {
    marginTop: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  pillDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  pillText: {
    fontFamily: Fonts.bodySemi,
    color: Colors.textPrimary,
    fontSize: 13,
  },
  progressTrack: {
    marginTop: 48,
    width: 140,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
  footer: {
    alignItems: 'center',
    gap: 4,
  },
  footerCaption: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textSecondary,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  footerOrg: {
    fontFamily: Fonts.body,
    color: Colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
  },
});
