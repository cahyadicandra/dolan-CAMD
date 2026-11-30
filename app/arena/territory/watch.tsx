import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { TerritoryGrid } from '../../../src/features/territory/TerritoryGrid';
import { TeamScoreList } from '../../../src/features/territory/TeamScoreList';
import { simulateBotTurn, applyBotActionToGrid } from '../../../src/features/territory/mockScenario';

export default function TerritoryWatchScreen() {
  const router = useRouter();
  const {
    grid,
    teams,
    turn,
    myTeamId,
    proceedToNextTurn,
  } = useTerritory();

  const currentActiveTeam = teams.find((t) => t.id === turn.teamId) || teams[1];
  const [botMessage, setBotMessage] = useState<string | null>(null);

  const handleSimulateBotTurn = () => {
    // Jalankan giliran bot untuk tim aktif
    const action = simulateBotTurn(grid, turn.teamId);
    if (action) {
      applyBotActionToGrid(grid, action);
      setBotMessage(
        `${currentActiveTeam.name} memilih petak (${action.pickedTile.row + 1}, ${
          action.pickedTile.col + 1
        }) dan ${action.isCorrect ? '✅ BERHASIL panen!' : '❌ gagal panen.'}`
      );
    }

    setTimeout(() => {
      proceedToNextTurn();
      setBotMessage(null);
    }, 1200);
  };

  const isMyTeamTurn = turn.teamId === myTeamId;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner Giliran Tim Lawan */}
        <View style={styles.turnCard}>
          <View style={styles.seasonBadge}>
            <Text style={styles.seasonText}>
              Musim tanam {turn.season} / {turn.totalSeasons}
            </Text>
          </View>

          <View style={styles.activeTeamInfo}>
            <View style={[styles.teamDot, { backgroundColor: currentActiveTeam.color }]} />
            <View>
              <Text style={styles.activeLabel}>Sedang Bertanding:</Text>
              <Text style={[styles.activeTeamName, { color: currentActiveTeam.color }]}>
                {currentActiveTeam.name}
              </Text>
            </View>
          </View>

          <View style={styles.statusRow}>
            <Ionicons name="eye-outline" size={16} color="#94A3B8" />
            <Text style={styles.statusText}>
              Kamu sedang menonton giliran tim lawan...
            </Text>
          </View>
        </View>

        {botMessage && (
          <View style={styles.botAlert}>
            <Text style={styles.botAlertText}>{botMessage}</Text>
          </View>
        )}

        {/* Papan Grid Mode Compact */}
        <TerritoryGrid grid={grid} teams={teams} compact />

        {/* Klasemen Panen Sementara */}
        <TeamScoreList teams={teams} myTeamId={myTeamId} />

        {/* Tombol Aksi */}
        {isMyTeamTurn ? (
          <TouchableOpacity
            style={styles.myTurnBtn}
            onPress={() => router.replace('/arena/territory/pick')}
          >
            <Text style={styles.myTurnBtnText}>Giliran Tim Kamu! Masuk ke Papan 🌱</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.simulateBtn}
            onPress={handleSimulateBotTurn}
          >
            <Text style={styles.simulateBtnText}>
              Simulasikan Giliran {currentActiveTeam.name} ⏩
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0F26',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  turnCard: {
    width: '100%',
    backgroundColor: '#151B38',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#28315A',
    marginBottom: 10,
  },
  seasonBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#1E264A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8,
  },
  seasonText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  activeTeamInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  teamDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 10,
  },
  activeLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  activeTeamName: {
    fontSize: 16,
    fontWeight: '900',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  botAlert: {
    width: '100%',
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    borderWidth: 1,
    borderColor: '#6366F1',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  botAlertText: {
    color: '#E0E7FF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  simulateBtn: {
    width: '100%',
    backgroundColor: '#1E264A',
    borderWidth: 1.5,
    borderColor: '#6366F1',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  simulateBtnText: {
    color: '#C7D2FE',
    fontSize: 14,
    fontWeight: '800',
  },
  myTurnBtn: {
    width: '100%',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  myTurnBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
});
