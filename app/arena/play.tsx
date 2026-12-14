import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors, Radius, Spacing, Fonts } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import { QuestionView } from '../../src/features/speed/components/QuestionView';
import { useServerCountdown } from '../../src/hooks/useServerCountdown';
import { Answer, AnswerKey, LiveQuestion } from '../../src/types/speed';
import { bentukJawaban, keteranganTipe } from '../../src/utils/soal';

function ArenaQuestionStage({
  question,
  nickname,
  score,
  arenaError,
  submitAnswer,
}: {
  question: LiveQuestion;
  nickname: string;
  score: number;
  arenaError: string | null;
  submitAnswer: (key: Answer | null, answeredInMs: number, isian?: string) => void;
}) {
  const [selectedKey, setSelectedKey] = useState<AnswerKey | null>(null);
  const [multiKeys, setMultiKeys] = useState<AnswerKey[]>([]);
  const [isianText, setIsianText] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const startTimeRef = useRef(0);
  const isMulti = question.type === 'pilihan_ganda_kompleks';
  const isIsian = Boolean(question.isIsian);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const handleSubmit = useCallback(
    (key: Answer | null, isian?: string) => {
      if (hasSubmitted) return;
      const elapsedMs = startTimeRef.current > 0 ? Date.now() - startTimeRef.current : 0;
      setHasSubmitted(true);
      if (!Array.isArray(key)) setSelectedKey(key);
      submitAnswer(key, elapsedMs, isian);
    },
    [hasSubmitted, submitAnswer],
  );

  const { secondsLeft, progress, isExpired } = useServerCountdown({
    startedAt: question.startedAt,
    durationSeconds: question.durationSeconds,
    serverNow: question.serverNow,
    active: !hasSubmitted,
    onExpire: () => {
      if (!hasSubmitted) {
        // soal PGK yang sudah dipilih tapi belum dikirim tetap dikirim saat waktu habis
        handleSubmit(isMulti && multiKeys.length ? bentukJawaban('pilihan_ganda_kompleks', multiKeys) : null);
      }
    },
  });

  return (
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

      {arenaError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{arenaError}</Text>
        </View>
      ) : null}

      {/* View Soal & Pilihan Jawaban */}
      {isIsian ? (
        <View style={styles.isianCard}>
          <Text style={styles.isianQuestion}>{question.question}</Text>
          <TextInput
            value={isianText}
            onChangeText={setIsianText}
            editable={!hasSubmitted && !isExpired}
            placeholder="Ketik jawaban singkatmu..."
            placeholderTextColor={Colors.arenaTextSecondary}
            style={styles.isianInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {!hasSubmitted && (
            <Pressable
              disabled={isianText.trim().length === 0 || isExpired}
              onPress={() => handleSubmit(null, isianText.trim())}
              style={({ pressed }) => [
                styles.sendButton,
                (isianText.trim().length === 0 || isExpired) && styles.sendButtonDisabled,
                pressed && styles.sendButtonPressed,
              ]}
            >
              <Text style={styles.sendButtonText}>Kirim jawaban</Text>
            </Pressable>
          )}
        </View>
      ) : (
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
          multi={isMulti}
          selectedKeys={multiKeys}
          typeHint={question.type ? keteranganTipe(question.type) : undefined}
          disabled={hasSubmitted || isExpired}
          secondsLeft={secondsLeft}
          progress={progress}
          onSelect={(key) => {
            if (!isMulti) return handleSubmit(key);
            setMultiKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
          }}
        />
      )}

      {isMulti && !hasSubmitted && (
        <Pressable
          disabled={multiKeys.length === 0}
          onPress={() => handleSubmit(bentukJawaban('pilihan_ganda_kompleks', multiKeys))}
          style={({ pressed }) => [
            styles.sendButton,
            multiKeys.length === 0 && styles.sendButtonDisabled,
            pressed && styles.sendButtonPressed,
          ]}
        >
          <Text style={styles.sendButtonText}>
            {multiKeys.length ? `Kirim jawaban (${[...multiKeys].sort().join(', ')})` : 'Pilih minimal satu jawaban'}
          </Text>
        </Pressable>
      )}

      {/* Status Pengiriman Jawaban */}
      {hasSubmitted && (
        <View style={styles.submittedBanner}>
          <Text style={styles.submittedBannerTitle}>
            {selectedKey || (isMulti && multiKeys.length) || (isIsian && isianText.trim().length > 0)
              ? 'Jawaban terkirim'
              : 'Waktu habis'}
          </Text>
          <Text style={styles.submittedBannerSub}>
            Menunggu teman lain & pembahasan di smartboard...
          </Text>
        </View>
      )}

      {/* Footer Note */}
      {!hasSubmitted && (
        <Text style={styles.footerNote}>
          {isMulti
            ? 'Ketuk semua jawaban yang benar, lalu tekan Kirim. Harus tepat semua!'
            : 'Ketuk satu jawaban. Semakin cepat dan tepat, semakin besar poinmu!'}
        </Text>
      )}
    </View>
  );
}

export default function ArenaPlayScreen() {
  const router = useRouter();
  const { question, nickname, score, arenaError, submitAnswer, leaveRoom } = useArena();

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
        ],
      );
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [leaveRoom, router]);

  if (!question) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Menyiapkan soal berikutnya...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ArenaQuestionStage
        key={question.id}
        question={question}
        nickname={nickname}
        score={score}
        arenaError={arenaError}
        submitAnswer={submitAnswer}
      />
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
    fontFamily: Fonts.bodySemi,
    color: Colors.arenaTextSecondary,
    fontSize: 14,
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
    fontFamily: Fonts.bodyBold,
    color: Colors.arenaTextSecondary,
    fontSize: 13,
  },
  scoreText: {
    fontFamily: Fonts.bodySemi,
    color: Colors.arenaTextSecondary,
    fontSize: 13,
  },
  scoreHighlight: {
    color: Colors.arenaTextPrimary,
    fontFamily: Fonts.bodyExtra,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 107, 123, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(239, 107, 123, 0.35)',
    borderRadius: Radius.md,
    paddingVertical: 8,
    paddingHorizontal: Spacing.md,
  },
  errorBannerText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: '#F5A3AE',
    textAlign: 'center',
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
    fontFamily: Fonts.bodyExtra,
    color: '#F2AD55',
    fontSize: 14,
  },
  submittedBannerSub: {
    fontFamily: Fonts.body,
    color: Colors.arenaTextSecondary,
    fontSize: 12,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  sendButtonPressed: {
    backgroundColor: Colors.primaryDark,
  },
  sendButtonText: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.onPrimary,
    fontSize: 15,
  },
  footerNote: {
    fontFamily: Fonts.body,
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  isianCard: {
    flex: 1,
    gap: Spacing.lg,
    paddingTop: Spacing.md,
  },
  isianQuestion: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 30,
    color: Colors.arenaTextPrimary,
  },
  isianInput: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    fontFamily: Fonts.bodySemi,
    fontSize: 16,
    color: Colors.arenaTextPrimary,
  },
});
