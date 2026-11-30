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

export default function ArenaFinishScreen() {
  const router = useRouter();
  const { finishedSummary, leaveRoom } = useArena();

  const podium = finishedSummary?.podium || [];
  const summary = finishedSummary?.summary || {
    correctCount: 8,
    totalQuestions: 10,
    accuracyPercent: 80,
    averageTimeSeconds: 4,
    totalPoints: 960,
    rank: 2,
  };

  const champ1 = podium[0];
  const champ2 = podium[1];
  const champ3 = podium[2];

  const handleFinish = () => {
    leaveRoom();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Selesai */}
        <View style={styles.header}>
          <Text style={styles.trophyEmoji}>🏆</Text>
          <Text style={styles.title}>Permainan Selesai!</Text>
          <Text style={styles.subtitle}>
            Kerja keras yang luar biasa! Berikut hasil akhir pertandingan kelasmu:
          </Text>
        </View>

        {/* Podium 3 Besar */}
        <View style={styles.podiumContainer}>
          {/* Juara 2 */}
          <View style={styles.podiumCol}>
            {champ2 && (
              <>
                <View style={[styles.avatarCircle, { backgroundColor: champ2.avatarColor || '#3B82F6' }]}>
                  <Text style={styles.avatarInitial}>{champ2.nickname[0]}</Text>
                </View>
                <Text numberOfLines={1} style={styles.podiumName}>{champ2.nickname}</Text>
                <Text style={styles.podiumPoints}>{champ2.points} pts</Text>
              </>
            )}
            <View style={[styles.podiumBlock, styles.podiumBlock2]}>
              <Text style={styles.podiumRankText}>2</Text>
            </View>
          </View>

          {/* Juara 1 (Paling Tinggi) */}
          <View style={styles.podiumCol}>
            {champ1 && (
              <>
                <Ionicons name="sparkles" size={20} color="#F59E0B" />
                <View style={[styles.avatarCircle, styles.avatarGold, { backgroundColor: champ1.avatarColor || '#F59E0B' }]}>
                  <Text style={styles.avatarInitial}>{champ1.nickname[0]}</Text>
                </View>
                <Text numberOfLines={1} style={[styles.podiumName, styles.goldText]}>{champ1.nickname}</Text>
                <Text style={styles.podiumPoints}>{champ1.points} pts</Text>
              </>
            )}
            <View style={[styles.podiumBlock, styles.podiumBlock1]}>
              <Ionicons name="trophy" size={24} color="#FFFFFF" />
              <Text style={styles.podiumRankText}>1</Text>
            </View>
          </View>

          {/* Juara 3 */}
          <View style={styles.podiumCol}>
            {champ3 && (
              <>
                <View style={[styles.avatarCircle, { backgroundColor: champ3.avatarColor || '#10B981' }]}>
                  <Text style={styles.avatarInitial}>{champ3.nickname[0]}</Text>
                </View>
                <Text numberOfLines={1} style={styles.podiumName}>{champ3.nickname}</Text>
                <Text style={styles.podiumPoints}>{champ3.points} pts</Text>
              </>
            )}
            <View style={[styles.podiumBlock, styles.podiumBlock3]}>
              <Text style={styles.podiumRankText}>3</Text>
            </View>
          </View>
        </View>

        {/* Ringkasan Pribadi Siswa */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Ringkasan Performamu</Text>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryStatItem}>
              <Text style={styles.statLabel}>Peringkat Akhir</Text>
              <Text style={[styles.statValue, styles.highlightValue]}>#{summary.rank}</Text>
            </View>

            <View style={styles.summaryStatItem}>
              <Text style={styles.statLabel}>Total Poin</Text>
              <Text style={[styles.statValue, styles.highlightValue]}>{summary.totalPoints}</Text>
            </View>

            <View style={styles.summaryStatItem}>
              <Text style={styles.statLabel}>Jawaban Benar</Text>
              <Text style={styles.statValue}>
                {summary.correctCount} / {summary.totalQuestions}
              </Text>
            </View>

            <View style={styles.summaryStatItem}>
              <Text style={styles.statLabel}>Akurasi</Text>
              <Text style={styles.statValue}>{summary.accuracyPercent}%</Text>
            </View>
          </View>
        </View>

        {/* Tombol Selesai & Kembali ke Beranda */}
        <Pressable
          style={({ pressed }) => [styles.finishButton, pressed && styles.finishButtonPressed]}
          onPress={handleFinish}
        >
          <Text style={styles.finishButtonText}>Kembali ke Beranda</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  container: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  trophyEmoji: {
    fontSize: 44,
  },
  title: {
    color: Colors.arenaTextPrimary,
    fontSize: 26,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  podiumContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.lg,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarGold: {
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  podiumName: {
    color: Colors.arenaTextPrimary,
    fontSize: 12,
    fontWeight: '700',
    maxWidth: 80,
  },
  goldText: {
    color: '#FDBA74',
    fontWeight: '900',
  },
  podiumPoints: {
    color: Colors.arenaTextSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  podiumBlock: {
    width: '100%',
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  podiumBlock1: {
    height: 120,
    backgroundColor: '#F59E0B',
  },
  podiumBlock2: {
    height: 85,
    backgroundColor: '#64748B',
  },
  podiumBlock3: {
    height: 65,
    backgroundColor: '#94A3B8',
  },
  podiumRankText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  summaryCard: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  summaryTitle: {
    color: Colors.arenaTextPrimary,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  summaryStatItem: {
    width: '47%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: 4,
  },
  statLabel: {
    color: Colors.arenaTextSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  statValue: {
    color: Colors.arenaTextPrimary,
    fontSize: 20,
    fontWeight: '900',
  },
  highlightValue: {
    color: '#FDBA74',
  },
  finishButton: {
    backgroundColor: Colors.orange,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  finishButtonPressed: {
    backgroundColor: Colors.orangePressed,
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
