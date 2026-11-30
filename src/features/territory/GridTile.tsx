import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
  A: '#8B5CF6', // Ungu Komering
  B: '#F97316', // Oranye Ogan
  C: '#06B6D4', // Teal Musi
  D: '#EC4899', // Pink Lematang
};

export const GridTile: React.FC<GridTileProps> = ({
  tile,
  size,
  isSprout = false,
  isSelected = false,
  teamColors = DEFAULT_TEAM_COLORS,
  onPress,
  style,
}) => {
  const isOwned = tile.ownerTeamId !== undefined;
  const ownerColor = tile.ownerTeamId ? teamColors[tile.ownerTeamId] : undefined;

  // Tentukan warna latar belakang petak
  let bgStyle: ViewStyle = styles.tileEmpty;
  if (isOwned && ownerColor) {
    bgStyle = { backgroundColor: '#133529', borderColor: ownerColor, borderWidth: 2 };
  } else if (tile.isBarn) {
    bgStyle = styles.tileBarn;
  } else if (isSprout) {
    bgStyle = styles.tileSprout;
  }

  return (
    <TouchableOpacity
      activeOpacity={isSprout || isSelected ? 0.7 : 1}
      onPress={isSprout ? onPress : undefined}
      disabled={!isSprout}
      style={[
        styles.tileBase,
        { width: size, height: size },
        bgStyle,
        isSelected && styles.tileSelected,
        style,
      ]}
    >
      {/* Jika petak adalah Lumbung (Pusat 2, 2) */}
      {tile.isBarn ? (
        <View style={styles.centerContent}>
          <Ionicons name="home" size={size * 0.32} color="#FDE047" />
          <Text style={styles.barnLabel}>Lumbung</Text>
          <Text style={styles.barnPoints}>{tile.value}</Text>
        </View>
      ) : isOwned ? (
        /* Jika petak sudah direbut tim */
        <View style={styles.centerContent}>
          <View style={[styles.teamBadge, { backgroundColor: ownerColor }]}>
            <Text style={styles.teamBadgeText}>{tile.ownerTeamId}</Text>
          </View>
          <Text style={styles.ownedPointsText}>+{tile.value}</Text>
        </View>
      ) : isSprout ? (
        /* Jika petak bertunas 🌱 (bisa dipilih) */
        <View style={styles.centerContent}>
          <Text style={styles.sproutEmoji}>🌱</Text>
          <Text style={styles.sproutPointsText}>{tile.value}</Text>
        </View>
      ) : (
        /* Petak kosong biasa */
        <View style={styles.centerContent}>
          <Text style={styles.emptyPointsText}>{tile.value}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tileBase: {
    borderRadius: 8,
    margin: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  tileEmpty: {
    backgroundColor: '#1E3A2F', // Hijau sawah gelap
    borderWidth: 1,
    borderColor: '#2D5545',
  },
  tileSprout: {
    backgroundColor: '#064E3B', // Hijau tua tunas
    borderWidth: 2,
    borderColor: '#34D399',
    borderStyle: 'dashed',
  },
  tileBarn: {
    backgroundColor: '#713F12', // Cokelat emas lumbung
    borderWidth: 2,
    borderColor: '#EAB308',
  },
  tileSelected: {
    borderColor: '#FFFFFF',
    borderWidth: 3,
    transform: [{ scale: 1.05 }],
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 10,
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  barnLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FEF08A',
    textTransform: 'uppercase',
  },
  barnPoints: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  teamBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  teamBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  ownedPointsText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#E2E8F0',
  },
  sproutEmoji: {
    fontSize: 14,
    marginBottom: 1,
  },
  sproutPointsText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6EE7B7',
  },
  emptyPointsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
});
