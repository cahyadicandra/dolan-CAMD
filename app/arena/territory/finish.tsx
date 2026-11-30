import React from 'react';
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

export default function TerritoryFinishScreen() {
  const router = useRouter();
  const { grid, teams, myTeamId, resetGame } = useTerritory();

  // Urutkan tim berdasarkan skor tertinggi
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const championTeam = sortedTeams[0];
  const isMyTeamChampion = championTeam.id === myTeamId;

  const handleReturnHome = () => {
    resetGame();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner Juara Panen Raya */}
        <View style={styles.trophyBox}>
          <Text style={styles.trophyEmoji}>🏆</Text>
          <Text style={styles.finishTitle}>Musim Tanam Selesai!</Text>
          <Text style={styles.finishSubtitle}>Panen Raya Nusantara Telah Berakhir</Text>
        </View>

        {/* Lencana Juara */}
        <View style={[styles.championCard, { borderColor: championTeam.color }]}>
          <View style={styles.championBadgeHeader}>
            <Ionicons name="medal" size={20} color="#FDE047" />
            <Text style={styles.championBadgeTitle}>JUARA 1 PANEN RAYA</Text>
          </View>
          <Text style={[styles.championName, { color: championTeam.color }]}>
            {championTeam.name}
          </Text>
          <Text style={styles.championScore}>
            {championTeam.score} Poin • {championTeam.tiles} Petak Sawah
          </Text>

          {isMyTeamChampion && (
            <View style={styles.ulungBadgeBox}>
              <Text style={styles.ulungBadgeEmoji}>🎖️</Text>
              <View>
                <Text style={styles.ulungBadgeText}>Lencana Didapatkan:</Text>
                <Text style={styles.ulungBadgeName}>Petani Ulung Nusantara</Text>
              </View>
            </View>
          )}
        </View>

        {/* Podium 3 Besar */}
        <Text style={styles.sectionTitle}>Podium Klasemen Akhir</Text>
        <View style={styles.podiumList}>
          {sortedTeams.map((team, idx) => {
            const medals = ['🥇', '🥈', '🥉', '🌱'];
            return (
              <View key={team.id} style={styles.podiumItem}>
                <Text style={styles.medalIcon}>{medals[idx]}</Text>
                <View style={[styles.teamIndicator, { backgroundColor: team.color }]} />
                <View style={styles.podiumInfo}>
                  <Text style={styles.podiumTeamName}>
                    {team.name}
                    {team.id === myTeamId ? ' (Tim Kamu)' : ''}
                  </Text>
                  <Text style={styles.podiumStats}>
                    {team.tiles} Petak • {team.score} Poin
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Papan Akhir */}
        <Text style={styles.sectionTitle}>Peta Perekrutan Akhir Sawah</Text>
        <TerritoryGrid grid={grid} teams={teams} compact />

        {/* Tombol Kembali ke Beranda */}
        <TouchableOpacity style={styles.homeBtn} onPress={handleReturnHome}>
          <Text style={styles.homeBtnText}>Kembali ke Beranda DOLAN 🏠</Text>
        </TouchableOpacity>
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
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  trophyBox: {
    alignItems: 'center',
    marginVertical: 12,
  },
  trophyEmoji: {
    fontSize: 56,
    marginBottom: 8,
  },
  finishTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
  },
  finishSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 2,
  },
  championCard: {
    width: '100%',
    backgroundColor: '#151B38',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    alignItems: 'center',
    marginVertical: 12,
  },
  championBadgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(234, 179, 8, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  championBadgeTitle: {
    color: '#FDE047',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  championName: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  championScore: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
  },
  ulungBadgeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E264A',
    borderRadius: 12,
    padding: 10,
    marginTop: 12,
    width: '100%',
    gap: 10,
    borderWidth: 1,
    borderColor: '#34D399',
  },
  ulungBadgeEmoji: {
    fontSize: 24,
  },
  ulungBadgeText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  ulungBadgeName: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '800',
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
    marginTop: 14,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  podiumList: {
    width: '100%',
    gap: 8,
    marginBottom: 10,
  },
  podiumItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151B38',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#28315A',
  },
  medalIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  teamIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  podiumInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  podiumTeamName: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  podiumStats: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '700',
  },
  homeBtn: {
    width: '100%',
    backgroundColor: '#2B5BF5',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#2B5BF5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  homeBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
});
