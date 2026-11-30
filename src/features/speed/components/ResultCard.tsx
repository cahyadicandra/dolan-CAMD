import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../../src/constants/theme';
import { AnswerKey, LiveAnswerResult } from '../../../src/types/speed';

export interface ResultCardProps {
  result: LiveAnswerResult;
  theme?: 'arena' | 'light';
}

export function ResultCard({ result, theme = 'arena' }: ResultCardProps) {
  const isLight = theme === 'light';
  const { isCorrect, earnedPoints, timeSpentSeconds, correctKey, explanation, classStats } = result;

  return (
    <View style={styles.container}>
      {/* Result Banner */}
      <View
        style={[
          styles.resultBanner,
          isCorrect ? styles.bannerCorrect : styles.bannerWrong,
        ]}
      >
        <Ionicons
          name={isCorrect ? 'checkmark-circle' : 'close-circle'}
          size={44}
          color={isCorrect ? Colors.arenaMintText : '#991B1B'}
        />
        <Text
          style={[
            styles.resultTitle,
            { color: isCorrect ? Colors.arenaMintText : '#991B1B' },
          ]}
        >
          {isCorrect ? 'Benar!' : 'Belum Tepat'}
        </Text>
        <Text
          style={[
            styles.resultSubtitle,
            { color: isCorrect ? Colors.arenaMintText : '#991B1B' },
          ]}
        >
          {isCorrect
            ? `+${earnedPoints} poin · menjawab dalam ${timeSpentSeconds} detik`
            : `Kunci jawaban yang benar: Opsi ${correctKey}`}
        </Text>
      </View>

      {/* Pembahasan */}
      <View
        style={[
          styles.explanationCard,
          isLight ? styles.explanationCardLight : styles.explanationCardDark,
        ]}
      >
        <Text
          style={[
            styles.explanationTitle,
            { color: isLight ? '#64748B' : Colors.arenaTextSecondary },
          ]}
        >
          Pembahasan
        </Text>
        <Text
          style={[
            styles.explanationText,
            { color: isLight ? '#0F172A' : Colors.arenaTextPrimary },
          ]}
        >
          {explanation}
        </Text>
      </View>

      {/* Class Stats jika tersedia */}
      {classStats && (
        <View
          style={[
            styles.statsCard,
            isLight ? styles.statsCardLight : styles.statsCardDark,
          ]}
        >
          <Text
            style={[
              styles.statsTitle,
              { color: isLight ? '#64748B' : Colors.arenaTextSecondary },
            ]}
          >
            Statistik Jawaban Kelas
          </Text>
          <View style={styles.statsRow}>
            {(['A', 'B', 'C', 'D'] as AnswerKey[]).map((key) => {
              const pct = classStats[key] ?? 0;
              const isKeyCorrect = key === correctKey;
              return (
                <View key={key} style={styles.statCol}>
                  <Text
                    style={[
                      styles.statKeyText,
                      isKeyCorrect && styles.statKeyTextCorrect,
                    ]}
                  >
                    {key}
                  </Text>
                  <Text
                    style={[
                      styles.statPctText,
                      { color: isLight ? '#0F172A' : Colors.arenaTextPrimary },
                      isKeyCorrect && styles.statPctTextCorrect,
                    ]}
                  >
                    {pct}%
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  resultBanner: {
    borderRadius: Radius.xl,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  bannerCorrect: {
    backgroundColor: Colors.arenaMint,
  },
  bannerWrong: {
    backgroundColor: '#FEE2E2',
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: '900',
  },
  resultSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  explanationCard: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  explanationCardDark: {
    backgroundColor: Colors.arenaSurface,
    borderColor: Colors.arenaBorder,
  },
  explanationCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  explanationTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  explanationText: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 22,
  },
  statsCard: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  statsCardDark: {
    backgroundColor: Colors.arenaSurface,
    borderColor: Colors.arenaBorder,
  },
  statsCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  statsTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCol: {
    alignItems: 'center',
    gap: 2,
  },
  statKeyText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
  },
  statKeyTextCorrect: {
    color: '#10B981',
  },
  statPctText: {
    fontSize: 15,
    fontWeight: '800',
  },
  statPctTextCorrect: {
    color: '#10B981',
  },
});
