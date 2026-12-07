import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Fonts } from '../../src/constants/theme';
import { isMockMode } from '../../src/services/arenaService';
import { bacaQrDolan, PESAN_QR } from '../../src/utils/qr';

const { width } = Dimensions.get('window');
const SCAN_SIZE = width * 0.7;

export default function ArenaScanScreen() {
  const router = useRouter();
  const [torch, setTorch] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  // Kamera memanggil onBarcodeScanned berkali-kali; kunci setelah QR valid / tunda setelah QR salah
  const lockedRef = useRef(false);
  const lastInvalidRef = useRef<{ data: string; at: number } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  };

  const processBarcodeData = (rawText: string) => {
    if (lockedRef.current) return;
    // DOLAN-JOIN:<kodeRuang> -> gabung sesi; DOLAN-KELAS:<kodeKelas> -> gabung kelas
    const hasil = bacaQrDolan(rawText);
    if (hasil.ok) {
      lockedRef.current = true;
      if (hasil.jenis === 'kelas') {
        router.replace({ pathname: '/kelas/gabung', params: { kode: hasil.kode } } as any);
      } else {
        router.replace({ pathname: '/arena/join', params: { code: hasil.kode } } as any);
      }
      return;
    }
    // QR salah yang sama jangan memunculkan pesan terus-menerus
    const last = lastInvalidRef.current;
    if (last && last.data === rawText && Date.now() - last.at < 3000) return;
    lastInvalidRef.current = { data: rawText, at: Date.now() };
    showToast(PESAN_QR[hasil.alasan]);
  };

  const handleSimulateScan = () => {
    processBarcodeData('DOLAN-JOIN:482913');
  };

  const handleSimulateKelas = () => {
    processBarcodeData('DOLAN-KELAS:NSA2PA');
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
        <Text style={styles.headerTitle}>Pindai QR</Text>
        <Pressable
          onPress={() => setTorch((prev) => !prev)}
          style={[styles.torchButton, torch && styles.torchActive]}
        >
          <Ionicons
            name={torch ? 'flash' : 'flash-off'}
            size={20}
            color={torch ? '#F59E3B' : '#FFFFFF'}
          />
        </Pressable>
      </View>

      {/* Viewfinder Area */}
      <View style={styles.scannerContainer}>
        {permission?.granted && (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={(r) => processBarcodeData(r.data)}
          />
        )}
        <View style={styles.overlayTop}>
          <Text style={styles.hintText}>
            Arahkan kamera ke QR kelas dari guru atau QR lobi di smartboard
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

            {permission !== null && !permission.granted && (
              <View style={styles.scanTargetPlaceholder}>
                <Ionicons name="camera-outline" size={48} color="rgba(255,255,255,0.35)" />
                <Text style={styles.permissionText}>
                  {permission && !permission.canAskAgain
                    ? 'Izin kamera ditolak. Aktifkan lewat pengaturan HP.'
                    : 'DOLAN butuh kamera untuk memindai QR.'}
                </Text>
                {permission?.canAskAgain !== false && (
                  <Pressable style={styles.permissionButton} onPress={requestPermission}>
                    <Text style={styles.permissionButtonText}>Izinkan kamera</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
          <View style={styles.overlaySide} />
        </View>

        <View style={styles.overlayBottom}>
          {toastMessage && (
            <View style={styles.toastCard}>
              <Ionicons name="information-circle" size={18} color="#EF6B7B" />
              <Text style={styles.toastText}>{toastMessage}</Text>
            </View>
          )}

          {isMockMode && (
            <View style={styles.simRow}>
              <Pressable
                style={({ pressed }) => [styles.simButton, pressed && styles.pressed]}
                onPress={handleSimulateKelas}
              >
                <Text style={styles.simButtonText}>Simulasi QR kelas</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.simButton, pressed && styles.pressed]}
                onPress={handleSimulateScan}
              >
                <Text style={styles.simButtonText}>Simulasi QR lobi</Text>
              </Pressable>
            </View>
          )}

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
    backgroundColor: Colors.arenaBg,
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
    fontFamily: Fonts.bodyBold,
    color: '#FFFFFF',
    fontSize: 16,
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
    backgroundColor: 'rgba(245, 158, 59, 0.3)',
  },
  scannerContainer: {
    flex: 1,
  },
  overlayTop: {
    flex: 1,
    backgroundColor: 'rgba(18, 15, 43, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  hintText: {
    fontFamily: Fonts.body,
    color: '#E4E1F5',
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
    backgroundColor: 'rgba(18, 15, 43, 0.72)',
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
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  permissionText: {
    fontFamily: Fonts.body,
    color: '#E4E1F5',
    fontSize: 13,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: Radius.pill,
  },
  permissionButtonText: {
    fontFamily: Fonts.bodyExtra,
    color: Colors.onPrimary,
    fontSize: 13,
  },
  overlayBottom: {
    flex: 1.5,
    backgroundColor: 'rgba(18, 15, 43, 0.72)',
    alignItems: 'center',
    paddingTop: Spacing.xl,
    gap: Spacing.md,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 107, 123, 0.2)',
    borderWidth: 1,
    borderColor: '#EF6B7B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
  },
  toastText: {
    fontFamily: Fonts.bodySemi,
    color: '#F5A3AE',
    fontSize: 12,
  },
  simRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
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
    fontFamily: Fonts.bodyBold,
    color: Colors.arenaTextPrimary,
    fontSize: 13,
  },
  manualButton: {
    paddingVertical: 8,
  },
  manualButtonText: {
    fontFamily: Fonts.bodySemi,
    color: Colors.arenaTextSecondary,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.8,
  },
});
