import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../src/components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { ModulRow } from '../../src/features/practice/ModulRow';
import { kesulitanModul, rentangLevel } from '../../src/features/practice/practiceQuestions';
import {
  applyStoredProgress,
  getAllPracticeProgress,
  type ModuleProgress,
} from '../../src/features/practice/practiceStorage';
import { getPracticeModules } from '../../src/services/homeService';
import type { PracticeModule } from '../../src/types/home';

export default function LatihanScreen() {
  const router = useRouter();
  const [modules, setModules] = useState<PracticeModule[]>([]);
  const [progress, setProgress] = useState<Record<string, ModuleProgress>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [mapel, setMapel] = useState('Semua');
  const [cari, setCari] = useState('');

  const loadModules = useCallback(async () => {
    try {
      const raw = await getPracticeModules();
      const [merged, semua] = await Promise.all([applyStoredProgress(raw), getAllPracticeProgress()]);
      setModules(merged);
      setProgress(semua);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar latihan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadModules();
    }, [loadModules]),
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadModules();
    setRefreshing(false);
  }, [loadModules]);

  // Filter mapel diambil dari modul yang ada, bukan daftar tetap
  const daftarMapel = useMemo(() => ['Semua', ...Array.from(new Set(modules.map((m) => m.subject)))], [modules]);

  const tampil = useMemo(() => {
    const urutan = { lanjutkan: 0, baru: 1, selesai: 2 } as const;
    const kata = cari.trim().toLowerCase();
    return modules
      .filter((m) => {
        if (mapel !== 'Semua' && m.subject !== mapel) return false;
        if (!kata) return true;
        return m.title.toLowerCase().includes(kata) || m.subject.toLowerCase().includes(kata);
      })
      .sort((a, b) => urutan[a.status] - urutan[b.status]);
  }, [modules, mapel, cari]);

  // Latihan terakhir yang belum selesai (paling banyak progresnya)
  const terakhir = useMemo(
    () =>
      tampil
        .filter((m) => m.status === 'lanjutkan' && m.completedQuestions > 0 && m.totalQuestions > 0)
        .sort((a, b) => b.completedQuestions / b.totalQuestions - a.completedQuestions / a.totalQuestions)[0] ?? null,
    [tampil],
  );

  const buka = (id: string) => router.push(`/latihan/${id}` as never);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Latihan</Text>
          <Text style={styles.subtitle}>Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {daftarMapel.map((m) => {
            const aktif = m === mapel;
            return (
              <Pressable
                key={m}
                onPress={() => setMapel(m)}
                style={[styles.chip, aktif && styles.chipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: aktif }}
              >
                <Text style={[styles.chipText, aktif && styles.chipTextActive]}>{m}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.textSecondary} />
          <TextInput
            value={cari}
            onChangeText={setCari}
            placeholder="Cari judul atau mapel..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
          />
          {cari.length > 0 ? (
            <Pressable
              onPress={() => setCari('')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
            >
              <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        {terakhir ? (
          <Pressable onPress={() => router.push(`/latihan/${terakhir.id}/main` as never)}>
            {({ pressed }) => (
              <Petak
                color={Palette.tileA}
                radius={22}
                depth={6}
                style={[styles.resume, pressed && styles.pressedDown]}
              >
                <Text style={styles.resumeEyebrow}>Lanjutkan latihan terakhir</Text>
                <Text style={styles.resumeTitle}>
                  {terakhir.title} · {terakhir.chapterLabel}
                </Text>
                <View style={styles.resumeProgress}>
                  <View style={styles.resumeTrack}>
                    <View
                      style={[
                        styles.resumeFill,
                        {
                          width: `${Math.min(
                            100,
                            Math.round((terakhir.completedQuestions / Math.max(1, terakhir.totalQuestions)) * 100),
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.resumeCount}>
                    {terakhir.completedQuestions}/{terakhir.totalQuestions}
                  </Text>
                </View>
                <View style={styles.resumeBtn}>
                  <Text style={styles.resumeBtnText}>Lanjutkan</Text>
                </View>
              </Petak>
            )}
          </Pressable>
        ) : null}

        <Text style={styles.sectionTitle}>Semua latihan</Text>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={Colors.primary} />
          </View>
        ) : error ? (
          <View style={styles.loadingBox}>
            <Text style={styles.empty}>{error}</Text>
            <Pressable onPress={loadModules} hitSlop={8}>
              <Text style={styles.retryLink}>Coba lagi</Text>
            </Pressable>
          </View>
        ) : tampil.length === 0 ? (
          <Text style={styles.empty}>
            {cari.trim()
              ? `Tidak ada latihan yang cocok dengan "${cari.trim()}".`
              : `Belum ada latihan untuk ${mapel}.`}
          </Text>
        ) : (
          <View style={styles.list}>
            {tampil.map((item) => (
              <ModulRow
                key={item.id}
                item={item}
                level={rentangLevel(item.id)}
                kesulitan={kesulitanModul(item.id)}
                nilaiTerbaik={item.bestScore ?? progress[item.id]?.bestScore}
                onPress={() => buka(item.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  header: {
    gap: 6,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  chips: {
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  chipActive: {
    backgroundColor: Colors.textPrimary,
    borderColor: Colors.textPrimary,
  },
  chipText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: INK,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  pressedDown: {
    transform: [{ translateY: 2 }],
  },
  resume: {
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  resumeEyebrow: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(18, 15, 43, 0.65)',
  },
  resumeTitle: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 27,
    letterSpacing: -0.6,
    color: INK,
  },
  resumeProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  resumeTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(18, 15, 43, 0.2)',
    overflow: 'hidden',
  },
  resumeFill: {
    height: '100%',
    backgroundColor: INK,
  },
  resumeCount: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 13,
    color: INK,
  },
  resumeBtn: {
    marginTop: Spacing.sm,
    backgroundColor: INK,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resumeBtnText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Palette.text,
  },
  sectionTitle: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  list: {
    marginTop: -Spacing.sm,
  },
  loadingBox: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  empty: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  retryLink: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
});
