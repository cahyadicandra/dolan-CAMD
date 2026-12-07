import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Petak } from '../../../components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../constants/theme';
import type { AnswerKey, QuizQuestion } from '../../../types';
import { isJawabanBenar, kunciSebagaiArray } from '../../../utils/soal';

interface QuestionViewProps {
  question: QuizQuestion;
  currentIndex: number;
  totalQuestions: number;
  mode?: 'offline' | 'arena';
  selectedKey: AnswerKey | null;
  onSelectAnswer: (key: AnswerKey) => void;
  onNextPress: () => void;
  isLastQuestion: boolean;
}

const WARNA: Record<AnswerKey, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

/** Soal latihan mandiri: opsi petak memanjang, umpan balik + pembahasan langsung setelah menjawab. */
export function QuestionView({
  question,
  currentIndex,
  totalQuestions,
  selectedKey,
  onSelectAnswer,
  onNextPress,
  isLastQuestion,
}: QuestionViewProps) {
  const answered = selectedKey !== null;
  const benar = isJawabanBenar(question.correctKey, selectedKey);
  const kunci = kunciSebagaiArray(question.correctKey);

  return (
    <View style={styles.container}>
      {/* Langkah: satu garis per soal */}
      <View style={styles.steps}>
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <View
            key={i}
            style={[styles.step, i < currentIndex && styles.stepDone, i === currentIndex && styles.stepNow]}
          />
        ))}
      </View>
      <Text style={styles.counter}>
        Soal {currentIndex + 1} dari {totalQuestions}
      </Text>

      <Text style={styles.questionText}>{question.question}</Text>

      <View style={styles.options}>
        {question.options.map((opt) => {
          const dipilih = selectedKey === opt.key;
          const kunciIni = kunci.includes(opt.key);
          const redup = answered && !kunciIni && !dipilih;
          return (
            <Pressable
              key={opt.key}
              disabled={answered}
              onPress={() => onSelectAnswer(opt.key)}
              style={({ pressed }) => [redup && styles.dim, pressed && !answered && styles.pressed]}
            >
              <Petak color={WARNA[opt.key]} radius={16} depth={5} style={styles.option}>
                {answered && kunciIni ? <View pointerEvents="none" style={styles.ringCorrect} /> : null}
                <View style={[styles.keyBox, dipilih && styles.keyBoxPicked]}>
                  <Text style={[styles.key, dipilih && styles.keyPicked]}>{opt.key}</Text>
                </View>
                <Text style={styles.optionLabel}>{opt.label}</Text>
                {answered && kunciIni ? <Ionicons name="checkmark" size={22} color={Palette.ink} /> : null}
                {answered && dipilih && !kunciIni ? <Ionicons name="close" size={22} color={Palette.ink} /> : null}
              </Petak>
            </Pressable>
          );
        })}
      </View>

      {answered ? (
        <View style={styles.feedback}>
          <Text style={[styles.verdict, { color: benar ? Colors.success : Colors.danger }]}>
            {benar ? 'Benar.' : 'Belum tepat.'}
          </Text>
          <View style={styles.explain}>
            <Text style={styles.explainLabel}>Pembahasan</Text>
            <Text style={styles.explainText}>{question.explanation}</Text>
          </View>
          <Pressable onPress={onNextPress} style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}>
            <Text style={styles.nextButtonText}>{isLastQuestion ? 'Lihat hasil' : 'Soal berikutnya'}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  container: {
    gap: Spacing.lg,
  },
  steps: {
    flexDirection: 'row',
    gap: 4,
  },
  step: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  stepDone: {
    backgroundColor: Colors.success,
  },
  stepNow: {
    backgroundColor: Colors.primary,
  },
  counter: {
    marginTop: -Spacing.sm,
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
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
  dim: {
    opacity: 0.35,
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
    minHeight: 62,
  },
  ringCorrect: {
    ...StyleSheet.absoluteFill,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: Palette.text,
  },
  keyBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(18, 15, 43, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyBoxPicked: {
    backgroundColor: INK,
  },
  key: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: INK,
  },
  keyPicked: {
    color: Palette.text,
  },
  optionLabel: {
    flex: 1,
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: INK,
  },
  feedback: {
    gap: Spacing.lg,
  },
  verdict: {
    fontFamily: Fonts.display,
    fontSize: 28,
    letterSpacing: -0.6,
  },
  explain: {
    gap: Spacing.sm,
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  explainLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  explainText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  nextButtonText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
