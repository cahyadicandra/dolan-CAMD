import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../src/components/ui/Petak';
import { Eyebrow } from '../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import type { AnswerKey } from '../../src/types/speed';
import { kunciSebagaiArray } from '../../src/utils/soal';

const WARNA: Record<AnswerKey, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

export default function ArenaResultScreen() {
  const router = useRouter();
  const { lastResult, question, leaveRoom } = useArena();

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('Keluar dari permainan?', 'Kamu akan meninggalkan sesi yang sedang berlangsung.', [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            leaveRoom();
            router.replace('/(tabs)');
          },
        },
      ]);
      return true;
    });
    return () => sub.remove();
  }, [leaveRoom, router]);

  if (!lastResult) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Menunggu jawaban dibuka…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { isCorrect, earnedPoints, timeSpentSeconds, explanation, classStats, currentRank, previousRank, totalPoints } =
    lastResult;
  const kunci = kunciSebagaiArray(lastResult.correctKey);
  const dipilih = kunciSebagaiArray(lastResult.selectedKey);
  const naik = previousRank > 0 && currentRank > 0 ? previousRank - currentRank : 0;
  const hasClassStats = !!classStats && Object.keys(classStats).length > 0;
  const opsi = question?.options ?? [];
  const labelKunci =
    opsi.length > 0
      ? kunci
          .map((k) => {
            const o = opsi.find((x) => x.key === k);
            return o ? `${k} · ${o.label}` : k;
          })
          .join('   ')
      : (lastResult.correctKeyText ?? '-');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Eyebrow style={styles.eyebrowMuted}>
          Soal {question ? `${question.index} dari ${question.total}` : ''}
        </Eyebrow>

        {/* Vonis */}
        <Petak color={isCorrect ? Palette.tileC : Palette.danger} radius={22} depth={6} style={styles.verdict}>
          <Text style={styles.verdictTitle}>{isCorrect ? 'Benar.' : dipilih.length ? 'Belum tepat.' : 'Waktu habis.'}</Text>
          <View style={styles.verdictRow}>
            <Text style={styles.verdictPoints}>+{earnedPoints}</Text>
            <Text style={styles.verdictMeta}>
              poin{isCorrect ? `\ndijawab ${timeSpentSeconds} detik` : ''}
            </Text>
          </View>
        </Petak>

        {/* Kunci */}
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Kunci jawaban</Text>
          <Text style={styles.keyText}>{labelKunci}</Text>
        </View>

        {/* Distribusi jawaban kelas */}
        {hasClassStats && classStats ? (
          <View style={styles.block}>
            <Text style={styles.blockLabel}>Jawaban kelas</Text>
            {(['A', 'B', 'C', 'D'] as AnswerKey[])
              .filter((k) => classStats[k] != null)
              .map((k) => {
                const pct = classStats[k] ?? 0;
                const benar = kunci.includes(k);
                return (
                  <View key={k} style={styles.barRow}>
                    <Text style={[styles.barKey, benar && styles.barKeyCorrect]}>{k}</Text>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${Math.max(2, pct)}%`, backgroundColor: WARNA[k] }]} />
                    </View>
                    <Text style={[styles.barPct, benar && styles.barKeyCorrect]}>{pct}%</Text>
                  </View>
                );
              })}
          </View>
        ) : null}

        {/* Pembahasan */}
        {explanation ? (
          <View style={styles.explain}>
            <Text style={styles.blockLabel}>Pembahasan</Text>
            <Text style={styles.explainText}>{explanation}</Text>
          </View>
        ) : null}

        {/* Posisi */}
        <View style={styles.strip}>
          <View style={styles.stripItem}>
            <Text style={styles.stripValue}>
              {currentRank > 0 ? `#${currentRank}` : '–'}
              {naik > 0 ? <Text style={styles.up}>  ▲{naik}</Text> : null}
              {naik < 0 ? <Text style={styles.down}>  ▼{Math.abs(naik)}</Text> : null}
            </Text>
            <Text style={styles.stripLabel}>peringkat</Text>
          </View>
          <View style={styles.stripDivider} />
          <View style={styles.stripItem}>
            <Text style={[styles.stripValue, { color: Colors.primary }]}>{totalPoints}</Text>
            <Text style={styles.stripLabel}>total poin</Text>
          </View>
        </View>

        <Text style={styles.waitingText}>Klasemen dan soal berikutnya muncul sebentar lagi.</Text>
        <Pressable
          hitSlop={8}
          onPress={() => {
            leaveRoom();
            router.replace('/(tabs)');
          }}
        >
          <Text style={styles.exitText}>Keluar dari permainan</Text>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  container: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  eyebrowMuted: {
    color: Colors.textMuted,
  },
  verdict: {
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  verdictTitle: {
    fontFamily: Fonts.display,
    fontSize: 36,
    letterSpacing: -1,
    color: Palette.ink,
  },
  verdictRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  verdictPoints: {
    fontFamily: Fonts.display,
    fontSize: 56,
    lineHeight: 58,
    letterSpacing: -2,
    color: Palette.ink,
  },
  verdictMeta: {
    paddingBottom: 8,
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    lineHeight: 17,
    color: 'rgba(18, 15, 43, 0.7)',
  },
  block: {
    gap: Spacing.sm,
  },
  blockLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  keyText: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  barKey: {
    width: 16,
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  barKeyCorrect: {
    color: Colors.textPrimary,
  },
  barTrack: {
    flex: 1,
    height: 12,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  barPct: {
    width: 40,
    textAlign: 'right',
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  explain: {
    gap: Spacing.sm,
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  explainText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  strip: {
    flexDirection: 'row',
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  stripItem: {
    flex: 1,
  },
  stripDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderStrong,
    marginHorizontal: Spacing.lg,
  },
  stripValue: {
    fontFamily: Fonts.display,
    fontSize: 30,
    letterSpacing: -0.8,
    color: Colors.textPrimary,
  },
  stripLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  up: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.success,
  },
  down: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.danger,
  },
  waitingText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  exitText: {
    marginTop: -Spacing.md,
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textMuted,
    textDecorationLine: 'underline',
  },
});
