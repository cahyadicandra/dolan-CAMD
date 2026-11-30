import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../src/constants/theme';

const { width } = Dimensions.get('window');
const SCAN_SIZE = width * 0.7;

export default function ArenaScanScreen() {
  const router = useRouter();
  const [torch, setTorch] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const processBarcodeData = (rawText: string) => {
    // Cek format: dolan://arena/join?code=482913 atau angka 6 digit
    let extractedCode = '';
    if (rawText.startsWith('dolan://arena/join?code=')) {
      extractedCode = rawText.split('code=')[1]?.slice(0, 6);
    } else {
      const digitsOnly = rawText.replace(/\D/g, '');
      if (digitsOnly.length === 6) {
        extractedCode = digitsOnly;
      }
    }

    if (extractedCode && /^\d{6}$/.test(extractedCode)) {
      router.replace({
        pathname: '/arena/join',
        params: { code: extractedCode },
      } as any);
    } else {
      showToast('QR ini bukan kode DOLAN yang valid.');
    }
  };

  const handleSimulateScan = () => {
    processBarcodeData('dolan://arena/join?code=482913');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Header Bar */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={10}
        >
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Pindai QR Smartboard</Text>
        <Pressable
          onPress={() => setTorch((prev) => !prev)}
          style={[styles.torchButton, torch && styles.torchActive]}
        >
          <Ionicons
            name={torch ? 'flash' : 'flash-off'}
            size={20}
            color={torch ? '#F59E0B' : '#FFFFFF'}
          />
        </Pressable>
      </View>

      {/* Viewfinder Area */}
      <View style={styles.scannerContainer}>
        <View style={styles.overlayTop}>
          <Text style={styles.hintText}>
            Arahkan kamera ke QR code yang tampil di layar smartboard kelas
          </Text>
        </View>

        <View style={styles.viewfinderRow}>
          <View style={styles.overlaySide} />
          <View style={styles.viewfinderBox}>
            {/* Sudut-sudut bidik */}
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />

            <View style={styles.scanTargetPlaceholder}>
              <Ionicons name="qr-code" size={64} color="rgba(255,255,255,0.2)" />
            </View>
          </View>
          <View style={styles.overlaySide} />
        </View>

        <View style={styles.overlayBottom}>
          {toastMessage && (
            <View style={styles.toastCard}>
              <Ionicons name="information-circle" size={18} color="#EF4444" />
              <Text style={styles.toastText}>{toastMessage}</Text>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [styles.simButton, pressed && styles.pressed]}
            onPress={handleSimulateScan}
          >
            <Ionicons name="sparkles" size={16} color="#FDBA74" />
            <Text style={styles.simButtonText}>Simulasi Deteksi QR Smartboard</Text>
          </Pressable>

          <Pressable
            style={styles.manualButton}
            onPress={() => router.back()}
          >
            <Text style={styles.manualButtonText}>Input kode manual</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  torchButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  torchActive: {
    backgroundColor: 'rgba(245, 158, 11, 0.3)',
  },
  scannerContainer: {
    flex: 1,
  },
  overlayTop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  hintText: {
    color: '#E2E8F0',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  viewfinderRow: {
    flexDirection: 'row',
    height: SCAN_SIZE,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  viewfinderBox: {
    width: SCAN_SIZE,
    height: SCAN_SIZE,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: Colors.orange,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 8,
  },
  scanTargetPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayBottom: {
    flex: 1.5,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    paddingTop: Spacing.xl,
    gap: Spacing.md,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
  },
  toastText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '600',
  },
  simButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: Radius.pill,
  },
  simButtonText: {
    color: Colors.arenaTextPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  manualButton: {
    paddingVertical: 8,
  },
  manualButtonText: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
