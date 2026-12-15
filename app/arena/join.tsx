import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import { arenaService } from '../../src/services/arenaService';

export default function JoinArenaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string }>();
  const { joinRoom } = useArena();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedSession, setSavedSession] = useState<{ code: string; nickname: string } | null>(null);

  // Animasi shake saat error
  const [shakeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Cek param URL atau deep link
    if (params.code) {
      handleCodeChange(params.code);
    }

    // Cek apakah ada sesi aktif sebelumnya untuk rejoin
    const saved = arenaService.loadSession();
    if (saved) {
      setSavedSession({ code: saved.code, nickname: saved.nickname });
      if (!name) setName(saved.nickname);
    }
  }, [params.code]);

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
    // Hanya ambil angka
    const digitsOnly = text.replace(/\D/g, '').slice(0, 6);
    // Format 482 913
    if (digitsOnly.length > 3) {
      setCode(`${digitsOnly.slice(0, 3)} ${digitsOnly.slice(3)}`);
    } else {
      setCode(digitsOnly);
    }
  };

  const rawDigits = code.replace(/\s+/g, '');
  const isCodeValid = rawDigits.length === 6;
  const isNameValid = name.trim().length >= 3 && name.trim().length <= 15;
  const canSubmit = isCodeValid && isNameValid && !loading;

  const handleJoin = async (targetCode = code, targetName = name) => {
    const cleanCode = targetCode.replace(/\s+/g, '');
    const cleanName = targetName.trim();

    if (cleanCode.length !== 6) {
      setErrorMessage('Kode room harus terdiri dari 6 digit.');
      triggerShake();
      return;
    }

    if (cleanName.length < 3 || cleanName.length > 15) {
      setErrorMessage('Nama panggilan harus antara 3 - 15 karakter.');
      triggerShake();
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await joinRoom(cleanCode, cleanName);
      if (res.ok) {
        if (res.room.mode === 'territory') {
          router.replace('/arena/territory/lobby' as any);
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
    if (!savedSession) return;
    handleCodeChange(savedSession.code);
    setName(savedSession.nickname);
    handleJoin(savedSession.code, savedSession.nickname);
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

        <View style={styles.content}>
          {/* Banner Rejoin jika ada sesi sebelumnya */}
          {savedSession && (
            <View style={styles.resumeBanner}>
              <View style={styles.resumeInfo}>
                <Ionicons name="refresh-circle-outline" size={20} color="#F59E0B" />
                <Text style={styles.resumeText}>
                  Ada sesi aktif di room <Text style={styles.boldText}>{savedSession.code}</Text>
                </Text>
              </View>
              <Pressable style={styles.resumeActionBtn} onPress={handleResumeSession}>
                <Text style={styles.resumeActionText}>Lanjutkan</Text>
              </Pressable>
            </View>
          )}

          {/* Arena Icon */}
          <View style={styles.logoBadge}>
            <Text style={styles.logoLetter}>A</Text>
          </View>

          <Text style={styles.title}>ASALink Arena</Text>
          <Text style={styles.subtitle}>
            Masukkan kode yang tampil di smartboard kelas.
          </Text>

          {/* Error Message Inline */}
          {errorMessage && (
            <Animated.View
              style={[
                styles.errorCard,
                { transform: [{ translateX: shakeAnim }] },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color="#EF4444" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </Animated.View>
          )}

          {/* Input Kode Room */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Kode room (6 digit)</Text>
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

          {/* Input Nama Panggilan */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Nama panggilan</Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text);
                setErrorMessage(null);
              }}
              placeholder="Contoh: Rara"
              placeholderTextColor={Colors.arenaTextSecondary}
              maxLength={15}
              style={styles.nameInput}
            />
          </View>

          {/* Tombol Scan QR */}
          <Pressable
            style={({ pressed }) => [styles.qrButton, pressed && styles.pressed]}
            onPress={() => router.push('/arena/scan' as any)}
          >
            <Ionicons
              name="qr-code-outline"
              size={18}
              color={Colors.arenaTextPrimary}
            />
            <Text style={styles.qrButtonText}>Pindai QR di smartboard</Text>
          </Pressable>
        </View>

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
            <ActivityIndicator color="#FFFFFF" />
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
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  resumeBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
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
    color: '#FCD34D',
    fontSize: 12,
  },
  boldText: {
    fontWeight: '800',
  },
  resumeActionBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: Radius.sm,
  },
  resumeActionText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '800',
  },
  logoBadge: {
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: Radius.lg,
    backgroundColor: Colors.arenaAccentPurple,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  logoLetter: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
  },
  title: {
    color: Colors.arenaTextPrimary,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: Spacing.lg,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  fieldGroup: {
    marginBottom: Spacing.lg,
  },
  fieldLabel: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  codeInput: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    color: '#FDBA74',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 4,
    textAlign: 'center',
  },
  inputErrorBorder: {
    borderColor: '#EF4444',
  },
  nameInput: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    color: Colors.arenaTextPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  qrButton: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  qrButtonText: {
    color: Colors.arenaTextPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
  submitButton: {
    backgroundColor: Colors.orange,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.4,
  },
  submitButtonPressed: {
    backgroundColor: Colors.orangePressed,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
