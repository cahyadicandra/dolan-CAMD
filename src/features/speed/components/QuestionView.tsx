import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AnswerOptionCard } from '../../../components/ui/AnswerOptionCard';
import { Colors, Radius, Spacing, Fonts } from '../../../constants/theme';
import { AnswerKey, AnswerOption } from '../../../types/speed';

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
  /** untuk soal pilihan_ganda_kompleks (boleh lebih dari satu) */
  selectedKeys?: AnswerKey[];
  multi?: boolean;
  /** keterangan tipe soal, mis. 'Pilih semua jawaban yang benar' */
  typeHint?: string;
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
  selectedKeys,
  multi = false,
  typeHint,
  revealKey,
  disabled = false,
  secondsLeft,
  progress,
  votes,
  onSelect,
}: QuestionViewProps) {
  const isLight = theme === 'light';

  const options = question.options || [];
  // 2 opsi per baris: benar/salah = 1 baris, A–D = 2 baris
  const rows: AnswerOption[][] = [];
  for (let i = 0; i < options.length; i += 2) rows.push(options.slice(i, i + 2));
  const hasSelection = multi ? (selectedKeys?.length ?? 0) > 0 : selectedKey != null;

  const renderOption = (opt?: AnswerOption) => {
    if (!opt) return <View style={styles.optionPlaceholder} />;

    const isSelected = multi ? !!selectedKeys?.includes(opt.key) : selectedKey === opt.key;
    const isReveal = revealKey === opt.key;
    const isDimmed =
      (!multi && hasSelection && !isSelected) || (revealKey != null && !isReveal);
    const voteCount = votes ? votes[opt.key] ?? 0 : null;

    return (
      <View
        key={opt.key}
        style={[
          styles.optionWrapper,
          isDimmed && styles.optionDimmed,
        ]}
      >
        <AnswerOptionCard
          option={opt}
          disabled={disabled || (!multi && selectedKey != null)}
          selected={isSelected}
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
            { backgroundColor: isLight ? '#E4E1F5' : Colors.arenaSurfaceElevated },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(4, Math.min(100, progress * 100))}%`,
                backgroundColor: secondsLeft != null && secondsLeft <= 5 ? '#EF6B7B' : Colors.orange,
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
            { color: isLight ? '#120F2B' : Colors.arenaTextPrimary },
          ]}
        >
          {question.question}
        </Text>
        {typeHint ? (
          <View style={styles.typeChip}>
            <Text style={styles.typeChipText}>{typeHint}</Text>
          </View>
        ) : null}
        {secondsLeft !== undefined && (
          <Text
            style={[
              styles.timerHint,
              {
                color:
                  secondsLeft <= 5
                    ? '#EF6B7B'
                    : isLight
                    ? '#7D79A0'
                    : Colors.arenaTextSecondary,
              },
            ]}
          >
            {secondsLeft} detik{mode === 'live' ? ' · soal juga tampil di smartboard' : ''}
          </Text>
        )}
      </View>

      {/* Grid 2x2 Pilihan Jawaban */}
      <View style={styles.optionsGrid}>
        {rows.map((row, i) => (
          <View key={i} style={[styles.optionRow, rows.length === 1 && styles.optionRowSingle]}>
            {renderOption(row[0])}
            {renderOption(row[1])}
          </View>
        ))}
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
    height: 4,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  questionCard: {
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  questionCardDark: {
    backgroundColor: 'transparent',
  },
  questionCardLight: {
    backgroundColor: 'transparent',
  },
  questionText: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -0.5,
  },
  timerHint: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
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
  },
  optionPlaceholder: {
    flex: 1,
  },
  optionRowSingle: {
    flex: 0,
    minHeight: 200,
  },
  typeChip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  typeChipText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.primary,
  },
  optionSelected: {
    transform: [{ scale: 1.02 }],
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  optionDimmed: {
    opacity: 0.3,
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
    fontFamily: Fonts.bodyBold,
    color: '#FFFFFF',
    fontSize: 11,
  },
});
