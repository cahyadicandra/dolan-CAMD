import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnswerOptionCard } from '../../src/components/ui/AnswerOptionCard';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import { useCountdown } from '../../src/hooks/useCountdown';
import { AnswerKey } from '../../src/types';

export default function ArenaPlayScreen() {
  const router = useRouter();
  const { nickname, score, currentQuestion, submitAnswer } = useArena();
  const [answered, setAnswered] = useState(false);

  const handleSelect = useCallback(
    (key: AnswerKey | null, timeSpent: number) => {
      if (answered) return;
      setAnswered(true);
      submitAnswer(key, timeSpent);
      router.replace('/arena/result');
    },
    [answered, router, submitAnswer]
  );

  const { secondsLeft, elapsedSeconds, progress } = useCountdown({
    initialSeconds: currentQuestion.durationSeconds,
    active: !answered,
    onExpire: () => handleSelect(null, currentQuestion.durationSeconds),
  });

  const [optA, optB, optC, optD] = currentQuestion.options;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        {/* Header Bar */}
        <View style={styles.header}>
          <Text style={styles.questionCounter}>
            Soal {currentQuestion.index} / {currentQuestion.total}
          </Text>
          <Text style={styles.scoreText}>
            {nickname} · <Text style={styles.scoreHighlight}>{score} poin</Text>
          </Text>
        </View>

        {/* Timer Progress Bar */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.max(4, progress * 100)}%` },
            ]}
          />
        </View>

        {/* Question Card */}
        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
          <Text style={styles.timerHint}>
            Lihat juga di smartboard · sisa {secondsLeft} detik
          </Text>
        </View>

        {/* 2x2 Options Grid */}
        <View style={styles.optionsGrid}>
          <View style={styles.optionRow}>
            <AnswerOptionCard
              option={optA}
              disabled={answered}
              onSelect={(key) => handleSelect(key, elapsedSeconds)}
            />
            <AnswerOptionCard
              option={optB}
              disabled={answered}
              onSelect={(key) => handleSelect(key, elapsedSeconds)}
            />
          </View>
          <View style={styles.optionRow}>
            <AnswerOptionCard
              option={optC}
              disabled={answered}
              onSelect={(key) => handleSelect(key, elapsedSeconds)}
            />
            <AnswerOptionCard
              option={optD}
              disabled={answered}
              onSelect={(key) => handleSelect(key, elapsedSeconds)}
            />
          </View>
        </View>

        {/* Footer Note */}
        <Text style={styles.footerNote}>
          Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
        </Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionCounter: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  scoreText: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  scoreHighlight: {
    color: Colors.arenaTextPrimary,
    fontWeight: '800',
  },
  progressTrack: {
    height: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.arenaSurfaceElevated,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.orange,
  },
  questionCard: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  questionText: {
    color: Colors.arenaTextPrimary,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 28,
  },
  timerHint: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
  },
  optionsGrid: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md,
  },
  optionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  footerNote: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
