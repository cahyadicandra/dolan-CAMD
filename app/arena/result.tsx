import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';

export default function ArenaResultScreen() {
  const router = useRouter();
  const { lastResult, currentQuestion, nextQuestion } = useArena();

  const isCorrect = lastResult?.isCorrect ?? true;
  const earnedPoints = lastResult?.earnedPoints ?? 120;
  const timeSpent = lastResult?.timeSpentSeconds ?? 6;
  const totalPoints = lastResult?.totalPoints ?? 940;
  const currentRank = lastResult?.currentRank ?? 2;
  const question = lastResult?.question ?? currentQuestion;

  const handleNextSimulation = () => {
    nextQuestion();
    router.replace('/arena/play');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <Text style={styles.topLabel}>
          Soal {question.index} / {question.total}
        </Text>

        {/* Result Banner */}
        <View
          style={[
            styles.resultBanner,
            isCorrect ? styles.bannerCorrect : styles.bannerWrong,
          ]}
        >
          <Ionicons
            name={isCorrect ? 'checkmark' : 'close'}
            size={36}
            color={isCorrect ? Colors.arenaMintText : '#7F1D1D'}
          />
          <Text
            style={[
              styles.resultTitle,
              { color: isCorrect ? Colors.arenaMintText : '#7F1D1D' },
            ]}
          >
            {isCorrect ? 'Benar!' : 'Belum Tepat'}
          </Text>
          <Text
            style={[
              styles.resultSubtitle,
              { color: isCorrect ? Colors.arenaMintText : '#7F1D1D' },
            ]}
          >
            +{earnedPoints} poin · menjawab dalam {timeSpent} detik
          </Text>
        </View>

        {/* Rank & Total Score */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Peringkat</Text>
            <Text style={styles.statValue}>#{currentRank}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total poin</Text>
            <Text style={[styles.statValue, styles.pointsHighlight]}>
              {totalPoints}
            </Text>
          </View>
        </View>

        {/* Pembahasan */}
        <View style={styles.explanationCard}>
          <Text style={styles.explanationTitle}>Pembahasan</Text>
          <Text style={styles.explanationText}>{question.explanation}</Text>
        </View>

        <View style={styles.spacer} />

        {/* Footer Actions */}
        <View style={styles.footer}>
          <Text style={styles.waitingText}>
            Soal berikutnya muncul saat guru melanjutkan di smartboard.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.simButton,
              pressed && styles.pressed,
            ]}
            onPress={handleNextSimulation}
          >
            <Text style={styles.simButtonText}>Kembali ke soal (simulasi)</Text>
          </Pressable>

          <Pressable
            style={styles.exitButton}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.exitButtonText}>Keluar ke Beranda</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  topLabel: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  resultBanner: {
    borderRadius: Radius.xl,
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  bannerCorrect: {
    backgroundColor: Colors.arenaMint,
  },
  bannerWrong: {
    backgroundColor: '#FDA4AF',
  },
  resultTitle: {
    fontSize: 30,
    fontWeight: '900',
  },
  resultSubtitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
  statLabel: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    color: Colors.arenaTextPrimary,
    fontSize: 26,
    fontWeight: '900',
  },
  pointsHighlight: {
    color: '#FDBA74',
  },
  explanationCard: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  explanationTitle: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  explanationText: {
    color: Colors.arenaTextPrimary,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 22,
  },
  spacer: {
    flex: 1,
  },
  footer: {
    gap: Spacing.md,
  },
  waitingText: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
  simButton: {
    backgroundColor: Colors.arenaSurfaceElevated,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  simButtonText: {
    color: Colors.arenaTextPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  exitButton: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  exitButtonText: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
});
