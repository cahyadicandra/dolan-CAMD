import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Team, TeamId } from '../../types/territory';

interface TeamScoreListProps {
  teams: Team[];
  myTeamId?: TeamId;
}

export const TeamScoreList: React.FC<TeamScoreListProps> = ({ teams, myTeamId }) => {
  // Urutkan tim berdasarkan skor tertinggi
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>🌾 Hasil Panen Sementara</Text>

      <View style={styles.list}>
        {sortedTeams.map((team, index) => {
          const isMyTeam = team.id === myTeamId;

          return (
            <View
              key={team.id}
              style={[
                styles.teamRow,
                isMyTeam && styles.myTeamRow,
                { borderLeftColor: team.color },
              ]}
            >
              <View style={styles.rankAndInfo}>
                <Text style={styles.rankText}>#{index + 1}</Text>
                <View style={[styles.teamIndicator, { backgroundColor: team.color }]} />
                <Text style={[styles.teamNameText, isMyTeam && styles.myTeamNameText]}>
                  {team.name}
                  {isMyTeam ? ' (Tim Kamu)' : ''}
                </Text>
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.tileCountText}>{team.tiles} Petak</Text>
                <Text style={styles.scoreText}>{team.score} Poin</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
    marginVertical: 10,
  },
  headerTitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: {
    backgroundColor: '#151B38',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#28315A',
    overflow: 'hidden',
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E264A',
    borderLeftWidth: 4,
  },
  myTeamRow: {
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
  },
  rankAndInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rankText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '800',
    width: 24,
  },
  teamIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  teamNameText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  myTeamNameText: {
    color: '#FDE047',
    fontWeight: '900',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tileCountText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    marginRight: 12,
  },
  scoreText: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '900',
  },
});
