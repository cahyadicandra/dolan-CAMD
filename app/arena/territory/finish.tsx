import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../../src/components/ui/Petak';
import { Eyebrow } from '../../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { TeamScoreList } from '../../../src/features/territory/TeamScoreList';
import { TerritoryGrid } from '../../../src/features/territory/TerritoryGrid';
import { unlockBadge } from '../../../src/services/profileService';

export default function TerritoryFinishScreen() {
  const router = useRouter();
  const { grid, teams, myTeamId, resetGame } = useTerritory();

  const sorted = [...teams].sort((a, b) => b.score - a.score);
  const juara = sorted[0];
  const timkuJuara = juara.id === myTeamId;

  useEffect(() => {
    if (timkuJuara) {
      unlockBadge('badge-petani');
    }
  }, [timkuJuara]);

  const handleReturnHome = () => {
    resetGame();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Eyebrow>Musim tanam selesai</Eyebrow>
          <Text style={styles.title}>Panen raya</Text>
        </View>

        {/* Juara */}
        <Petak color={juara.color} radius={22} depth={6} style={styles.champion}>
          <Text style={styles.championLabel}>Juara 1</Text>
          <Text style={styles.championName}>{juara.name}</Text>
          <View style={styles.championRow}>
            <Text style={styles.championScore}>{juara.score}</Text>
            <Text style={styles.championMeta}>
              poin{'\n'}
              {juara.tiles} petak sawah
            </Text>
          </View>
          {timkuJuara ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Lencana baru: Petani Ulung</Text>
            </View>
          ) : null}
        </Petak>

        <TeamScoreList teams={teams} myTeamId={myTeamId} title="Klasemen akhir" />

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Peta sawah akhir</Text>
          <TerritoryGrid grid={grid} teams={teams} compact />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={({ pressed }) => [styles.homeBtn, pressed && styles.pressed]} onPress={handleReturnHome}>
          <Text style={styles.homeBtnText}>Kembali ke beranda</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  header: {
    gap: 6,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: Colors.textPrimary,
  },
  champion: {
    padding: Spacing.xl,
    gap: 4,
  },
  championLabel: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: 'rgba(18, 15, 43, 0.65)',
  },
  championName: {
    fontFamily: Fonts.display,
    fontSize: 32,
    letterSpacing: -1,
    color: INK,
  },
  championRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  championScore: {
    fontFamily: Fonts.display,
    fontSize: 52,
    lineHeight: 54,
    letterSpacing: -2,
    color: INK,
  },
  championMeta: {
    paddingBottom: 8,
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    lineHeight: 17,
    color: 'rgba(18, 15, 43, 0.7)',
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: Spacing.md,
    backgroundColor: INK,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Palette.tileBarn,
  },
  block: {
    gap: Spacing.md,
  },
  blockTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  homeBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  homeBtnText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
