import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Petak } from '../../components/ui/Petak';
import { Colors, Fonts, Palette } from '../../constants/theme';
import { Team, TeamId } from '../../types/territory';

interface TeamScoreListProps {
  teams: Team[];
  myTeamId?: TeamId;
  title?: string;
}

/** Skor tim: petak huruf tim + nama + jumlah petak + poin. */
export const TeamScoreList: React.FC<TeamScoreListProps> = ({ teams, myTeamId, title = 'Hasil panen' }) => {
  const sorted = [...teams].sort((a, b) => b.score - a.score);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {sorted.map((team, i) => {
        const mine = team.id === myTeamId;
        return (
          <View key={team.id} style={[styles.row, i < sorted.length - 1 && styles.divider, mine && styles.mine]}>
            <Text style={styles.rank}>{i + 1}</Text>
            <Petak color={team.color} radius={9} depth={3} style={styles.tile}>
              <Text style={styles.tileLetter}>{team.id}</Text>
            </Petak>
            <View style={styles.body}>
              <Text style={styles.name}>{team.name.replace(/^Tim /, '')}</Text>
              <Text style={styles.meta}>
                {team.tiles} petak{mine ? ' · timmu' : ''}
              </Text>
            </View>
            <Text style={[styles.score, mine && styles.scoreMine]}>{team.score}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  mine: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    borderBottomColor: 'transparent',
  },
  rank: {
    width: 14,
    fontFamily: Fonts.display,
    fontSize: 15,
    color: Colors.textMuted,
  },
  tile: {
    width: 32,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLetter: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Palette.ink,
  },
  body: {
    flex: 1,
  },
  name: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  meta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  score: {
    fontFamily: Fonts.display,
    fontSize: 20,
    color: Colors.textPrimary,
  },
  scoreMine: {
    color: Colors.primary,
  },
});
