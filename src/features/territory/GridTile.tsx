import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Petak } from '../../components/ui/Petak';
import { Colors, Fonts, Palette } from '../../constants/theme';
import { TeamId, Tile } from '../../types/territory';

interface GridTileProps {
  tile: Tile;
  size: number;
  isSprout?: boolean;
  isSelected?: boolean;
  teamColors?: Record<TeamId, string>;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const DEFAULT_TEAM_COLORS: Record<TeamId, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

/**
 * Satu petak papan Rebut Sawah, mengikuti `.territory-cell` di smartboard:
 * - kosong: gelap bergaris samar, nilai poin pudar
 * - milik tim: warna tim + huruf tim, bibir bawah
 * - lumbung: kuning, nilai 500
 * - tunas (bisa direbut): garis tepi oranye
 */
export const GridTile: React.FC<GridTileProps> = ({
  tile,
  size,
  isSprout = false,
  isSelected = false,
  teamColors = DEFAULT_TEAM_COLORS,
  onPress,
  style,
}) => {
  const owner = tile.ownerTeamId;
  const radius = Math.round(size * 0.18);

  let color = 'rgba(255, 255, 255, 0.05)';
  if (owner) color = teamColors[owner];
  else if (tile.isBarn) color = Palette.tileBarn;

  const filled = !!owner || tile.isBarn;
  const big = Math.max(14, Math.round(size * 0.34));
  const small = Math.max(9, Math.round(size * 0.17));

  return (
    <Pressable
      onPress={isSprout ? onPress : undefined}
      disabled={!isSprout}
      style={({ pressed }) => [
        { width: size, height: size },
        styles.cell,
        pressed && styles.pressed,
        style,
      ]}
      accessibilityLabel={
        owner ? `Petak tim ${owner}` : tile.isBarn ? 'Lumbung padi' : `Petak ${tile.value} poin`
      }
    >
      <Petak
        color={color}
        radius={radius}
        depth={filled ? 4 : 0}
        style={[
          styles.tile,
          !filled && styles.tileEmpty,
          isSprout && styles.tileSprout,
          isSelected && styles.tileSelected,
        ]}
      >
        {owner ? (
          <>
            <Text style={[styles.ownerLetter, { fontSize: big }]}>{owner}</Text>
            <Text style={[styles.ownerValue, { fontSize: small }]}>{tile.value}</Text>
          </>
        ) : tile.isBarn ? (
          <>
            <Text style={[styles.barnLabel, { fontSize: Math.max(8, small - 2) }]}>LUMBUNG</Text>
            <Text style={[styles.barnValue, { fontSize: big }]}>{tile.value}</Text>
          </>
        ) : (
          <Text
            style={[
              styles.emptyValue,
              { fontSize: Math.max(11, Math.round(size * 0.24)) },
              isSprout && styles.sproutValue,
            ]}
          >
            {tile.value}
          </Text>
        )}
        {isSprout && !isSelected ? <View style={styles.sproutDot} /> : null}
      </Petak>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  cell: {
    padding: 3,
  },
  pressed: {
    transform: [{ translateY: 1 }],
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileEmpty: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  tileSprout: {
    borderWidth: 2,
    borderColor: Palette.accent,
  },
  tileSelected: {
    borderWidth: 3,
    borderColor: Colors.textPrimary,
    backgroundColor: Palette.accentSoft,
  },
  ownerLetter: {
    fontFamily: Fonts.display,
    color: Palette.ink,
    lineHeight: undefined,
  },
  ownerValue: {
    fontFamily: Fonts.bodyBold,
    color: 'rgba(18, 15, 43, 0.65)',
  },
  barnLabel: {
    fontFamily: Fonts.bodyExtra,
    letterSpacing: 0.6,
    color: 'rgba(18, 15, 43, 0.6)',
  },
  barnValue: {
    fontFamily: Fonts.display,
    color: Palette.ink,
  },
  emptyValue: {
    fontFamily: Fonts.display,
    color: Palette.faint,
  },
  sproutValue: {
    color: Palette.accent,
  },
  sproutDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.accent,
  },
});
