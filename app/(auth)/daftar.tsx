import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Field } from '../../src/components/ui/Field';
import { Tombol } from '../../src/components/ui/Tombol';
import { USE_MOCK } from '../../src/config/env';
import { Colors, Fonts, Spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { AuthShell } from '../../src/features/auth/AuthShell';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_SANDI = 8;

export default function DaftarScreen() {
  const router = useRouter();
  const { daftar } = useAuth();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [dicoba, setDicoba] = useState(false);
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  if (!USE_MOCK) {
    return (
      <AuthShell
        title="Akun dari guru"
        subtitle="Akun siswa didaftarkan oleh guru di dashboard DOLAN. Gunakan Kode Kelas dan NIS untuk masuk."
        footer={
          <Text style={styles.footerText}>
            Sudah punya Kode Kelas & NIS?{' '}
            <Link href="/(auth)/masuk" replace style={styles.link}>
              Masuk
            </Link>
          </Text>
        }
      >
        <Tombol label="Kembali ke halaman masuk" onPress={() => router.replace('/(auth)/masuk')} />
      </AuthShell>
    );
  }

  const galatNama = nama.trim().length < 3 ? 'Nama minimal 3 huruf.' : null;
  const galatEmail = !EMAIL.test(email.trim()) ? 'Format email belum benar.' : null;
  const galatSandi = password.length < MIN_SANDI ? `Kata sandi minimal ${MIN_SANDI} karakter.` : null;
  const valid = !galatNama && !galatEmail && !galatSandi;

  const kirim = async () => {
    setDicoba(true);
    if (!valid || loading) return;
    setLoading(true);
    setGalat(null);
    try {
      await daftar({ nama: nama.trim(), email: email.trim(), password });
      // Akun baru belum punya kelas: langsung arahkan ke langkah gabung kelas
      router.replace({ pathname: '/kelas/gabung', params: { awal: '1' } } as never);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal mendaftar. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Buat akun"
      subtitle="Sekolah dan kelas tidak perlu diisi. Nanti cukup pindai QR kelas dari gurumu."
      footer={
        <Text style={styles.footerText}>
          Sudah punya akun?{' '}
          <Link href="/(auth)/masuk" replace style={styles.link}>
            Masuk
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
        label="Nama"
        value={nama}
        onChangeText={setNama}
        placeholder="Nama yang tampil di kelas"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        maxLength={40}
        error={dicoba ? galatNama : null}
      />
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
        error={dicoba ? galatEmail : null}
      />
      <Field
        label="Kata sandi"
        value={password}
        onChangeText={setPassword}
        placeholder={`Minimal ${MIN_SANDI} karakter`}
        secret
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={kirim}
        error={dicoba ? galatSandi : null}
        hint="Jangan pakai kata sandi akun lain."
      />

      <Tombol label="Daftar" onPress={kirim} loading={loading} />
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
