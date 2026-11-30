import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import { ResultCard } from '../../src/features/speed/components/ResultCard';

export default function ArenaResultScreen() {
  const router = useRouter();
  const { lastResult, question, leaveRoom } = useArena();

  if (!lastResult) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Memuat hasil penilaian...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { currentRank, previousRank, totalPoints } = lastResult;
  const rankDiff = previousRank - currentRank; // Positif jika naik rank

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Top Label Soal */}
        <Text style={styles.topLabel}>
          Hasil Soal {question ? `${question.index} / ${question.total}` : ''}
        </Text>

        {/* Kartu Hasil Komprehensif */}
        <ResultCard result={lastResult} theme="arena" />

        {/* Baris Status Peringkat & Total Poin */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Peringkat</Text>
            <View style={styles.rankValRow}>
              <Text style={styles.statValue}>#{currentRank}</Text>
              {rankDiff > 0 && (
                <View style={styles.rankBadgeUp}>
                  <Ionicons name="caret-up" size={14} color="#10B981" />
                  <Text style={styles.rankUpText}>+{rankDiff}</Text>
                </View>
              )}
              {rankDiff < 0 && (
                <View style={styles.rankBadgeDown}>
                  <Ionicons name="caret-down" size={14} color="#EF4444" />
                  <Text style={styles.rankDownText}>{rankDiff}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total Poin</Text>
            <Text style={[styles.statValue, styles.pointsHighlight]}>
              {totalPoints}
            </Text>
          </View>
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Footer Actions */}
        <View style={styles.footer}>
          <Text style={styles.waitingText}>
            Layar smartboard akan menampilkan klasemen dan soal berikutnya sebentar lagi.
          </Text>

          <Pressable
            style={styles.exitButton}
            onPress={() => {
              leaveRoom();
              router.replace('/(tabs)');
            }}
          >
            <Text style={styles.exitButtonText}>Keluar ke Beranda</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  emptyText: {
    color: Colors.arenaTextSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  container: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.lg,
  },
  topLabel: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
  statLabel: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    marginBottom: 4,
  },
  rankValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    color: Colors.arenaTextPrimary,
    fontSize: 26,
    fontWeight: '900',
  },
  rankBadgeUp: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: Radius.pill,
  },
  rankUpText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '800',
  },
  rankBadgeDown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: Radius.pill,
  },
  rankDownText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '800',
  },
  pointsHighlight: {
    color: '#FDBA74',
  },
  spacer: {
    minHeight: 20,
  },
  footer: {
    gap: Spacing.md,
  },
  waitingText: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  exitButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  exitButtonText: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
});
