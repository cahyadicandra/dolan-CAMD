import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Fonts } from '../../../constants/theme';
import { AnswerKey, LiveAnswerResult } from '../../../types/speed';
import { kunciSebagaiArray } from '../../../utils/soal';

export interface ResultCardProps {
  result: LiveAnswerResult;
  theme?: 'arena' | 'light';
}

export function ResultCard({ result, theme = 'arena' }: ResultCardProps) {
  const isLight = theme === 'light';
  const { isCorrect, earnedPoints, timeSpentSeconds, correctKey, explanation, classStats } = result;
  const kunci = kunciSebagaiArray(correctKey);
  const statKeys = (['A', 'B', 'C', 'D'] as AnswerKey[]).filter((k) => classStats?.[k] != null);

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
          color={isCorrect ? Colors.arenaMintText : Colors.danger}
        />
        <Text
          style={[
            styles.resultTitle,
            { color: isCorrect ? Colors.arenaMintText : Colors.danger },
          ]}
        >
          {isCorrect ? 'Benar!' : 'Belum Tepat'}
        </Text>
        <Text
          style={[
            styles.resultSubtitle,
            { color: isCorrect ? Colors.arenaMintText : Colors.danger },
          ]}
        >
          {isCorrect
            ? `+${earnedPoints} poin · menjawab dalam ${timeSpentSeconds} detik`
            : `Kunci jawaban yang benar: Opsi ${kunci.join(', ')}`}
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
            { color: isLight ? '#7D79A0' : Colors.arenaTextSecondary },
          ]}
        >
          Pembahasan
        </Text>
        <Text
          style={[
            styles.explanationText,
            { color: isLight ? '#120F2B' : Colors.arenaTextPrimary },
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
              { color: isLight ? '#7D79A0' : Colors.arenaTextSecondary },
            ]}
          >
            Statistik Jawaban Kelas
          </Text>
          <View style={styles.statsRow}>
            {statKeys.map((key) => {
              const pct = classStats[key] ?? 0;
              const isKeyCorrect = kunci.includes(key);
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
                      { color: isLight ? '#120F2B' : Colors.arenaTextPrimary },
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
    backgroundColor: Colors.dangerLight,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  resultTitle: {
    fontFamily: Fonts.display,
    fontSize: 28,
  },
  resultSubtitle: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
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
    borderColor: '#E4E1F5',
  },
  explanationTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  explanationText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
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
    borderColor: '#E4E1F5',
  },
  statsTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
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
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: '#A9A5C8',
  },
  statKeyTextCorrect: {
    color: '#45C9AD',
  },
  statPctText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 15,
  },
  statPctTextCorrect: {
    color: '#45C9AD',
  },
});
