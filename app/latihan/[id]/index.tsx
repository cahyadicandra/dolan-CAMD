import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing } from '../../../src/constants/theme';
import { getQuestionsForModule } from '../../../src/features/practice/practiceQuestions';
import {
  getModuleProgress,
  type ModuleProgress,
} from '../../../src/features/practice/practiceStorage';
import { getPracticeModules } from '../../../src/services/homeService';
import type { PracticeModule } from '../../../src/types/home';

export default function PracticeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [moduleData, setModuleData] = useState<PracticeModule | null>(null);
  const [progress, setProgress] = useState<ModuleProgress | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [modules, savedProgress] = await Promise.all([
        getPracticeModules(),
        getModuleProgress(id),
      ]);
      const found = modules.find((m) => m.id === id) ?? null;
      setModuleData(found);
      setProgress(savedProgress);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadDetail();
    }, [loadDetail]),
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!moduleData) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.notFoundTitle}>Modul latihan tidak ditemukan</Text>
          <Pressable
            onPress={() => router.back()}
            style={styles.backFallbackBtn}
          >
            <Text style={styles.backFallbackText}>Kembali</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const questionsCount = getQuestionsForModule(moduleData.id).length;
  const completedCount =
    progress?.completedQuestions ?? moduleData.completedQuestions;
  const totalDisplay = progress?.totalQuestions ?? questionsCount;
  const status = progress?.status ?? moduleData.status;
  const bestScore = progress?.bestScore ?? 0;
  const estimatedMinutes = Math.max(2, Math.ceil(questionsCount * 0.5));
  const progressRatio =
    totalDisplay > 0 ? Math.min(1, completedCount / totalDisplay) : 0;

  const ctaLabel =
    status === 'lanjutkan' && completedCount > 0 && completedCount < totalDisplay
      ? `Lanjutkan (${completedCount}/${totalDisplay})`
      : status === 'selesai'
      ? 'Ulangi latihan'
      : 'Mulai latihan';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Detail Latihan</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View
            style={[
              styles.chapterBadge,
              { backgroundColor: moduleData.accentBg },
            ]}
          >
            <Text
              style={[styles.chapterText, { color: moduleData.accentText }]}
            >
              {moduleData.subject} · {moduleData.chapterLabel}
            </Text>
          </View>

          <Text style={styles.title}>{moduleData.title}</Text>
          <Text style={styles.description}>
            Mode latihan mandiri tanpa batas waktu ketat. Setiap jawaban langsung
            disertai pembahasan lengkap.
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons
                name="help-circle-outline"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.metaText}>{questionsCount} soal</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={18} color={Colors.orange} />
              <Text style={styles.metaText}>~{estimatedMinutes} menit</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons
                name="trophy-outline"
                size={18}
                color={Colors.success}
              />
              <Text style={styles.metaText}>Skor terbaik: {bestScore}</Text>
            </View>
          </View>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progres belajar</Text>
            <Text style={styles.progressCount}>
              {Math.min(completedCount, totalDisplay)}/{totalDisplay} soal
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressRatio * 100}%` },
              ]}
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={() => router.push(`/latihan/${moduleData.id}/main` as never)}
          style={({ pressed }) => [
            styles.startButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.startButtonText}>{ctaLabel}</Text>
          <Ionicons name="play" size={18} color={Colors.surface} />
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
  notFoundTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  backFallbackBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  backFallbackText: {
    color: Colors.surface,
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.card,
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  topBarSpacer: {
    width: 40,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  heroCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
    ...Shadows.card,
  },
  chapterBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  chapterText: {
    fontSize: 12,
    fontWeight: '800',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  progressCount: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  progressTrack: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.success,
  },
  footer: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  startButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  startButtonText: {
    color: Colors.surface,
    fontSize: 15,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.9,
  },
});
