import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import { QuestionView } from '../../src/features/speed/components/QuestionView';
import { useServerCountdown } from '../../src/hooks/useServerCountdown';
import { AnswerKey } from '../../src/types/speed';

export default function ArenaPlayScreen() {
  const router = useRouter();
  const { question, nickname, score, submitAnswer, leaveRoom } = useArena();
  const [selectedKey, setSelectedKey] = useState<AnswerKey | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const startTimeRef = useRef(Date.now());

  // Reset state tiap kali soal baru muncul
  useEffect(() => {
    setSelectedKey(null);
    setHasSubmitted(false);
    startTimeRef.current = Date.now();
  }, [question?.id]);

  // Tangani tombol back
  useEffect(() => {
    const onBackPress = () => {
      Alert.alert(
        'Keluar dari Pertandingan?',
        'Jika kamu keluar sekarang, skormu pada soal ini tidak akan dihitung.',
        [
          { text: 'Lanjut Main', style: 'cancel' },
          {
            text: 'Keluar',
            style: 'destructive',
            onPress: () => {
              leaveRoom();
              router.replace('/(tabs)');
            },
          },
        ]
      );
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [leaveRoom, router]);

  const handleSubmit = useCallback(
    (key: AnswerKey | null) => {
      if (hasSubmitted) return;
      const elapsedMs = Date.now() - startTimeRef.current;
      setHasSubmitted(true);
      setSelectedKey(key);
      submitAnswer(key, elapsedMs);
    },
    [hasSubmitted, submitAnswer]
  );

  const { secondsLeft, progress, isExpired } = useServerCountdown({
    startedAt: question?.startedAt || Date.now(),
    durationSeconds: question?.durationSeconds || 15,
    serverNow: question?.serverNow || Date.now(),
    active: !hasSubmitted,
    onExpire: () => {
      if (!hasSubmitted) {
        handleSubmit(null);
      }
    },
  });

  if (!question) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Menyiapkan soal berikutnya...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        {/* Header Bar */}
        <View style={styles.header}>
          <Text style={styles.questionCounter}>
            Soal {question.index} / {question.total}
          </Text>
          <Text style={styles.scoreText}>
            {nickname} · <Text style={styles.scoreHighlight}>{score} poin</Text>
          </Text>
        </View>

        {/* View Soal & Pilihan Jawaban */}
        <QuestionView
          question={{
            question: question.question,
            index: question.index,
            total: question.total,
            options: question.options,
          }}
          mode="live"
          theme="arena"
          selectedKey={selectedKey}
          disabled={hasSubmitted || isExpired}
          secondsLeft={secondsLeft}
          progress={progress}
          onSelect={(key) => handleSubmit(key)}
        />

        {/* Status Pengiriman Jawaban */}
        {hasSubmitted && (
          <View style={styles.submittedBanner}>
            <Text style={styles.submittedBannerTitle}>
              {selectedKey ? 'Jawaban Terkirim! 🚀' : 'Waktu Habis! ⏰'}
            </Text>
            <Text style={styles.submittedBannerSub}>
              Menunggu teman lain & pembahasan di smartboard...
            </Text>
          </View>
        )}

        {/* Footer Note */}
        {!hasSubmitted && (
          <Text style={styles.footerNote}>
            Ketuk satu jawaban. Semakin cepat dan tepat, semakin besar poinmu!
          </Text>
        )}
      </View>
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
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionCounter: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  scoreText: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  scoreHighlight: {
    color: Colors.arenaTextPrimary,
    fontWeight: '800',
  },
  submittedBanner: {
    backgroundColor: Colors.arenaSurfaceElevated,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  submittedBannerTitle: {
    color: '#FDBA74',
    fontSize: 14,
    fontWeight: '800',
  },
  submittedBannerSub: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
  },
  footerNote: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
