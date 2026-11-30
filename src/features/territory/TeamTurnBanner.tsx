import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Team } from '../../types/territory';

interface TeamTurnBannerProps {
  currentTeam: Team;
  season: number;
  totalSeasons: number;
  isCaptain?: boolean;
}

export const TeamTurnBanner: React.FC<TeamTurnBannerProps> = ({
  currentTeam,
  season,
  totalSeasons,
  isCaptain = false,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.seasonBadge}>
        <Text style={styles.seasonText}>
          Musim tanam {season} / {totalSeasons}
        </Text>
      </View>

      <View style={[styles.bannerCard, { borderLeftColor: currentTeam.color }]}>
        <View style={styles.leftRow}>
          <View style={[styles.teamDot, { backgroundColor: currentTeam.color }]} />
          <View>
            <Text style={styles.titleLabel}>Giliran Menanam</Text>
            <Text style={[styles.teamName, { color: currentTeam.color }]}>
              {currentTeam.name}
            </Text>
          </View>
        </View>

        {isCaptain && (
          <View style={styles.captainChip}>
            <Ionicons name="ribbon" size={14} color="#FDE047" />
            <Text style={styles.captainText}>Kapten</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 6,
  },
  seasonBadge: {
    alignSelf: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  seasonText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  bannerCard: {
    backgroundColor: '#1E264A',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  titleLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  teamName: {
    fontSize: 15,
    fontWeight: '800',
  },
  captainChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(234, 179, 8, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EAB308',
  },
  captainText: {
    color: '#FDE047',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },
});
