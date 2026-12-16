import React, { useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { MaskotPicker } from '../../src/components/ui/MaskotPicker';
import { Colors, Fonts, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import { MaskotAvatar } from '../../src/components/ui/MaskotAvatar';
import { useAuth } from '../../src/context/AuthContext';
import { arenaService, type SavedSession } from '../../src/services/arenaService';
import type { MaskotId } from '../../src/types/api';
import { pilihMaskotAcak } from '../../src/utils/maskot';

function formatCodeInput(text: string): string {
  const digitsOnly = text.replace(/\D/g, '').slice(0, 6);
  return digitsOnly.length > 3 ? `${digitsOnly.slice(0, 3)} ${digitsOnly.slice(3)}` : digitsOnly;
}

/**
 * Gabung sesi: `POST /sesi/join { kodeRuang, maskot }` dengan token akun siswa (usulan v0.8).
 * Nama diambil dari akun. Sesi terbuka: siapa pun yang punya kode ruang / QR lobi boleh ikut,
 * walaupun beda kelas atau sekolah (kelas hanya ditampilkan sebagai keterangan asal).
 */
export default function JoinArenaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string }>();
  const { joinRoom } = useArena();
  const { akun } = useAuth();
  const kelas = akun?.kelas ?? null;
  const nama = akun?.nama ?? '';

  const [savedSession] = useState<SavedSession | null>(() => arenaService.loadSession());
  const [code, setCode] = useState(() => (params.code ? formatCodeInput(params.code) : ''));
  const [maskot, setMaskot] = useState<MaskotId>(() => savedSession?.maskot ?? pilihMaskotAcak());
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Animasi shake saat error
  const [shakeAnim] = useState(() => new Animated.Value(0));

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleCodeChange = (text: string) => {
    setErrorMessage(null);
    setCode(formatCodeInput(text));
  };

  const rawDigits = code.replace(/\s+/g, '');
  const isCodeValid = rawDigits.length === 6;
  const canSubmit = isCodeValid && !loading;

  const handleJoin = async (targetCode = code, targetMaskot = maskot) => {
    const cleanCode = targetCode.replace(/\s+/g, '');

    if (cleanCode.length !== 6) {
      setErrorMessage('Kode ruang harus terdiri dari 6 digit.');
      triggerShake();
      return;
    }


    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await joinRoom(cleanCode, nama, { maskot: targetMaskot });
      if (res.ok) {
        if (res.room.mode === 'territory' && !res.room.isRestOnly) {
          router.replace('/arena/territory/lobby' as any);
        } else if (res.room.status === 'question') {
          router.replace('/arena/play' as any);
        } else {
          router.replace('/arena/lobby' as any);
        }
      } else {
        setErrorMessage(res.reason || 'Gagal masuk room. Coba beberapa saat lagi.');
        triggerShake();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan koneksi.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleResumeSession = () => {
    if (!savedSession || loading) return;
    handleCodeChange(savedSession.code);
    handleJoin(savedSession.code, savedSession.maskot ?? maskot);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={10}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={Colors.arenaTextPrimary}
            />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Banner Rejoin jika ada sesi sebelumnya */}
          {savedSession && (
            <View style={styles.resumeBanner}>
              <View style={styles.resumeInfo}>
                <Ionicons name="refresh-circle-outline" size={20} color={Colors.primary} />
                <Text style={styles.resumeText}>
                  Ada sesi aktif di ruang <Text style={styles.boldText}>{savedSession.code}</Text>
                </Text>
              </View>
              <Pressable
                disabled={loading}
                style={[styles.resumeActionBtn, loading && styles.submitButtonDisabled]}
                onPress={handleResumeSession}
              >
                <Text style={styles.resumeActionText}>Lanjutkan</Text>
              </Pressable>
            </View>
          )}

          <Text style={styles.eyebrow}>ASALink Arena</Text>
          <Text style={styles.title}>Ikut sesi game</Text>
          <Text style={styles.subtitle}>
            Masukkan kode ruang dari guru atau pindai QR di lobi. Sesi dari kelas lain juga bisa.
          </Text>

          {/* Error Message Inline */}
          {errorMessage && (
            <Animated.View
              style={[
                styles.errorCard,
                { transform: [{ translateX: shakeAnim }] },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color="#EF6B7B" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </Animated.View>
          )}

          {/* Input Kode Room */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Kode ruang (6 digit)</Text>
            <TextInput
              value={code}
              onChangeText={handleCodeChange}
              placeholder="482 913"
              placeholderTextColor={Colors.arenaTextSecondary}
              keyboardType="number-pad"
              maxLength={7}
              style={[
                styles.codeInput,
                errorMessage && styles.inputErrorBorder,
              ]}
            />
            
            <Text style={styles.fieldHint}>
              Lihat kode 6 digit di layar smartboard guru.
            </Text>
          </View>

          {/* Tombol Scan QR */}
          <Pressable
            style={({ pressed }) => [styles.qrButton, pressed && styles.pressed]}
            onPress={() => router.push('/arena/scan' as any)}
          >
            <Ionicons
              name="qr-code-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.qrButtonText}>Pindai QR di smartboard</Text>
          </Pressable>

          {/* Identitas dari akun. Sesi terbuka untuk siapa pun yang punya kode/QR, beda kelas pun boleh. */}
          <View style={styles.identity}>
            <MaskotAvatar maskot={maskot} nama={nama} size={40} />
            <View style={styles.identityBody}>
              <Text style={styles.identityLabel}>Bermain sebagai</Text>
              <Text style={styles.identityName}>{nama}</Text>
              <Text style={styles.identityMeta}>
                {kelas ? `${kelas.nama} · ${kelas.sekolah.nama}` : 'Tanpa kelas, tetap bisa ikut sesi ini'}
              </Text>
            </View>
          </View>

          {/* Maskot */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Pilih maskotmu</Text>
            <MaskotPicker value={maskot} onChange={setMaskot} />
          </View>
        </ScrollView>

        {/* Tombol Masuk Arena */}
        <Pressable
          disabled={!canSubmit}
          style={({ pressed }) => [
            styles.submitButton,
            !canSubmit && styles.submitButtonDisabled,
            pressed && canSubmit && styles.submitButtonPressed,
          ]}
          onPress={() => handleJoin()}
        >
          {loading ? (
            <ActivityIndicator color={Colors.onPrimary} />
          ) : (
            <Text style={styles.submitButtonText}>Gabung sekarang</Text>
          )}
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    justifyContent: 'space-between',
  },
  topBar: {
    paddingTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.arenaSurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  logoWrap: {
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  eyebrow: {
    color: Colors.primary,
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  fieldHint: {
    fontFamily: Fonts.body,
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 6,
  },
  resumeBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 59, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 59, 0.3)',
    borderRadius: Radius.lg,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: Spacing.md,
  },
  resumeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  resumeText: {
    fontFamily: Fonts.body,
    color: '#F7D774',
    fontSize: 12,
  },
  boldText: {
    fontFamily: Fonts.bodyExtra,
  },
  resumeActionBtn: {
    backgroundColor: '#F59E3B',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: Radius.sm,
  },
  resumeActionText: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.onPrimary,
    fontSize: 11,
  },
  title: {
    color: Colors.arenaTextPrimary,
    fontSize: 34,
    lineHeight: 36,
    fontFamily: Fonts.display,
    letterSpacing: -1,
  },
  subtitle: {
    fontFamily: Fonts.body,
    color: Colors.arenaTextSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: Spacing.xl,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 107, 123, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 107, 123, 0.3)',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    fontFamily: Fonts.bodySemi,
    color: '#F5A3AE',
    fontSize: 12,
    flex: 1,
  },
  fieldGroup: {
    marginBottom: Spacing.lg,
  },
  fieldLabel: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textMuted,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  codeInput: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    color: Colors.primary,
    fontFamily: Fonts.display,
    fontSize: 34,
    letterSpacing: 6,
    textAlign: 'center',
  },
  inputErrorBorder: {
    borderColor: '#EF6B7B',
  },
  nameInput: {
    fontFamily: Fonts.bodySemi,
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    color: Colors.arenaTextPrimary,
    fontSize: 15,
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: 4,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.xl,
  },
  qrButtonText: {
    fontFamily: Fonts.bodyBold,
    color: Colors.primary,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.85,
  },
  submitButton: {
    backgroundColor: Colors.orange,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  submitButtonDisabled: {
    opacity: 0.4,
  },
  submitButtonPressed: {
    backgroundColor: Colors.orangePressed,
  },
  submitButtonText: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.onPrimary,
    fontSize: 16,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    paddingVertical: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  identityBody: {
    flex: 1,
  },
  identityLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  identityName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  identityMeta: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
