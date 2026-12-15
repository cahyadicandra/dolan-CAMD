import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaskotAvatar } from '../../src/components/ui/MaskotAvatar';
import { Petak } from '../../src/components/ui/Petak';
import { Eyebrow } from '../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import type { Player } from '../../src/types/speed';

const TINGGI = [116, 88, 66];
const WARNA = [Palette.tileB, Palette.tileA, Palette.tileC];

function predikatAkurasi(accuracyPercent: number): string {
  if (accuracyPercent >= 80) return 'Luar biasa!';
  if (accuracyPercent >= 50) return 'Kerja bagus!';
  return 'Terus berlatih!';
}

export default function ArenaFinishScreen() {
  const router = useRouter();
  const { finishedSummary, room, leaveRoom } = useArena();

  const podium = finishedSummary?.podium ?? [];
  const summary = finishedSummary?.summary;
  const me = finishedSummary?.me;

  // urutan tampilan: 2 · 1 · 3
  const urutan: { p: Player; rank: number }[] = [
    podium[1] && { p: podium[1], rank: 2 },
    podium[0] && { p: podium[0], rank: 1 },
    podium[2] && { p: podium[2], rank: 3 },
  ].filter(Boolean) as { p: Player; rank: number }[];

  const handleFinish = useCallback(() => {
    leaveRoom();
    router.replace('/(tabs)');
  }, [leaveRoom, router]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleFinish();
      return true;
    });
    return () => sub.remove();
  }, [handleFinish]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Eyebrow>Sesi selesai{room?.chapter ? ` · ${room.chapter}` : ''}</Eyebrow>
          <Text style={styles.title}>Juara kelas</Text>
        </View>

        <View style={styles.podiumRow}>
          {urutan.map(({ p, rank }) => {
            const saya = p.id === me?.id;
            return (
              <View key={p.id} style={styles.podiumCol}>
                {saya ? <Text style={styles.youTag}>Kamu</Text> : null}
                <MaskotAvatar maskot={p.maskot} nama={p.nickname} size={rank === 1 ? 56 : 46} />
                <Text numberOfLines={1} style={styles.podiumName}>
                  {p.nickname.split(' ')[0]}
                </Text>
                <Text style={styles.podiumPoints}>{p.points}</Text>
                <Petak
                  color={WARNA[rank - 1]}
                  radius={14}
                  depth={6}
                  style={[styles.podiumBlock, { height: TINGGI[rank - 1] }]}
                >
                  <Text style={styles.podiumRank}>{rank}</Text>
                </Petak>
              </View>
            );
          })}
        </View>

        {summary ? (
          <View style={styles.mine}>
            <View style={styles.mineHeader}>
              <Text style={styles.mineLabel}>Hasilmu</Text>
              <View style={styles.predicateBadge}>
                <Text style={styles.predicateText}>{predikatAkurasi(summary.accuracyPercent)}</Text>
              </View>
            </View>
            <View style={styles.mineRow}>
              <View style={styles.mineItem}>
                <Text style={[styles.mineValue, { color: Colors.primary }]}>
                  {summary.rank > 0 ? `#${summary.rank}` : '–'}
                </Text>
                <Text style={styles.mineCaption}>peringkat akhir</Text>
              </View>
              <View style={styles.mineItem}>
                <Text style={styles.mineValue}>{summary.totalPoints}</Text>
                <Text style={styles.mineCaption}>total poin</Text>
              </View>
            </View>
            <View style={styles.mineRow}>
              <View style={styles.mineItem}>
                <Text style={styles.mineValue}>
                  {summary.correctCount}
                  <Text style={styles.mineValueMuted}>/{summary.totalQuestions}</Text>
                </Text>
                <Text style={styles.mineCaption}>jawaban benar</Text>
              </View>
              <View style={styles.mineItem}>
                <Text style={styles.mineValue}>{summary.accuracyPercent}%</Text>
                <Text style={styles.mineCaption}>akurasi</Text>
              </View>
            </View>
            {summary.averageTimeSeconds > 0 ? (
              <View style={styles.avgTimeRow}>
                <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
                <Text style={styles.avgTimeText}>
                  Rata-rata {summary.averageTimeSeconds} dtk/soal
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.finishButton, pressed && styles.finishButtonPressed]}
          onPress={handleFinish}
        >
          <Text style={styles.finishButtonText}>Kembali ke beranda</Text>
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
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xxl,
  },
  header: {
    gap: 6,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: Colors.textPrimary,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
  },
  youTag: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.primary,
    marginBottom: 6,
  },
  podiumName: {
    marginTop: 8,
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  podiumPoints: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  podiumBlock: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingTop: 10,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  podiumRank: {
    fontFamily: Fonts.display,
    fontSize: 36,
    color: Palette.ink,
  },
  mine: {
    gap: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderStrong,
  },
  mineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  mineLabel: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  predicateBadge: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  predicateText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  mineRow: {
    flexDirection: 'row',
  },
  mineItem: {
    flex: 1,
  },
  mineValue: {
    fontFamily: Fonts.display,
    fontSize: 32,
    letterSpacing: -0.8,
    color: Colors.textPrimary,
  },
  mineValueMuted: {
    fontFamily: Fonts.displaySemi,
    fontSize: 18,
    color: Colors.textMuted,
  },
  mineCaption: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  avgTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  avgTimeText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  finishButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  finishButtonPressed: {
    transform: [{ translateY: 2 }],
  },
  finishButtonText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
