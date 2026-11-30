import React, { useEffect, useState } from 'react';
import {
  Alert,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';

const RANDOM_TIPS = [
  'Tips: Jawaban yang benar dan cepat akan mendapatkan poin maksimal!',
  'Tips: Perhatikan pola barisan, beda (b) bisa bernilai negatif.',
  'Tips: Jangan terburu-buru asal tekan, kurangi kesalahan!',
  'Tips: Rasio deret geometri tak hingga harus bernilai antara -1 dan 1.',
];

export default function ArenaLobbyScreen() {
  const router = useRouter();
  const { room, me, leaveRoom } = useArena();
  const [tipIndex, setTipIndex] = useState(0);

  // Siklus tips acak
  useEffect(() => {
    const timer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % RANDOM_TIPS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Tangani tombol back
  useEffect(() => {
    const onBackPress = () => {
      handleConfirmExit();
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, []);

  const handleConfirmExit = () => {
    Alert.alert(
      'Keluar dari Room?',
      'Kamu akan meninggalkan lobby permainan yang sedang bersiap.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            leaveRoom();
            router.replace('/(tabs)');
          },
        },
      ]
    );
  };

  // Mock list avatar peserta lobby
  const participants = [
    { id: me?.id || 'me', name: me?.nickname || 'Kamu', isMe: true, color: me?.avatarColor || '#F97316' },
    { id: 'p-1', name: 'Dimas P.', isMe: false, color: '#3B82F6' },
    { id: 'p-2', name: 'Nadia K.', isMe: false, color: '#EC4899' },
    { id: 'p-3', name: 'Bima S.', isMe: false, color: '#10B981' },
    { id: 'p-4', name: 'Alya P.', isMe: false, color: '#F59E0B' },
    { id: 'p-5', name: 'Reza F.', isMe: false, color: '#8B5CF6' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Header Bar */}
      <View style={styles.header}>
        <View style={styles.roomTag}>
          <Text style={styles.roomTagLabel}>KODE ROOM</Text>
          <Text style={styles.roomTagCode}>{room?.code || '482 913'}</Text>
        </View>
        <Pressable style={styles.exitButton} onPress={handleConfirmExit}>
          <Ionicons name="exit-outline" size={20} color={Colors.arenaTextSecondary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Info Room & Kelas */}
        <View style={styles.roomCard}>
          <View style={styles.badgeRow}>
            <View style={styles.modeBadge}>
              <Text style={styles.modeBadgeText}>⚡ SPEED CLASH</Text>
            </View>
            <View style={styles.countBadge}>
              <Ionicons name="people" size={14} color="#FDBA74" />
              <Text style={styles.countBadgeText}>{room?.playerCount || 15} Siswa</Text>
            </View>
          </View>
          <Text style={styles.roomTitle}>{room?.title || 'Speed Clash Matematika'}</Text>
          <Text style={styles.roomSubtitle}>
            Guru: <Text style={styles.boldText}>{room?.teacherName || 'Guru Kelas'}</Text> · {room?.chapter || 'Bab 3'}
          </Text>
        </View>

        {/* Status Menunggu */}
        <View style={styles.waitingBox}>
          <View style={styles.pulseDot} />
          <Text style={styles.waitingTitle}>Menunggu guru memulai permainan...</Text>
          <Text style={styles.waitingSub}>
            Layar smartboard kelas akan menampilkan hitungan mundur saat dimulai.
          </Text>
        </View>

        {/* Tips Box */}
        <View style={styles.tipsBox}>
          <Ionicons name="bulb-outline" size={18} color="#F59E0B" />
          <Text style={styles.tipsText}>{RANDOM_TIPS[tipIndex]}</Text>
        </View>

        {/* Grid Peserta */}
        <View style={styles.participantsSection}>
          <Text style={styles.sectionTitle}>Teman yang Sudah Masuk</Text>
          <View style={styles.avatarGrid}>
            {participants.map((player) => (
              <View
                key={player.id}
                style={[
                  styles.avatarCard,
                  player.isMe && styles.myAvatarCard,
                ]}
              >
                <View style={[styles.avatarCircle, { backgroundColor: player.color }]}>
                  <Text style={styles.avatarInitial}>{player.name[0]}</Text>
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.avatarName,
                    player.isMe && styles.myAvatarName,
                  ]}
                >
                  {player.name}
                </Text>
                {player.isMe && (
                  <View style={styles.mePill}>
                    <Text style={styles.mePillText}>Kamu</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  roomTag: {
    backgroundColor: Colors.arenaSurface,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
  },
  roomTagLabel: {
    color: Colors.arenaTextSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  roomTagCode: {
    color: '#FDBA74',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  exitButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.arenaSurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  roomCard: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  modeBadge: {
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: Radius.pill,
  },
  modeBadgeText: {
    color: Colors.orange,
    fontSize: 11,
    fontWeight: '800',
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: Radius.pill,
  },
  countBadgeText: {
    color: '#FDBA74',
    fontSize: 11,
    fontWeight: '700',
  },
  roomTitle: {
    color: Colors.arenaTextPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  roomSubtitle: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
  },
  boldText: {
    fontWeight: '700',
    color: Colors.arenaTextPrimary,
  },
  waitingBox: {
    alignItems: 'center',
    backgroundColor: Colors.arenaSurfaceElevated,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    gap: 6,
  },
  pulseDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    marginBottom: 4,
  },
  waitingTitle: {
    color: Colors.arenaTextPrimary,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  waitingSub: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  tipsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  tipsText: {
    color: '#FCD34D',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  participantsSection: {
    gap: Spacing.md,
  },
  sectionTitle: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  avatarCard: {
    width: '30%',
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.lg,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  myAvatarCard: {
    borderColor: Colors.orange,
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  avatarName: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  myAvatarName: {
    color: Colors.arenaTextPrimary,
    fontWeight: '800',
  },
  mePill: {
    backgroundColor: Colors.orange,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: Radius.pill,
  },
  mePillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
});
