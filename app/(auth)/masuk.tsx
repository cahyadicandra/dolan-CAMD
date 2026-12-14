import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Field } from '../../src/components/ui/Field';
import { Tombol } from '../../src/components/ui/Tombol';
import { USE_MOCK } from '../../src/config/env';
import { Colors, Fonts, Spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { AuthShell } from '../../src/features/auth/AuthShell';

export default function MasukScreen() {
  const router = useRouter();
  const { masuk } = useAuth();
  const [kodeKelas, setKodeKelas] = useState('');
  const [nis, setNis] = useState('');
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const valid = kodeKelas.trim().length > 0 && nis.trim().length > 0;

  const kirim = async () => {
    if (!valid || loading) return;
    setLoading(true);
    setGalat(null);
    try {
      await masuk({ kodeKelas: kodeKelas.trim().toUpperCase(), nis: nis.trim() });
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
      subtitle="Masukkan kode kelas dan NIS yang diberikan gurumu."
      footer={
        USE_MOCK ? (
          <Text style={styles.footerText}>
            Belum punya akun?{' '}
            <Link href="/(auth)/daftar" replace style={styles.link}>
              Daftar
            </Link>
          </Text>
        ) : (
          <Text style={styles.footerText}>
            Belum terdaftar? Minta gurumu menambahkan NIS di dashboard DOLAN.
          </Text>
        )
      }
    >
      {galat ? (
        <View style={styles.alert}>
          <Text style={styles.alertText}>{galat}</Text>
        </View>
      ) : null}

      <Field
        label="Kode kelas"
        value={kodeKelas}
        onChangeText={(t) => {
          setKodeKelas(t.toUpperCase());
          setGalat(null);
        }}
        placeholder="KLS-7Q2"
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="next"
        hint="Contoh demo: KLS-7Q2"
      />
      <Field
        label="NIS"
        value={nis}
        onChangeText={(t) => {
          setNis(t);
          setGalat(null);
        }}
        placeholder="20261040"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="go"
        onSubmitEditing={kirim}
        hint="Contoh demo: 20261040"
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
    lineHeight: 20,
  },
  link: {
    fontFamily: Fonts.bodyBold,
    color: Colors.primary,
  },
});
