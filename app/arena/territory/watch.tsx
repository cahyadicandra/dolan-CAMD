import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Radius, Spacing } from '../../../src/constants/theme';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { simulateBotTurn } from '../../../src/features/territory/mockScenario';
import { TeamScoreList } from '../../../src/features/territory/TeamScoreList';
import { TeamTurnBanner } from '../../../src/features/territory/TeamTurnBanner';
import { TerritoryGrid } from '../../../src/features/territory/TerritoryGrid';

export default function TerritoryWatchScreen() {
  const router = useRouter();
  const { grid, teams, turn, myTeamId, applyBotClaim, proceedToNextTurn } = useTerritory();

  const currentActiveTeam = teams.find((t) => t.id === turn.teamId) || teams[1];
  const [botMessage, setBotMessage] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSimulateBotTurn = () => {
    if (simulating) return;
    setSimulating(true);
    const isLastSeason = turn.season >= turn.totalSeasons;
    const action = simulateBotTurn(grid, turn.teamId);
    if (action) {
      if (action.isCorrect) {
        applyBotClaim(turn.teamId, action.pickedTile.row, action.pickedTile.col);
      }
      setBotMessage(
        `${currentActiveTeam.name.replace(/^Tim /, '')} memilih baris ${action.pickedTile.row + 1}, kolom ${
          action.pickedTile.col + 1
        } dan ${action.isCorrect ? 'berhasil panen.' : 'gagal panen.'}`,
      );
    } else {
      setBotMessage(`${currentActiveTeam.name.replace(/^Tim /, '')} tidak memiliki petak tersedia.`);
    }
    timerRef.current = setTimeout(() => {
      proceedToNextTurn();
      setBotMessage(null);
      setSimulating(false);
      if (isLastSeason) {
        router.replace('/arena/territory/finish');
      }
    }, 1200);
  };

  const isMyTeamTurn = turn.teamId === myTeamId;
  const isFinished = turn.season > turn.totalSeasons;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TeamTurnBanner currentTeam={currentActiveTeam} season={turn.season} totalSeasons={turn.totalSeasons} />

        <Text style={styles.hint}>
          {isMyTeamTurn ? 'Sekarang giliran timmu.' : 'Kamu menonton giliran tim lawan. Pantau juga di smartboard.'}
        </Text>

        {botMessage ? (
          <View style={styles.log}>
            <Text style={styles.logText}>{botMessage}</Text>
          </View>
        ) : null}

        <TerritoryGrid grid={grid} teams={teams} />

        <TeamScoreList teams={teams} myTeamId={myTeamId} title="Klasemen panen" />
      </ScrollView>

      <View style={styles.footer}>
        {isFinished ? (
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={() => router.replace('/arena/territory/finish')}
          >
            <Text style={styles.primaryText}>Lihat hasil akhir</Text>
          </Pressable>
        ) : isMyTeamTurn ? (
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={() => router.replace('/arena/territory/pick')}
          >
            <Text style={styles.primaryText}>Buka papan</Text>
          </Pressable>
        ) : (
          <Pressable
            disabled={simulating}
            style={({ pressed }) => [
              styles.secondaryBtn,
              simulating && styles.disabledBtn,
              pressed && !simulating && styles.pressed,
            ]}
            onPress={handleSimulateBotTurn}
          >
            <Text style={styles.secondaryText}>
              {simulating
                ? 'Menjalankan giliran lawan…'
                : `Simulasikan giliran ${currentActiveTeam.name.replace(/^Tim /, '')}`}
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  hint: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  log: {
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  logText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  primaryText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
  },
  secondaryText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  disabledBtn: {
    opacity: 0.45,
  },
});
