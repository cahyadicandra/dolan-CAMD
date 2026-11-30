import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PracticeCard } from '../../src/components/ui/PracticeCard';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { MOCK_PRACTICE_MODULES } from '../../src/data/mockData';

const SUBJECTS = ['Semua', 'Matematika', 'Biologi', 'Fisika', 'Kimia'];

export default function LatihanScreen() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState('Semua');

  const filteredModules =
    selectedSubject === 'Semua'
      ? MOCK_PRACTICE_MODULES
      : MOCK_PRACTICE_MODULES.filter((m) => m.subject === selectedSubject);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Latihan Mandiri</Text>
        <Text style={styles.subtitle}>
          Asah logika dengan soal interaktif sesuai bab pelajaranmu.
        </Text>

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

        <View style={styles.list}>
          {filteredModules.map((item) => (
            <PracticeCard
              key={item.id}
              item={item}
              onPress={() => router.push('/arena/play')}
            />
          ))}
        </View>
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
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: -Spacing.sm,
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
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  list: {
    gap: Spacing.md,
  },
});
