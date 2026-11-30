import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';

export default function JoinArenaScreen() {
  const router = useRouter();
  const { roomCode: defaultCode, nickname: defaultName, joinArena } = useArena();

  const [code, setCode] = useState(defaultCode);
  const [name, setName] = useState(defaultName);

  const handleJoin = () => {
    if (!code.trim()) {
      Alert.alert('Kode room kosong', 'Masukkan kode room yang tampil di smartboard.');
      return;
    }
    joinArena(code, name);
    router.push('/arena/play');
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
          {/* Arena Icon */}
          <View style={styles.logoBadge}>
            <Text style={styles.logoLetter}>A</Text>
          </View>

          <Text style={styles.title}>ASALink Arena</Text>
          <Text style={styles.subtitle}>
            Masukkan kode yang tampil di smartboard kelas.
          </Text>

          {/* Kode Room */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Kode room</Text>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="482 913"
              placeholderTextColor={Colors.arenaTextSecondary}
              keyboardType="number-pad"
              maxLength={8}
              style={styles.codeInput}
            />
          </View>

          {/* Nama Panggilan */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Nama panggilan</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Contoh: Rara"
              placeholderTextColor={Colors.arenaTextSecondary}
              style={styles.nameInput}
            />
          </View>

          {/* Scan QR */}
          <Pressable
            style={({ pressed }) => [styles.qrButton, pressed && styles.pressed]}
            onPress={() =>
              Alert.alert(
                'Pindai QR',
                'Integrasi kamera QR (expo-camera) siap dihubungkan di sini.'
              )
            }
          >
            <Ionicons
              name="qr-code-outline"
              size={18}
              color={Colors.arenaTextPrimary}
            />
            <Text style={styles.qrButtonText}>Pindai QR di smartboard</Text>
          </Pressable>
        </View>

        {/* Bottom CTA */}
        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            pressed && styles.submitButtonPressed,
          ]}
          onPress={handleJoin}
        >
          <Text style={styles.submitButtonText}>Masuk arena</Text>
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
    marginBottom: Spacing.xxxl,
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
  submitButtonPressed: {
    backgroundColor: Colors.orangePressed,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
