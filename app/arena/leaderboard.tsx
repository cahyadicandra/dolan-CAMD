import React, { useEffect } from 'react';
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
import { Petak } from '../../src/components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { ambilMaskot } from '../../src/utils/maskot';
import { useArena } from '../../src/context/ArenaContext';

export default function ArenaLeaderboardScreen() {
  const router = useRouter();
  const { leaderboard, me, leaveRoom } = useArena();

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('Keluar dari permainan?', 'Kamu akan meninggalkan sesi yang sedang berlangsung.', [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            leaveRoom();
            router.replace('/(tabs)');
          },
        },
      ]);
      return true;
    });
    return () => sub.remove();
  }, [leaveRoom, router]);

  const topPlayers = leaderboard?.top || [];
  const currentMe = leaderboard?.me || me;

  const isMeInTop = topPlayers.some((p) => p.id === currentMe?.id);

  const WARNA_PERINGKAT = [Palette.tileB, Palette.tileA, Palette.tileC];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.subtitle}>Klasemen sementara</Text>
          <Text style={styles.title}>Lima besar</Text>
        </View>

        {/* List Klasemen Top 5 */}
        <View style={styles.listCard}>
          {topPlayers.map((player, idx) => {
            const rank = idx + 1;
            const isMe = player.id === currentMe?.id;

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
                  {rank <= 3 ? (
                    <Petak color={WARNA_PERINGKAT[rank - 1]} radius={8} depth={3} striped={false} style={styles.rankTile}>
                      <Text style={styles.rankTileText}>{rank}</Text>
                    </Petak>
                  ) : (
                    <Text style={styles.rankNum}>{rank}</Text>
                  )}
                </View>

                {/* Avatar */}
                <View style={[styles.avatarCircle, { backgroundColor: player.avatarColor || '#8086F2' }]}>
                  <Text style={styles.avatarInitial}>{ambilMaskot(player.maskot, player.nickname).emoji}</Text>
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
                  {player.points}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Posisi Sendiri jika tidak masuk Top 5 */}
        {!isMeInTop && currentMe && (
          <View style={styles.myStandingsCard}>
            <Text style={styles.myStandingsLabel}>Posisimu</Text>
            <View style={styles.playerRow}>
              <View style={styles.rankCol}>
                <Text style={styles.rankNum}>#?</Text>
              </View>
              <View style={[styles.avatarCircle, { backgroundColor: currentMe.avatarColor || Colors.orange }]}>
                <Text style={styles.avatarInitial}>{ambilMaskot(currentMe.maskot, currentMe.nickname).emoji}</Text>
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
                {currentMe.points}
              </Text>
            </View>
          </View>
        )}

        {/* Footer Hint */}
        <View style={styles.footerHint}>
          <Ionicons name="timer-outline" size={16} color={Colors.arenaTextSecondary} />
          <Text style={styles.footerHintText}>
            Soal berikutnya segera dimulai
          </Text>
        </View>
        <Pressable
          hitSlop={8}
          onPress={() => {
            leaveRoom();
            router.replace('/(tabs)');
          }}
          style={styles.exitWrap}
        >
          <Text style={styles.exitText}>Keluar dari permainan</Text>
        </Pressable>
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
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  header: {
    gap: 6,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: Colors.primary,
  },
  listCard: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 12,
    paddingHorizontal: Spacing.sm,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  myRow: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
  },
  rankCol: {
    width: 30,
    alignItems: 'center',
  },
  rankNum: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.textSecondary,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontFamily: Fonts.bodyExtra,
    color: '#FFFFFF',
    fontSize: 16,
  },
  nameCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  playerName: {
    fontFamily: Fonts.bodyBold,
    color: Colors.arenaTextPrimary,
    fontSize: 14,
  },
  myPlayerName: {
    color: '#F2AD55',
    fontFamily: Fonts.bodyExtra,
  },
  mePill: {
    backgroundColor: Colors.orange,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: Radius.pill,
  },
  mePillText: {
    fontFamily: Fonts.bodyExtra,
    color: '#FFFFFF',
    fontSize: 9,
  },
  playerPoints: {
    fontFamily: Fonts.display,
    fontSize: 20,
    color: Colors.textPrimary,
  },
  myPlayerPoints: {
    color: Colors.primary,
  },
  ptsUnit: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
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
    fontFamily: Fonts.bodyBold,
    color: '#F2AD55',
    fontSize: 11,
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
    fontFamily: Fonts.bodySemi,
    color: Colors.arenaTextSecondary,
    fontSize: 12,
  },
  rankTile: {
    width: 28,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankTileText: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Palette.ink,
  },
  exitWrap: {
    alignSelf: 'center',
  },
  exitText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textMuted,
    textDecorationLine: 'underline',
  },
});
