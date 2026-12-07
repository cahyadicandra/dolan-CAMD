import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Petak } from '../../components/ui/Petak';
import { Colors, Fonts, Palette } from '../../constants/theme';
import { Team } from '../../types/territory';

interface TeamTurnBannerProps {
  currentTeam: Team;
  season: number;
  totalSeasons: number;
  isCaptain?: boolean;
}

/** Baris giliran: musim tanam ke berapa + tim yang sedang menanam. */
export const TeamTurnBanner: React.FC<TeamTurnBannerProps> = ({
  currentTeam,
  season,
  totalSeasons,
  isCaptain = false,
}) => {
  return (
    <View style={styles.container}>
      <Petak color={currentTeam.color} radius={12} depth={4} style={styles.tile}>
        <Text style={styles.tileLetter}>{currentTeam.id}</Text>
      </Petak>
      <View style={styles.body}>
        <Text style={styles.eyebrow}>
          Musim {season}/{totalSeasons}{isCaptain ? ' · kamu kapten' : ''}
        </Text>
        <Text style={styles.team} numberOfLines={1}>
          Giliran {currentTeam.name.replace(/^Tim /, '')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tile: {
    width: 44,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLetter: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Palette.ink,
  },
  body: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.primary,
  },
  team: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.6,
    color: Colors.textPrimary,
  },
  captain: {
    borderWidth: 1,
    borderColor: Palette.tileBarn,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  captainText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Palette.tileBarn,
  },
});
