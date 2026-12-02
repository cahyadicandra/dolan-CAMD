import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Field } from '../../src/components/ui/Field';
import { Tombol } from '../../src/components/ui/Tombol';
import { Colors, Fonts, Spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { AuthShell } from '../../src/features/auth/AuthShell';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function MasukScreen() {
  const router = useRouter();
  const { masuk } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const valid = EMAIL.test(email.trim()) && password.length > 0;

  const kirim = async () => {
    if (!valid || loading) return;
    setLoading(true);
    setGalat(null);
    try {
      await masuk({ email: email.trim(), password });
      router.replace('/(tabs)');
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal masuk. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Masuk"
      subtitle="Lanjut main dan latihan bareng kelasmu."
      footer={
        <Text style={styles.footerText}>
          Belum punya akun?{' '}
          <Link href="/(auth)/daftar" replace style={styles.link}>
            Daftar
          </Link>
        </Text>
      }
    >
      {galat ? (
        <View style={styles.alert}>
          <Text style={styles.alertText}>{galat}</Text>
        </View>
      ) : null}

      <Field
        label="Email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          setGalat(null);
        }}
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <Field
        label="Kata sandi"
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          setGalat(null);
        }}
        placeholder="Kata sandimu"
        secret
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={kirim}
      />

      <Tombol label="Masuk" onPress={kirim} disabled={!valid} loading={loading} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  alert: {
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.danger,
  },
  alertText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  footerText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  link: {
    fontFamily: Fonts.bodyBold,
    color: Colors.primary,
  },
});
