import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Colors, Fonts, Radius, Spacing } from '../../constants/theme';

interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string | null;
  /** isian kata sandi dengan tombol tampil/sembunyi */
  secret?: boolean;
}

/** Isian teks bergaya DOLAN: label kapital kecil, kotak gelap, pesan galat di bawah. */
export function Field({ label, hint, error, secret, style, ...input }: FieldProps) {
  const [tampil, setTampil] = useState(false);
  const [fokus, setFokus] = useState(false);

  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, fokus && styles.boxFocus, !!error && styles.boxError]}>
        <TextInput
          placeholderTextColor={Colors.textMuted}
          secureTextEntry={secret && !tampil}
          autoCapitalize={secret ? 'none' : input.autoCapitalize}
          onFocus={(e) => {
            setFokus(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFokus(false);
            input.onBlur?.(e);
          }}
          style={[styles.input, style]}
          {...input}
        />
        {secret ? (
          <Pressable
            onPress={() => setTampil((v) => !v)}
            hitSlop={8}
            accessibilityLabel={tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          >
            <Ionicons name={tampil ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: Spacing.sm,
  },
  label: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
  },
  boxFocus: {
    borderColor: Colors.primary,
  },
  boxError: {
    borderColor: Colors.danger,
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  hint: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  error: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.danger,
  },
});
