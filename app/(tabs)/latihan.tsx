import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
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
import { Colors, Radius, Spacing, Fonts } from '../../src/constants/theme';
import { PracticeCard } from '../../src/features/home';
import { applyStoredProgress } from '../../src/features/practice/practiceStorage';
import { getPracticeModules } from '../../src/services/homeService';
import type { PracticeModule, PracticeStatusFilter } from '../../src/types/home';

const SUBJECTS = ['Semua', 'Matematika', 'Biologi', 'Fisika', 'Kimia'];

const STATUS_FILTERS: { key: PracticeStatusFilter; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'lanjutkan', label: 'Lanjutkan' },
  { key: 'baru', label: 'Baru' },
  { key: 'selesai', label: 'Selesai' },
];

export default function LatihanScreen() {
  const router = useRouter();
  const [modules, setModules] = useState<PracticeModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('Semua');
  const [selectedStatus, setSelectedStatus] =
    useState<PracticeStatusFilter>('semua');
  const [searchQuery, setSearchQuery] = useState('');

  const loadModules = useCallback(async () => {
    try {
      const raw = await getPracticeModules();
      const merged = await applyStoredProgress(raw);
      setModules(merged);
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

  const filteredModules = useMemo(() => {
    const statusPriority = { lanjutkan: 0, baru: 1, selesai: 2 } as const;
    const query = searchQuery.trim().toLowerCase();

    return modules
      .filter((m) => {
        if (selectedSubject !== 'Semua' && m.subject !== selectedSubject) {
          return false;
        }
        if (selectedStatus !== 'semua' && m.status !== selectedStatus) {
          return false;
        }
        if (query) {
          const matches =
            m.title.toLowerCase().includes(query) ||
            m.subject.toLowerCase().includes(query) ||
            m.chapterLabel.toLowerCase().includes(query);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => statusPriority[a.status] - statusPriority[b.status]);
  }, [modules, searchQuery, selectedStatus, selectedSubject]);

  const resetFilters = () => {
    setSelectedSubject('Semua');
    setSelectedStatus('semua');
    setSearchQuery('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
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
        <Text style={styles.title}>Latihan mandiri</Text>
        <Text style={styles.subtitle}>
          Kerjakan soal per bab, kapan saja, tanpa menunggu kelas.
        </Text>

        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari judul bab atau mata pelajaran..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons
                name="close-circle"
                size={18}
                color={Colors.textMuted}
              />
            </Pressable>
          ) : null}
        </View>

        {/* Subject Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {SUBJECTS.map((subject) => {
            const active = subject === selectedSubject;
            return (
              <Pressable
                key={subject}
                onPress={() => setSelectedSubject(subject)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {subject}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Status Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {STATUS_FILTERS.map((status) => {
            const active = status.key === selectedStatus;
            return (
              <Pressable
                key={status.key}
                onPress={() => setSelectedStatus(status.key)}
                style={[
                  styles.statusChip,
                  active && styles.statusChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    active && styles.statusChipTextActive,
                  ]}
                >
                  {status.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color={Colors.primary} />
          </View>
        ) : filteredModules.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons
              name="document-text-outline"
              size={40}
              color={Colors.textMuted}
            />
            <Text style={styles.emptyTitle}>
              Tidak ada latihan untuk filter ini
            </Text>
            <Pressable onPress={resetFilters} style={styles.resetButton}>
              <Text style={styles.resetText}>Reset filter</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {filteredModules.map((item) => (
              <PracticeCard
                key={item.id}
                item={item}
                onPress={() => router.push(`/latihan/${item.id}` as never)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  subtitle: {
    marginTop: 6,
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  searchInput: {
    fontFamily: Fonts.body,
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
    padding: 0,
  },
  filterRow: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.surface,
  },
  statusChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceMuted,
  },
  statusChipActive: {
    backgroundColor: Colors.primaryLight,
  },
  statusChipText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  statusChipTextActive: {
    color: Colors.primary,
    fontFamily: Fonts.bodyBold,
  },
  loadingBox: {
    paddingVertical: Spacing.xxxl,
    alignItems: 'center',
  },
  emptyBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xxxl,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  resetButton: {
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryLight,
  },
  resetText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  list: {
    gap: Spacing.md,
  },
});
