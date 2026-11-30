import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LiveBannerCard } from '../../src/components/ui/LiveBannerCard';
import { PracticeCard } from '../../src/components/ui/PracticeCard';
import { StatCard } from '../../src/components/ui/StatCard';
import { Colors, Radius, Shadows, Spacing } from '../../src/constants/theme';
import {
  MOCK_LIVE_SESSION,
  MOCK_PRACTICE_MODULES,
  MOCK_USER,
} from '../../src/data/mockData';

export default function BerandaScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Profile */}
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{MOCK_USER.initials}</Text>
            </View>
            <View>
              <Text style={styles.classText}>
                {MOCK_USER.className} · {MOCK_USER.schoolName}
              </Text>
              <Text style={styles.greeting}>Hai, {MOCK_USER.name}</Text>
            </View>
          </View>

          <Pressable
            style={styles.notifButton}
            onPress={() =>
              Alert.alert('Notifikasi', 'Belum ada pemberitahuan baru hari ini.')
            }
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={Colors.textPrimary}
            />
          </Pressable>
        </View>

        {/* Live Session Banner */}
        <LiveBannerCard
          session={MOCK_LIVE_SESSION}
          onJoinPress={() => router.push('/arena/join')}
        />

        {/* Room Code Shortcut Card */}
        <Pressable
          style={({ pressed }) => [styles.roomCard, pressed && styles.pressed]}
          onPress={() => router.push('/arena/join')}
        >
          <View style={styles.qrIconBox}>
            <Ionicons name="qr-code-outline" size={22} color={Colors.primary} />
          </View>
          <View style={styles.roomCardBody}>
            <Text style={styles.roomCardTitle}>Punya kode room?</Text>
            <Text style={styles.roomCardSubtitle}>
              Ketik kode atau pindai QR di smartboard
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={Colors.textMuted}
          />
        </Pressable>

        {/* 3 Stats Cards */}
        <View style={styles.statsRow}>
          <StatCard
            label="Poin minggu ini"
            value={String(MOCK_USER.weeklyPoints)}
            caption={`+${MOCK_USER.weeklyGrowthPercent}%`}
            accentColor={Colors.orange}
            progress={0.78}
          />
          <StatCard
            label="Peringkat kelas"
            value={`#${MOCK_USER.classRank}`}
            caption={`dari ${MOCK_USER.totalStudents}`}
            accentColor={Colors.primary}
            progress={0.9}
          />
          <StatCard
            label="Akurasi"
            value={`${MOCK_USER.accuracyPercent}%`}
            caption={`${MOCK_USER.streakDays} hari beruntun`}
            accentColor={Colors.success}
            progress={MOCK_USER.accuracyPercent / 100}
          />
        </View>

        {/* Latihan Mandiri */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Latihan mandiri</Text>
          <Pressable onPress={() => router.push('/(tabs)/latihan')}>
            <Text style={styles.seeAll}>Semua</Text>
          </Pressable>
        </View>

        <View style={styles.practiceList}>
          {MOCK_PRACTICE_MODULES.slice(0, 2).map((item) => (
            <PracticeCard
              key={item.id}
              item={item}
              onPress={() => router.push('/arena/play')}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  classText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  notifButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...Shadows.card,
  },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.9,
  },
  qrIconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roomCardBody: {
    flex: 1,
  },
  roomCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  roomCardSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  practiceList: {
    gap: Spacing.md,
  },
});
