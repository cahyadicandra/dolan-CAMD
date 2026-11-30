import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';

export default function ArenaLeaderboardScreen() {
  const { leaderboard, me } = useArena();

  const topPlayers = leaderboard?.top || [];
  const currentMe = leaderboard?.me || me;

  const isMeInTop = topPlayers.some((p) => p.id === currentMe?.id);

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { color: '#F59E0B', icon: 'trophy' as const };
    if (rank === 2) return { color: '#94A3B8', icon: 'medal' as const };
    if (rank === 3) return { color: '#B45309', icon: 'ribbon' as const };
    return { color: Colors.arenaTextSecondary, icon: null };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Klasemen Sementara</Text>
          <Text style={styles.subtitle}>
            Posisi terus bergerak berdasarkan akurasi dan kecepatan menjawab!
          </Text>
        </View>

        {/* List Klasemen Top 5 */}
        <View style={styles.listCard}>
          {topPlayers.map((player, idx) => {
            const rank = idx + 1;
            const isMe = player.id === currentMe?.id;
            const badge = getRankBadge(rank);

            return (
              <View
                key={player.id}
                style={[
                  styles.playerRow,
                  isMe && styles.myRow,
                  idx < topPlayers.length - 1 && styles.rowBorder,
                ]}
              >
                {/* Rank Col */}
                <View style={styles.rankCol}>
                  {badge.icon ? (
                    <Ionicons name={badge.icon} size={18} color={badge.color} />
                  ) : (
                    <Text style={styles.rankNum}>#{rank}</Text>
                  )}
                </View>

                {/* Avatar */}
                <View style={[styles.avatarCircle, { backgroundColor: player.avatarColor || '#3B82F6' }]}>
                  <Text style={styles.avatarInitial}>{player.nickname[0]}</Text>
                </View>

                {/* Info Siswa */}
                <View style={styles.nameCol}>
                  <Text
                    numberOfLines={1}
                    style={[styles.playerName, isMe && styles.myPlayerName]}
                  >
                    {player.nickname}
                  </Text>
                  {isMe && (
                    <View style={styles.mePill}>
                      <Text style={styles.mePillText}>Kamu</Text>
                    </View>
                  )}
                </View>

                {/* Poin */}
                <Text style={[styles.playerPoints, isMe && styles.myPlayerPoints]}>
                  {player.points} <Text style={styles.ptsUnit}>pts</Text>
                </Text>
              </View>
            );
          })}
        </View>

        {/* Posisi Sendiri jika tidak masuk Top 5 */}
        {!isMeInTop && currentMe && (
          <View style={styles.myStandingsCard}>
            <Text style={styles.myStandingsLabel}>Posisimu Saat Ini:</Text>
            <View style={styles.playerRow}>
              <View style={styles.rankCol}>
                <Text style={styles.rankNum}>#?</Text>
              </View>
              <View style={[styles.avatarCircle, { backgroundColor: currentMe.avatarColor || Colors.orange }]}>
                <Text style={styles.avatarInitial}>{currentMe.nickname[0]}</Text>
              </View>
              <View style={styles.nameCol}>
                <Text style={[styles.playerName, styles.myPlayerName]}>
                  {currentMe.nickname}
                </Text>
                <View style={styles.mePill}>
                  <Text style={styles.mePillText}>Kamu</Text>
                </View>
              </View>
              <Text style={[styles.playerPoints, styles.myPlayerPoints]}>
                {currentMe.points} <Text style={styles.ptsUnit}>pts</Text>
              </Text>
            </View>
          </View>
        )}

        {/* Footer Hint */}
        <View style={styles.footerHint}>
          <Ionicons name="timer-outline" size={16} color={Colors.arenaTextSecondary} />
          <Text style={styles.footerHintText}>
            Bersiap, soal berikutnya akan segera dimulai...
          </Text>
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
  container: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    color: Colors.arenaTextPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
  listCard: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.arenaBorder,
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  myRow: {
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
  },
  rankCol: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: {
    color: Colors.arenaTextSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  nameCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  playerName: {
    color: Colors.arenaTextPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  myPlayerName: {
    color: '#FDBA74',
    fontWeight: '900',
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
  playerPoints: {
    color: Colors.arenaTextPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  myPlayerPoints: {
    color: '#FDBA74',
    fontSize: 16,
  },
  ptsUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.arenaTextSecondary,
  },
  myStandingsCard: {
    backgroundColor: Colors.arenaSurface,
    borderWidth: 1,
    borderColor: Colors.orange,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: 8,
  },
  myStandingsLabel: {
    color: '#FDBA74',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  footerHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.md,
  },
  footerHintText: {
    color: Colors.arenaTextSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
});
