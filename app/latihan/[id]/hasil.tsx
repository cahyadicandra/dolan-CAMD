import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing } from '../../../src/constants/theme';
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
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryCard}>
          <View style={styles.trophyCircle}>
            <Ionicons name="trophy" size={34} color={Colors.warning} />
          </View>
          <Text style={styles.headline}>Latihan Selesai!</Text>
          <Text style={styles.scoreText}>{result.score} poin</Text>

          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{result.accuracyPercent}%</Text>
              <Text style={styles.metricLabel}>Akurasi</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>
                {result.correctCount}/{result.totalCount}
              </Text>
              <Text style={styles.metricLabel}>Benar</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{result.avgTimeSeconds} dtk</Text>
              <Text style={styles.metricLabel}>Rata-rata</Text>
            </View>
          </View>
        </View>

        {result.wrongQuestions.length > 0 ? (
          <View style={styles.wrongSection}>
            <Text style={styles.sectionTitle}>
              Perlu dipelajari ({result.wrongQuestions.length} soal)
            </Text>
            {result.wrongQuestions.map((q) => (
              <View key={q.id} style={styles.wrongCard}>
                <Text style={styles.wrongQuestion}>{q.question}</Text>
                <Text style={styles.correctAnswer}>
                  Jawaban benar: {q.correctKey} ·{' '}
                  {q.options.find((o) => o.key === q.correctKey)?.label}
                </Text>
                <Text style={styles.explanation}>{q.explanation}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.perfectCard}>
            <Ionicons
              name="checkmark-circle"
              size={28}
              color={Colors.success}
            />
            <Text style={styles.perfectText}>
              Sempurna! Semua soal dijawab dengan benar.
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
    fontSize: 15,
    color: Colors.textSecondary,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadows.card,
  },
  trophyCircle: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.warningLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  headline: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  scoreText: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  metricsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: Spacing.sm,
  },
  metricBox: {
    flex: 1,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  metricLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  wrongSection: {
    gap: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  wrongCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: 6,
    borderLeftWidth: 4,
    borderLeftColor: Colors.danger,
    ...Shadows.card,
  },
  wrongQuestion: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  correctAnswer: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.success,
  },
  explanation: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  perfectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.successLight,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
  perfectText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  footer: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: Colors.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.9,
  },
});
