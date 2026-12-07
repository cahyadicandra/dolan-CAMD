import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Palette } from '../../constants/theme';
import { Team, TeamId, Tile } from '../../types/territory';
import { SIZE } from './grid';
import { GridTile } from './GridTile';

interface TerritoryGridProps {
  grid: Tile[];
  teams?: Team[];
  selectable?: Tile[];
  selectedTile?: Tile | null;
  onSelectTile?: (tile: Tile) => void;
  compact?: boolean;
}

const PADDING = 8;

/** Papan 5×5 Rebut Sawah, sama dengan `.territory-board` di smartboard. */
export const TerritoryGrid: React.FC<TerritoryGridProps> = ({
  grid,
  teams,
  selectable = [],
  selectedTile,
  onSelectTile,
  compact = false,
}) => {
  const { width } = useWindowDimensions();
  const boardWidth = Math.min(width - 40, compact ? 300 : 380);
  const tileSize = (boardWidth - PADDING * 2) / SIZE;

  const teamColors: Record<TeamId, string> = {
    A: Palette.tileA,
    B: Palette.tileB,
    C: Palette.tileC,
    D: Palette.tileD,
  };
  teams?.forEach((t) => {
    teamColors[t.id] = t.color;
  });

  const sproutKeySet = new Set(selectable.map((t) => `${t.row},${t.col}`));

  return (
    <View style={styles.wrapper}>
      <View style={[styles.board, { width: boardWidth, height: boardWidth }]}>
        {Array.from({ length: SIZE }).map((_, r) => (
          <View key={`row-${r}`} style={styles.row}>
            {Array.from({ length: SIZE }).map((_, c) => {
              const tile = grid.find((t) => t.row === r && t.col === c);
              if (!tile) return null;
              return (
                <GridTile
                  key={`tile-${r}-${c}`}
                  tile={tile}
                  size={tileSize}
                  isSprout={sproutKeySet.has(`${r},${c}`)}
                  isSelected={selectedTile?.row === r && selectedTile?.col === c}
                  teamColors={teamColors}
                  onPress={() => onSelectTile?.(tile)}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  board: {
    padding: PADDING,
    borderRadius: 20,
    backgroundColor: '#2A2350',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  row: {
    flexDirection: 'row',
  },
});
