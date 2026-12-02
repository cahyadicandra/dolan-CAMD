import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../src/components/ui/Petak';
import { Tombol } from '../../src/components/ui/Tombol';
import { Eyebrow } from '../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { isMockMode } from '../../src/services/arenaService';
import type { KelasSiswa } from '../../src/types/api';
import { isKodeKelasValid } from '../../src/utils/qr';

/**
 * Gabung kelas & sekolah yang disiapkan guru di CMS.
 * Kode datang dari QR `DOLAN-KELAS:<kode>` (lewat layar pindai) atau diketik manual.
 * Param: `kode` (hasil pindai, langsung dikirim), `awal=1` (setelah daftar, boleh dilewati).
 */
export default function GabungKelasScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ kode?: string; awal?: string }>();
  const { akun, status, gabungKelas, keluarKelas } = useAuth();
  const awal = params.awal === '1';

  const [kode, setKode] = useState('');
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<KelasSiswa | null>(null);
  const [ganti, setGanti] = useState(false);
  const terkirim = useRef<string | null>(null);

  const bersih = kode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const valid = isKodeKelasValid(bersih);

  const kirim = useCallback(
    async (nilai: string) => {
      if (!isKodeKelasValid(nilai)) {
        setGalat('Kode kelas terdiri dari 6 huruf/angka.');
        return;
      }
      setLoading(true);
      setGalat(null);
      try {
        const a = await gabungKelas(nilai);
        setBerhasil(a.kelas);
        setGanti(false);
      } catch (err) {
        setGalat(err instanceof Error ? err.message : 'Gagal bergabung ke kelas.');
      } finally {
        setLoading(false);
      }
    },
    [gabungKelas],
  );

  // Dari pemindai QR: isi kode lalu kirim otomatis (sekali)
  useEffect(() => {
    const k = params.kode?.toUpperCase();
    if (!k || status !== 'masuk' || terkirim.current === k) return;
    terkirim.current = k;
    setKode(k);
    kirim(k);
  }, [params.kode, status, kirim]);

  const keBeranda = () => router.replace('/(tabs)');

  const konfirmasiKeluarKelas = () => {
    if (!akun?.kelas) return;
    Alert.alert(
      'Keluar dari kelas?',
      `Kamu tidak akan menerima sesi dari ${akun.kelas.nama} lagi sampai bergabung ulang.`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Keluar kelas', style: 'destructive', onPress: () => keluarKelas() },
      ],
    );
  };

  const kelasAktif = berhasil ?? akun?.kelas ?? null;
  const tampilForm = !kelasAktif || ganti;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        {awal ? (
          <View style={styles.iconBtn} />
        ) : (
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </Pressable>
        )}
        {awal && !kelasAktif ? (
          <Pressable onPress={keBeranda} hitSlop={8}>
            <Text style={styles.skip}>Nanti saja</Text>
          </Pressable>
        ) : null}
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {kelasAktif && !ganti ? (
            <>
              <View style={styles.heading}>
                <Eyebrow>{berhasil ? 'Berhasil bergabung' : 'Kelasmu'}</Eyebrow>
                <Text style={styles.title}>{berhasil ? 'Selamat datang di kelas.' : 'Kelas aktif'}</Text>
              </View>

              <Petak color={Palette.tileC} radius={22} depth={6} style={styles.kelasTile}>
                <Text style={styles.kelasSekolah}>{kelasAktif.sekolah.nama}</Text>
                <Text style={styles.kelasNama}>{kelasAktif.nama}</Text>
                {kelasAktif.waliKelas ? (
                  <Text style={styles.kelasWali}>Wali kelas: {kelasAktif.waliKelas}</Text>
                ) : null}
              </Petak>

              <Text style={styles.body}>
                Sesi permainan dan peringkat yang dibuat guru untuk kelas ini akan muncul di beranda.
              </Text>

              <View style={styles.actions}>
                <Tombol label="Ke beranda" onPress={keBeranda} />
                {!berhasil ? (
                  <View style={styles.secondaryRow}>
                    <Pressable onPress={() => setGanti(true)} hitSlop={8}>
                      <Text style={styles.linkText}>Pindah kelas</Text>
                    </Pressable>
                    <Pressable onPress={konfirmasiKeluarKelas} hitSlop={8}>
                      <Text style={[styles.linkText, { color: Colors.danger }]}>Keluar kelas</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            </>
          ) : null}

          {tampilForm ? (
            <>
              <View style={styles.heading}>
                <Eyebrow>{awal ? 'Langkah terakhir' : 'Gabung kelas'}</Eyebrow>
                <Text style={styles.title}>Pindai QR kelas dari gurumu.</Text>
                <Text style={styles.body}>
                  Guru menampilkan QR kelas dari dashboard DOLAN. Sekolah dan kelasmu otomatis terisi.
                </Text>
              </View>

              <Pressable
                onPress={() => router.push('/arena/scan' as never)}
                style={({ pressed }) => pressed && styles.pressed}
                accessibilityRole="button"
                accessibilityLabel="Pindai QR kelas"
              >
                <Petak color={Palette.accent} radius={20} depth={6} style={styles.scanTile}>
                  <Ionicons name="scan-outline" size={34} color={Palette.onAccent} />
                  <View style={styles.flex}>
                    <Text style={styles.scanTitle}>Pindai QR kelas</Text>
                    <Text style={styles.scanSub}>Arahkan kamera ke layar guru</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={20} color={Palette.onAccent} />
                </Petak>
              </Pressable>

              <View style={styles.or}>
                <View style={styles.orLine} />
                <Text style={styles.orText}>atau ketik kode</Text>
                <View style={styles.orLine} />
              </View>

              <View style={styles.codeGroup}>
                <TextInput
                  value={bersih}
                  onChangeText={(t) => {
                    setKode(t);
                    setGalat(null);
                  }}
                  placeholder="K7Q29D"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={6}
                  returnKeyType="go"
                  onSubmitEditing={() => kirim(bersih)}
                  style={[styles.codeInput, !!galat && styles.codeInputError]}
                  accessibilityLabel="Kode kelas"
                />
                {galat ? <Text style={styles.error}>{galat}</Text> : null}
                {isMockMode ? (
                  <Text style={styles.hint}>Mode simulasi: coba kode NSA2PA atau NSAX7M.</Text>
                ) : null}
              </View>

              <Tombol label="Gabung kelas" onPress={() => kirim(bersih)} disabled={!valid} loading={loading} />
              {ganti ? <Tombol label="Batal" varian="garis" onPress={() => setGanti(false)} /> : null}
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skip: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  heading: {
    gap: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 37,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  scanTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    padding: Spacing.xl,
  },
  scanTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: INK,
  },
  scanSub: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: 'rgba(18, 15, 43, 0.7)',
  },
  or: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  orLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderStrong,
  },
  orText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textMuted,
  },
  codeGroup: {
    gap: Spacing.sm,
  },
  codeInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    fontFamily: Fonts.display,
    fontSize: 32,
    letterSpacing: 8,
    textAlign: 'center',
    color: Colors.primary,
  },
  codeInputError: {
    borderColor: Colors.danger,
  },
  error: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.danger,
  },
  hint: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  kelasTile: {
    padding: Spacing.xl,
    gap: 4,
  },
  kelasSekolah: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(18, 15, 43, 0.65)',
  },
  kelasNama: {
    fontFamily: Fonts.display,
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: INK,
  },
  kelasWali: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: 'rgba(18, 15, 43, 0.72)',
  },
  actions: {
    gap: Spacing.lg,
  },
  secondaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  linkText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
});
