import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../../src/components/ui/Petak';
import { Eyebrow } from '../../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import { getQuestionsForModule } from '../../../src/features/practice/practiceQuestions';
import { getModuleProgress, type ModuleProgress } from '../../../src/features/practice/practiceStorage';
import { getPracticeModules } from '../../../src/services/homeService';
import type { PracticeModule } from '../../../src/types/home';

export default function PracticeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [moduleData, setModuleData] = useState<PracticeModule | null>(null);
  const [progress, setProgress] = useState<ModuleProgress | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDetail = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [modules, savedProgress] = await Promise.all([getPracticeModules(), getModuleProgress(id)]);
      setModuleData(modules.find((m) => m.id === id) ?? null);
      setProgress(savedProgress);
    } catch {
      setModuleData(null);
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
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Text style={styles.link}>← Kembali</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const localCount = getQuestionsForModule(moduleData.id).length;
  const questionsCount = localCount > 0 ? localCount : moduleData.totalQuestions;
  const totalDisplay = questionsCount > 0 ? questionsCount : (progress?.totalQuestions ?? moduleData.totalQuestions);
  const completedCount = progress?.completedQuestions ?? moduleData.completedQuestions;
  const status = progress?.status ?? moduleData.status;
  const bestScore = Math.max(progress?.bestScore ?? 0, moduleData.bestScore ?? 0);
  const estimatedMinutes = Math.max(2, Math.ceil(questionsCount * 0.5));
  const done = Math.min(completedCount, totalDisplay);
  const progressRatio = totalDisplay > 0 ? done / totalDisplay : 0;
  const babNo = moduleData.chapterLabel.replace(/\D/g, '') || '•';

  const ctaLabel =
    status === 'lanjutkan' && completedCount > 0 && completedCount < totalDisplay
      ? `Lanjutkan dari soal ${completedCount + 1}`
      : status === 'selesai'
        ? 'Ulangi latihan'
        : 'Mulai latihan';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Petak color={moduleData.accentText} radius={18} depth={6} style={styles.babTile}>
            <Text style={styles.babLabel}>BAB</Text>
            <Text style={styles.babNo}>{babNo}</Text>
          </Petak>
          <View style={styles.heroText}>
            <Eyebrow>{moduleData.subject}</Eyebrow>
            <Text style={styles.title}>{moduleData.title}</Text>
          </View>
        </View>

        <Text style={styles.description}>
          Latihan mandiri tanpa batas waktu ketat. Setiap jawaban langsung diikuti pembahasan.
        </Text>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{questionsCount}</Text>
            <Text style={styles.statLabel}>soal</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>±{estimatedMinutes}</Text>
            <Text style={styles.statLabel}>menit</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{bestScore}</Text>
            <Text style={styles.statLabel}>skor terbaik</Text>
          </View>
        </View>

        <View style={styles.progress}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progres</Text>
            <Text style={styles.progressCount}>
              {done}
              <Text style={styles.progressTotal}>/{totalDisplay}</Text>
            </Text>
          </View>
          {/* Satu petak kecil per soal: terisi = sudah dikerjakan */}
          <View style={styles.cells}>
            {Array.from({ length: totalDisplay }).map((_, i) => (
              <View
                key={i}
                style={[styles.cell, i < done && { backgroundColor: moduleData.accentText, borderColor: 'transparent' }]}
              />
            ))}
          </View>
          <Text style={styles.progressNote}>
            {progressRatio >= 1 ? 'Semua soal sudah dikerjakan.' : `${totalDisplay - done} soal lagi.`}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={() => router.push(`/latihan/${moduleData.id}/main` as never)}
          style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
        >
          <Text style={styles.startButtonText}>{ctaLabel}</Text>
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
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  link: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
  topBar: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  babTile: {
    width: 76,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
  },
  babLabel: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 10,
    letterSpacing: 1.4,
    color: 'rgba(18, 15, 43, 0.6)',
  },
  babNo: {
    fontFamily: Fonts.display,
    fontSize: 38,
    lineHeight: 40,
    color: Palette.ink,
  },
  heroText: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: -0.8,
    color: Colors.textPrimary,
  },
  description: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
  },
  stats: {
    flexDirection: 'row',
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  stat: {
    flex: 1,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderStrong,
    marginHorizontal: Spacing.md,
  },
  statValue: {
    fontFamily: Fonts.display,
    fontSize: 26,
    letterSpacing: -0.6,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  progress: {
    gap: Spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  progressTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  progressCount: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.primary,
  },
  progressTotal: {
    color: Colors.textMuted,
  },
  cells: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cell: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  progressNote: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  startButton: {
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
  startButtonText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
