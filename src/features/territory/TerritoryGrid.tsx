import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Tile, Team, TeamId } from '../../types/territory';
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

export const TerritoryGrid: React.FC<TerritoryGridProps> = ({
  grid,
  teams,
  selectable = [],
  selectedTile,
  onSelectTile,
  compact = false,
}) => {
  const { width } = useWindowDimensions();

  // Hitung ukuran petak proporsional
  const containerPadding = compact ? 20 : 32;
  const boardWidth = Math.min(width - containerPadding, compact ? 280 : 360);
  const tileSize = (boardWidth - 5 * 6) / SIZE;

  // Petakan warna tim
  const teamColors: Record<TeamId, string> = {
    A: '#8B5CF6',
    B: '#F97316',
    C: '#06B6D4',
    D: '#EC4899',
  };

  if (teams) {
    teams.forEach((t) => {
      teamColors[t.id] = t.color;
    });
  }

  // Buat set untuk pencarian cepat petak bertunas
  const sproutKeySet = new Set(selectable.map((t) => `${t.row},${t.col}`));

  return (
    <View style={[styles.boardWrapper, compact && styles.boardCompact]}>
      <View style={[styles.boardContainer, { width: boardWidth, height: boardWidth }]}>
        {Array.from({ length: SIZE }).map((_, r) => (
          <View key={`row-${r}`} style={styles.gridRow}>
            {Array.from({ length: SIZE }).map((_, c) => {
              const tile = grid.find((t) => t.row === r && t.col === c);
              if (!tile) return null;

              const isSprout = sproutKeySet.has(`${r},${c}`);
              const isSelected = selectedTile?.row === r && selectedTile?.col === c;

              return (
                <GridTile
                  key={`tile-${r}-${c}`}
                  tile={tile}
                  size={tileSize}
                  isSprout={isSprout}
                  isSelected={isSelected}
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
  boardWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  boardCompact: {
    marginVertical: 4,
  },
  boardContainer: {
    backgroundColor: '#27190F', // Tekstur bingkai kayu cokelat tua
    padding: 6,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#4A2F1D',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  gridRow: {
    flexDirection: 'row',
  },
});
