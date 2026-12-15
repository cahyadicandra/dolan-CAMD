import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../../src/components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { AnswerKey } from '../../../src/types';

const WARNA: Record<AnswerKey, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

export default function TerritoryDiscussScreen() {
  const router = useRouter();
  const { turn, teams, myTeamId, question, votes, voters, myVote, isCaptain, voteAnswer, submitFinalAnswer } =
    useTerritory();

  const myTeam = teams.find((t) => t.id === myTeamId) || teams[0];

  // Timer hitung mundur 40 detik
  const [secondsLeft, setSecondsLeft] = useState(40);

  // Opsi dengan suara terbanyak (saran tim)
  const suggestedOptionKey = useMemo(() => {
    let maxVotes = 0;
    let topKey: AnswerKey = 'A';
    (Object.keys(votes) as AnswerKey[]).forEach((key) => {
      if (votes[key] > maxVotes) {
        maxVotes = votes[key];
        topKey = key;
      }
    });
    return maxVotes > 0 ? topKey : null;
  }, [votes]);

  // Pilihan yang akan dikirim kapten (default: suara terbanyak)
  const [captainSelectedKey, setCaptainSelectedKey] = useState<AnswerKey | null>(null);
  const activeCaptainKey = captainSelectedKey ?? suggestedOptionKey;
  const activeKeyRef = useRef<AnswerKey>(activeCaptainKey || 'A');
  const submittedRef = useRef(false);

  useEffect(() => {
    activeKeyRef.current = activeCaptainKey || 'A';
  }, [activeCaptainKey]);

  const handleFinalSubmit = useCallback(
    (keyToSubmit: AnswerKey) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      submitFinalAnswer(keyToSubmit);
      router.replace('/arena/territory/reveal');
    },
    [submitFinalAnswer, router],
  );

  useEffect(() => {
    let remaining = 40;
    const timer = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        // Waktu habis: otomatis kirim suara terbanyak
        handleFinalSubmit(activeKeyRef.current);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [handleFinalSubmit]);

  const onPressSubmitCaptain = () => {
    const keyToSubmit = activeCaptainKey || myVote;
    if (!keyToSubmit) return;
    if (suggestedOptionKey && keyToSubmit !== suggestedOptionKey) {
      Alert.alert(
        'Beda dengan saran tim',
        `Pilihanmu ${keyToSubmit}, sedangkan suara terbanyak tim ${suggestedOptionKey}. Tetap kirim?`,
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Tetap kirim', onPress: () => handleFinalSubmit(keyToSubmit) },
        ],
      );
    } else {
      handleFinalSubmit(keyToSubmit);
    }
  };

  if (!question) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Memuat soal…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const urgent = secondsLeft <= 10;
  const kirimKey = activeCaptainKey || myVote;
  const petak =
    question.tileRow !== undefined ? `baris ${question.tileRow + 1}, kolom ${(question.tileCol || 0) + 1}` : 'petak';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={styles.topBody}>
            <Text style={styles.eyebrow}>
              Musim {turn.season}/{turn.totalSeasons} · {myTeam.name.replace(/^Tim /, '')}
            </Text>
            <Text style={styles.stake}>
              Rebut {petak} <Text style={styles.stakeValue}>+{question.tilePoints || 300}</Text>
            </Text>
          </View>
          <View style={styles.timer}>
            <Text style={[styles.timerValue, urgent && styles.timerUrgent]}>{secondsLeft}</Text>
            <Text style={styles.timerLabel}>detik</Text>
          </View>
        </View>

        <Text style={styles.questionText}>{question.question}</Text>

        <View style={styles.options}>
          {question.options.map((opt) => {
            const pilihanku = myVote === opt.key;
            const dikirim = isCaptain && activeCaptainKey === opt.key;
            const saran = suggestedOptionKey === opt.key;
            const jumlah = votes[opt.key] || 0;
            const siapa = voters[opt.key] || [];
            const aktif = isCaptain ? dikirim : pilihanku;

            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  voteAnswer(opt.key);
                  if (isCaptain) setCaptainSelectedKey(opt.key);
                }}
                style={({ pressed }) => pressed && styles.pressed}
              >
                <Petak color={WARNA[opt.key]} radius={16} depth={5} style={styles.option}>
                  {aktif ? <View pointerEvents="none" style={styles.ring} /> : null}
                  <View style={[styles.keyBox, aktif && styles.keyBoxActive]}>
                    <Text style={[styles.key, aktif && styles.keyActive]}>{opt.key}</Text>
                  </View>
                  <View style={styles.optionBody}>
                    <Text style={styles.optionLabel}>{opt.label}</Text>
                    {siapa.length ? (
                      <Text style={styles.voters} numberOfLines={1}>
                        {siapa.join(', ')}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.voteCol}>
                    <Text style={styles.voteCount}>{jumlah}</Text>
                    <Text style={styles.voteLabel}>{saran ? 'terbanyak' : 'suara'}</Text>
                  </View>
                </Petak>
              </Pressable>
            );
          })}
        </View>

        {!isCaptain ? (
          <Text style={styles.memberNote}>
            {myVote
              ? `Suaramu: ${myVote}. Kapten yang akan mengirim jawaban tim.`
              : 'Ketuk satu opsi untuk memberi saran ke kapten.'}
          </Text>
        ) : null}
      </ScrollView>

      {isCaptain ? (
        <View style={styles.footer}>
          <Pressable
            disabled={!kirimKey}
            onPress={onPressSubmitCaptain}
            style={({ pressed }) => [styles.submitBtn, !kirimKey && styles.submitDisabled, pressed && styles.pressed]}
          >
            <Text style={styles.submitText}>
              {kirimKey ? `Kirim jawaban tim · ${kirimKey}` : 'Pilih jawaban tim'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  topBody: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.primary,
  },
  stake: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  stakeValue: {
    fontFamily: Fonts.display,
    color: Palette.accent,
  },
  timer: {
    alignItems: 'flex-end',
  },
  timerValue: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    color: Colors.textPrimary,
  },
  timerUrgent: {
    color: Colors.danger,
  },
  timerLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: Colors.textMuted,
  },
  questionText: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.5,
    color: Colors.textPrimary,
  },
  options: {
    gap: Spacing.sm,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 68,
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: INK,
  },
  keyBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 15, 43, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBoxActive: {
    backgroundColor: INK,
  },
  key: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: INK,
  },
  keyActive: {
    color: Palette.text,
  },
  optionBody: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 17,
    color: INK,
  },
  voters: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: 'rgba(18, 15, 43, 0.65)',
  },
  voteCol: {
    alignItems: 'center',
    minWidth: 52,
  },
  voteCount: {
    fontFamily: Fonts.display,
    fontSize: 22,
    lineHeight: 24,
    color: INK,
  },
  voteLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: 'rgba(18, 15, 43, 0.65)',
  },
  memberNote: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  submitDisabled: {
    opacity: 0.4,
  },
  submitText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
