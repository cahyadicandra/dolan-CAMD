import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../../src/components/ui/Petak';
import { Eyebrow } from '../../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { TeamScoreList } from '../../../src/features/territory/TeamScoreList';

export default function TerritoryRevealScreen() {
  const router = useRouter();
  const { lastResult, teams, myTeamId, turn, proceedToNextTurn } = useTerritory();

  const handleNext = () => {
    proceedToNextTurn();
    if (turn.season >= turn.totalSeasons) {
      router.replace('/arena/territory/finish');
    } else {
      router.replace('/arena/territory/watch');
    }
  };

  const isCorrect = lastResult?.correct ?? false;
  const nilai = lastResult?.tile?.value ?? 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Eyebrow style={styles.eyebrow}>
          Musim {turn.season} dari {turn.totalSeasons}
        </Eyebrow>

        <Petak color={isCorrect ? Palette.tileC : Palette.danger} radius={22} depth={6} style={styles.verdict}>
          <Text style={styles.verdictTitle}>{isCorrect ? 'Petak direbut.' : 'Belum tepat.'}</Text>
          <View style={styles.verdictRow}>
            <Text style={styles.verdictPoints}>+{isCorrect ? nilai : 0}</Text>
            <Text style={styles.verdictMeta}>{isCorrect ? 'poin panen\nuntuk timmu' : 'petak tetap\nkosong'}</Text>
          </View>
        </Petak>

        {lastResult ? (
          <>
            <View style={styles.block}>
              <Text style={styles.blockLabel}>Kunci jawaban</Text>
              <Text style={styles.keyText}>Opsi {lastResult.correctKey}</Text>
            </View>
            <View style={styles.explain}>
              <Text style={styles.blockLabel}>Pembahasan</Text>
              <Text style={styles.explainText}>{lastResult.explanation}</Text>
            </View>
          </>
        ) : null}

        <TeamScoreList teams={teams} myTeamId={myTeamId} />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {turn.season >= turn.totalSeasons ? 'Lihat hasil akhir' : 'Giliran berikutnya'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  eyebrow: {
    color: Colors.textMuted,
  },
  verdict: {
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  verdictTitle: {
    fontFamily: Fonts.display,
    fontSize: 34,
    letterSpacing: -1,
    color: Palette.ink,
  },
  verdictRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  verdictPoints: {
    fontFamily: Fonts.display,
    fontSize: 54,
    lineHeight: 56,
    letterSpacing: -2,
    color: Palette.ink,
  },
  verdictMeta: {
    paddingBottom: 8,
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    lineHeight: 17,
    color: 'rgba(18, 15, 43, 0.7)',
  },
  block: {
    gap: 4,
  },
  blockLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  keyText: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.textPrimary,
  },
  explain: {
    gap: Spacing.sm,
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  explainText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  nextButton: {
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
  nextButtonText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
