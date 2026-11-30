import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AnswerOptionCard } from '../../../src/components/ui/AnswerOptionCard';
import { Colors, Radius, Spacing } from '../../../src/constants/theme';
import { AnswerKey, AnswerOption } from '../../../src/types/speed';

export type QuestionViewProps = {
  question: {
    question: string;
    index: number;
    total: number;
    options: AnswerOption[];
  };
  mode?: 'live' | 'offline' | 'team';
  theme?: 'arena' | 'light';
  selectedKey?: AnswerKey | null;
  revealKey?: AnswerKey | null;
  disabled?: boolean;
  secondsLeft?: number;
  progress?: number;
  votes?: Record<AnswerKey, number>;
  onSelect: (key: AnswerKey) => void;
};

export function QuestionView({
  question,
  mode = 'live',
  theme = 'arena',
  selectedKey,
  revealKey,
  disabled = false,
  secondsLeft,
  progress,
  votes,
  onSelect,
}: QuestionViewProps) {
  const isLight = theme === 'light';

  const [optA, optB, optC, optD] = question.options || [];

  const renderOption = (opt?: AnswerOption) => {
    if (!opt) return <View style={styles.optionPlaceholder} />;

    const isSelected = selectedKey === opt.key;
    const isReveal = revealKey === opt.key;
    const isDimmed = (selectedKey != null && !isSelected) || (revealKey != null && !isReveal);
    const voteCount = votes ? votes[opt.key] ?? 0 : null;

    return (
      <View
        key={opt.key}
        style={[
          styles.optionWrapper,
          isSelected && styles.optionSelected,
          isDimmed && styles.optionDimmed,
        ]}
      >
        <AnswerOptionCard
          option={opt}
          disabled={disabled || selectedKey != null}
          onSelect={onSelect}
        />
        {voteCount !== null && voteCount > 0 && (
          <View style={styles.voteBadge}>
            <Text style={styles.voteBadgeText}>{voteCount} suara</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Progress Track */}
      {progress !== undefined && (
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: isLight ? '#E2E8F0' : Colors.arenaSurfaceElevated },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(4, Math.min(100, progress * 100))}%`,
                backgroundColor: secondsLeft != null && secondsLeft <= 5 ? '#EF4444' : Colors.orange,
              },
            ]}
          />
        </View>
      )}

      {/* Kartu Soal */}
      <View
        style={[
          styles.questionCard,
          isLight ? styles.questionCardLight : styles.questionCardDark,
        ]}
      >
        <Text
          style={[
            styles.questionText,
            { color: isLight ? '#0F172A' : Colors.arenaTextPrimary },
          ]}
        >
          {question.question}
        </Text>
        {secondsLeft !== undefined && (
          <Text
            style={[
              styles.timerHint,
              {
                color:
                  secondsLeft <= 5
                    ? '#EF4444'
                    : isLight
                    ? '#64748B'
                    : Colors.arenaTextSecondary,
              },
            ]}
          >
            {mode === 'live' ? 'Lihat juga di smartboard · ' : ''}sisa {secondsLeft} detik
          </Text>
        )}
      </View>

      {/* Grid 2x2 Pilihan Jawaban */}
      <View style={styles.optionsGrid}>
        <View style={styles.optionRow}>
          {renderOption(optA)}
          {renderOption(optB)}
        </View>
        <View style={styles.optionRow}>
          {renderOption(optC)}
          {renderOption(optD)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: Spacing.lg,
  },
  progressTrack: {
    height: 6,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  questionCard: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  questionCardDark: {
    backgroundColor: Colors.arenaSurface,
    borderColor: Colors.arenaBorder,
  },
  questionCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 28,
  },
  timerHint: {
    fontSize: 13,
    fontWeight: '600',
  },
  optionsGrid: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md,
  },
  optionRow: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.md,
  },
  optionWrapper: {
    flex: 1,
    position: 'relative',
    borderRadius: Radius.xl,
  },
  optionPlaceholder: {
    flex: 1,
  },
  optionSelected: {
    transform: [{ scale: 1.02 }],
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  optionDimmed: {
    opacity: 0.35,
  },
  voteBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  voteBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
