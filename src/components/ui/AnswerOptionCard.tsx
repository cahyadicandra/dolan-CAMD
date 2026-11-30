import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Colors, Radius, Spacing } from '../../constants/theme';
import { AnswerKey, AnswerOption } from '../../types';

interface AnswerOptionCardProps {
  option: AnswerOption;
  onSelect: (key: AnswerKey) => void;
  disabled?: boolean;
}

const OPTION_STYLES: Record<AnswerKey, { bg: string; text: string }> = {
  A: { bg: Colors.optionA, text: Colors.optionAText },
  B: { bg: Colors.optionB, text: Colors.optionBText },
  C: { bg: Colors.optionC, text: Colors.optionCText },
  D: { bg: Colors.optionD, text: Colors.optionDText },
};

export function AnswerOptionCard({
  option,
  onSelect,
  disabled = false,
}: AnswerOptionCardProps) {
  const palette = OPTION_STYLES[option.key];

  return (
    <Pressable
      disabled={disabled}
      onPress={() => onSelect(option.key)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: palette.bg },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.key, { color: palette.text }]}>{option.key}</Text>
      <Text style={[styles.label, { color: palette.text }]}>{option.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 140,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  key: {
    fontSize: 22,
    fontWeight: '800',
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
});
