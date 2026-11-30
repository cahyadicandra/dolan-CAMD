import React, { useState, useEffect } from 'react';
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
import { sproutTiles } from '../../../src/features/territory/grid';
import { TerritoryGrid } from '../../../src/features/territory/TerritoryGrid';
import { TeamTurnBanner } from '../../../src/features/territory/TeamTurnBanner';

export default function TerritoryPickScreen() {
  const router = useRouter();
  const {
    grid,
    teams,
    turn,
    myTeamId,
    isCaptain,
    selectedTile,
    selectTile,
    confirmPickTile,
  } = useTerritory();

  const currentTeam = teams.find((t) => t.id === turn.teamId) || teams[0];
  const myTeam = teams.find((t) => t.id === myTeamId) || teams[0];

  // Hitung petak tunas yang sah untuk dipilih
  const selectable = sproutTiles(grid, turn.teamId);

  // Timer lokal 45 detik
  const [secondsLeft, setSecondsLeft] = useState(45);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Jika waktu habis dan kapten belum memilih, otomatis pilih petak tunas pertama
          if (isCaptain && selectable.length > 0) {
            selectTile(selectable[0]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isCaptain, selectable]);

  const handleConfirmPick = () => {
    if (!selectedTile) return;
    confirmPickTile();
    router.replace('/arena/territory/discuss');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner Giliran & Musim */}
        <TeamTurnBanner
          currentTeam={currentTeam}
          season={turn.season}
          totalSeasons={turn.totalSeasons}
          isCaptain={isCaptain}
        />

        {/* Timer Bar */}
        <View style={styles.timerRow}>
          <Ionicons name="time-outline" size={16} color="#F59E0B" />
          <Text style={styles.timerText}>Waktu memilih: {secondsLeft} dtk</Text>
        </View>

        {/* Petunjuk Aksi */}
        <View style={styles.instructionBox}>
          {isCaptain ? (
            <Text style={styles.instructionText}>
              👑 <Text style={styles.boldText}>Kamu adalah Kapten:</Text> Ketuk salah satu petak bertanda tunas (<Text style={{ color: '#34D399' }}>🌱</Text>) untuk ditanam.
            </Text>
          ) : (
            <Text style={styles.instructionText}>
              🌾 <Text style={styles.boldText}>Musyawarah Tim:</Text> Kapten sedang memilih petak tunas yang akan direbut.
            </Text>
          )}
        </View>

        {/* Papan Grid 5x5 */}
        <TerritoryGrid
          grid={grid}
          teams={teams}
          selectable={isCaptain ? selectable : []}
          selectedTile={selectedTile}
          onSelectTile={isCaptain ? selectTile : undefined}
        />

        {/* Panel Informasi Petak Terpilih */}
        <View style={styles.infoCard}>
          {selectedTile ? (
            <View style={styles.selectedInfo}>
              <View>
                <Text style={styles.infoSubtitle}>Petak Terpilih:</Text>
                <Text style={styles.infoTitle}>
                  Baris {selectedTile.row + 1}, Kolom {selectedTile.col + 1}
                  {selectedTile.isBarn ? ' (🌾 Lumbung Padi)' : ''}
                </Text>
              </View>
              <View style={styles.pointsBadge}>
                <Text style={styles.pointsBadgeText}>+{selectedTile.value} Poin</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.noSelectionText}>
              {isCaptain
                ? 'Belum ada petak yang dipilih. Ketuk petak 🌱 pada papan!'
                : 'Menunggu kapten menentukan petak sawah...'}
            </Text>
          )}
        </View>

        {/* Tombol Aksi Bawah */}
        {isCaptain ? (
          <TouchableOpacity
            style={[styles.confirmBtn, !selectedTile && styles.confirmBtnDisabled]}
            disabled={!selectedTile}
            onPress={handleConfirmPick}
          >
            <Text style={styles.confirmBtnText}>
              {selectedTile ? `Tanam di Petak Ini (+${selectedTile.value} Poin) 🌱` : 'Pilih Petak Dulu'}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.memberWaitBox}>
            <Ionicons name="hourglass-outline" size={20} color="#94A3B8" />
            <Text style={styles.memberWaitText}>Menunggu kapten mengonfirmasi petak...</Text>
          </View>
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
    paddingBottom: 40,
    alignItems: 'center',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 4,
  },
  timerText: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '700',
  },
  instructionBox: {
    backgroundColor: '#151B38',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#28315A',
    marginHorizontal: 20,
    marginVertical: 6,
    width: '90%',
  },
  instructionText: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  boldText: {
    color: '#F8FAFC',
    fontWeight: '800',
  },
  infoCard: {
    width: '90%',
    backgroundColor: '#151B38',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#28315A',
    marginTop: 6,
    marginBottom: 16,
    minHeight: 65,
    justifyContent: 'center',
  },
  selectedInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  infoTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  pointsBadge: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#34D399',
  },
  pointsBadgeText: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '900',
  },
  noSelectionText: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  confirmBtn: {
    width: '90%',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmBtnDisabled: {
    backgroundColor: '#1E264A',
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  memberWaitBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#151B38',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  memberWaitText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
});
