import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Shadows, Spacing } from '../../../constants/theme';
import type { AnswerKey, QuizQuestion } from '../../../types';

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

/**
 * Stub sementara untuk QuestionView (mode="offline", tema terang).
 * Akan diganti dengan QuestionView resmi dari src/features/speed milik Mardi.
 */
export function QuestionView({
  question,
  currentIndex,
  totalQuestions,
  selectedKey,
  onSelectAnswer,
  onNextPress,
  isLastQuestion,
}: QuestionViewProps) {
  const hasAnswered = selectedKey !== null;
  const isCorrect = selectedKey === question.correctKey;

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>
          Soal {currentIndex + 1} dari {totalQuestions}
        </Text>
        <Text style={styles.pointsBadge}>+{question.basePoints} poin</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${((currentIndex + 1) / totalQuestions) * 100}%` },
          ]}
        />
      </View>

      {/* Question Card */}
      <View style={styles.questionCard}>
        <Text style={styles.questionText}>{question.question}</Text>
      </View>

      {/* Options */}
      <View style={styles.optionsList}>
        {question.options.map((opt) => {
          const isSelected = selectedKey === opt.key;
          const isOptionCorrect = opt.key === question.correctKey;
          const showCorrect = hasAnswered && isOptionCorrect;
          const showWrong = hasAnswered && isSelected && !isOptionCorrect;

          return (
            <Pressable
              key={opt.key}
              disabled={hasAnswered}
              onPress={() => onSelectAnswer(opt.key)}
              style={({ pressed }) => [
                styles.optionCard,
                showCorrect && styles.optionCorrect,
                showWrong && styles.optionWrong,
                pressed && !hasAnswered && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.optionKeyBox,
                  showCorrect && styles.keyCorrect,
                  showWrong && styles.keyWrong,
                ]}
              >
                <Text
                  style={[
                    styles.optionKeyText,
                    (showCorrect || showWrong) && styles.optionKeyTextActive,
                  ]}
                >
                  {opt.key}
                </Text>
              </View>
              <Text style={styles.optionLabel}>{opt.label}</Text>
              {showCorrect ? (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={Colors.success}
                />
              ) : null}
              {showWrong ? (
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={Colors.danger}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {/* Explanation & Next Button */}
      {hasAnswered ? (
        <View style={styles.feedbackSection}>
          <View
            style={[
              styles.explanationCard,
              isCorrect ? styles.explanationCorrect : styles.explanationWrong,
            ]}
          >
            <Text style={styles.explanationTitle}>
              {isCorrect ? 'Jawaban benar!' : 'Belum tepat'}
            </Text>
            <Text style={styles.explanationBody}>{question.explanation}</Text>
          </View>

          <Pressable
            onPress={onNextPress}
            style={({ pressed }) => [
              styles.nextButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.nextButtonText}>
              {isLastQuestion ? 'Lihat hasil' : 'Soal berikutnya'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.surface} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  pointsBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
  },
  questionCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    ...Shadows.card,
  },
  questionText: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 25,
  },
  optionsList: {
    gap: Spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  optionCorrect: {
    borderColor: Colors.success,
    backgroundColor: Colors.successLight,
  },
  optionWrong: {
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerLight,
  },
  optionKeyBox: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyCorrect: {
    backgroundColor: Colors.success,
  },
  keyWrong: {
    backgroundColor: Colors.danger,
  },
  optionKeyText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  optionKeyTextActive: {
    color: Colors.surface,
  },
  optionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  pressed: {
    opacity: 0.9,
  },
  feedbackSection: {
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  explanationCard: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
  },
  explanationCorrect: {
    backgroundColor: Colors.successLight,
    borderColor: Colors.success,
  },
  explanationWrong: {
    backgroundColor: Colors.dangerLight,
    borderColor: Colors.danger,
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  explanationBody: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 19,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingVertical: 14,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  nextButtonText: {
    color: Colors.surface,
    fontSize: 15,
    fontWeight: '700',
  },
});
