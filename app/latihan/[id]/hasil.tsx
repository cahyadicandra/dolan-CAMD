import { kunciSebagaiArray } from '../../../src/utils/soal';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../../src/components/ui/Petak';
import { Eyebrow } from '../../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import {
  getModuleProgress,
  type PracticeResultSummary,
} from '../../../src/features/practice/practiceStorage';

export default function PracticeResultScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [result, setResult] = useState<PracticeResultSummary | null>(null);

  useEffect(() => {
    if (!id) return;
    getModuleProgress(id).then((progress) => {
      if (progress?.lastResult) {
        setResult(progress.lastResult);
      }
    });
  }, [id]);

  if (!result) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>Belum ada hasil latihan.</Text>
          <Pressable
            onPress={() => router.replace('/(tabs)/latihan')}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Kembali ke Latihan</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const wrongIds = result.wrongQuestions.map((q) => q.id).join(',');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Eyebrow>Latihan selesai</Eyebrow>
          <Text style={styles.headline}>
            {result.accuracyPercent >= 80 ? 'Mantap.' : result.accuracyPercent >= 50 ? 'Lumayan.' : 'Ayo ulangi.'}
          </Text>
        </View>

        <Petak color={Palette.tileB} radius={22} depth={6} style={styles.scoreTile}>
          <Text style={styles.scoreLabel}>Skor</Text>
          <Text style={styles.scoreText}>{result.score}</Text>
        </Petak>

        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>{result.accuracyPercent}%</Text>
            <Text style={styles.metricLabel}>akurasi</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>
              {result.correctCount}/{result.totalCount}
            </Text>
            <Text style={styles.metricLabel}>benar</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>{result.avgTimeSeconds}s</Text>
            <Text style={styles.metricLabel}>rata-rata</Text>
          </View>
        </View>

        {result.wrongQuestions.length > 0 ? (
          <View style={styles.wrongSection}>
            <Text style={styles.sectionTitle}>
              Perlu dipelajari lagi
            </Text>
            {result.wrongQuestions.map((q) => (
              <View key={q.id} style={styles.wrongCard}>
                <Text style={styles.wrongQuestion}>{q.question}</Text>
                <Text style={styles.correctAnswer}>
                  Jawaban benar: {q.correctKey} ·{' '}
                  {q.options.filter((o) => kunciSebagaiArray(q.correctKey).includes(o.key)).map((o) => o.label).join(', ')}
                </Text>
                <Text style={styles.explanation}>{q.explanation}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.perfectCard}>
            <Text style={styles.perfectText}>
              Semua soal dijawab benar.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {result.wrongQuestions.length > 0 ? (
          <Pressable
            onPress={() =>
              router.replace({
                pathname: `/latihan/${id}/main`,
                params: { retryIds: wrongIds },
              } as never)
            }
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>Ulangi yang salah</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => router.replace('/(tabs)/latihan')}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryButtonText}>Kembali</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  emptyText: {
    fontFamily: Fonts.body,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  headline: {
    fontFamily: Fonts.display,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: Colors.textPrimary,
  },
  scoreText: {
    fontFamily: Fonts.display,
    fontSize: 64,
    lineHeight: 66,
    letterSpacing: -2,
    color: Palette.ink,
  },
  metricsRow: {
    flexDirection: 'row',
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  metricBox: {
    flex: 1,
  },
  metricValue: {
    fontFamily: Fonts.display,
    fontSize: 26,
    letterSpacing: -0.6,
    color: Colors.textPrimary,
  },
  metricLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  wrongSection: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  wrongCard: {
    gap: 6,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  wrongQuestion: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  correctAnswer: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.success,
  },
  explanation: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  perfectCard: {
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.success,
  },
  perfectText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  primaryButtonText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 15,
    color: Colors.onPrimary,
  },
  secondaryButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  pressed: {
    opacity: 0.9,
  },
  header: {
    gap: 6,
  },
  scoreTile: {
    padding: Spacing.xl,
  },
  scoreLabel: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: 'rgba(18, 15, 43, 0.65)',
  },
  metricDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderStrong,
    marginHorizontal: Spacing.md,
  },
});
