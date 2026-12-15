import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { sproutTiles } from '../../../src/features/territory/grid';
import { TeamTurnBanner } from '../../../src/features/territory/TeamTurnBanner';
import { TerritoryGrid } from '../../../src/features/territory/TerritoryGrid';

export default function TerritoryPickScreen() {
  const router = useRouter();
  const { grid, teams, turn, myTeamId, isCaptain, selectedTile, selectTile, confirmPickTile, proceedToNextTurn } =
    useTerritory();

  const currentTeam = teams.find((t) => t.id === turn.teamId) || teams[0];
  const myTeam = teams.find((t) => t.id === myTeamId) || teams[0];

  // Petak tunas yang sah untuk dipilih
  const selectable = sproutTiles(grid, turn.teamId);

  // Timer lokal 45 detik
  const [secondsLeft, setSecondsLeft] = useState(45);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulasi kapten memilih petak otomatis saat berperan sebagai Anggota
  useEffect(() => {
    if (isCaptain || selectable.length === 0) return;
    const picked = selectable[0];
    const t1 = setTimeout(() => selectTile(picked), 1200);
    const t2 = setTimeout(() => {
      confirmPickTile(picked);
      router.replace('/arena/territory/discuss');
    }, 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isCaptain, selectable, selectTile, confirmPickTile, router]);

  // Waktu habis dan kapten belum mengonfirmasi: pilih petak tunas pertama lalu langsung lanjut
  const autoPicked = useRef(false);
  useEffect(() => {
    if (secondsLeft > 0 || autoPicked.current) return;
    autoPicked.current = true;
    const chosen = selectedTile ?? selectable[0];
    if (chosen) {
      confirmPickTile(chosen);
      router.replace('/arena/territory/discuss');
    } else {
      const isLast = turn.season >= turn.totalSeasons;
      proceedToNextTurn();
      router.replace(isLast ? '/arena/territory/finish' : '/arena/territory/watch');
    }
  }, [secondsLeft, selectedTile, selectable, confirmPickTile, proceedToNextTurn, turn.season, turn.totalSeasons, router]);

  const handleConfirmPick = () => {
    if (!selectedTile) return;
    confirmPickTile();
    router.replace('/arena/territory/discuss');
  };

  const handleSkipTurn = () => {
    const isLast = turn.season >= turn.totalSeasons;
    proceedToNextTurn();
    router.replace(isLast ? '/arena/territory/finish' : '/arena/territory/watch');
  };

  const urgent = secondsLeft <= 10;
  const namaTim = myTeam.name.replace(/^Tim /, '');

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={styles.turn}>
            <TeamTurnBanner
              currentTeam={currentTeam}
              season={turn.season}
              totalSeasons={turn.totalSeasons}
              isCaptain={isCaptain}
            />
          </View>
          <View style={styles.timer}>
            <Text style={[styles.timerValue, urgent && styles.timerUrgent]}>{secondsLeft}</Text>
            <Text style={styles.timerLabel}>detik</Text>
          </View>
        </View>

        <Text style={styles.hint}>
          {isCaptain
            ? 'Ketuk petak bergaris oranye di samping sawah timmu.'
            : `Kapten ${namaTim} sedang memilih petak.`}
        </Text>

        <TerritoryGrid
          grid={grid}
          teams={teams}
          selectable={isCaptain ? selectable : []}
          selectedTile={selectedTile}
          onSelectTile={isCaptain ? selectTile : undefined}
        />

        <View style={styles.selection}>
          {selectedTile ? (
            <>
              <View style={styles.selectionBody}>
                <Text style={styles.selectionLabel}>Petak dipilih</Text>
                <Text style={styles.selectionTitle}>
                  {selectedTile.isBarn
                    ? 'Lumbung padi'
                    : `Baris ${selectedTile.row + 1}, kolom ${selectedTile.col + 1}`}
                </Text>
              </View>
              <Text style={styles.selectionValue}>+{selectedTile.value}</Text>
            </>
          ) : (
            <Text style={styles.selectionEmpty}>
              {isCaptain ? 'Belum ada petak dipilih.' : 'Menunggu pilihan kapten…'}
            </Text>
          )}
        </View>
      </ScrollView>

      {selectable.length === 0 ? (
        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.confirmBtn, pressed && styles.pressed]}
            onPress={handleSkipTurn}
          >
            <Text style={styles.confirmBtnText}>Tidak ada petak kosong · Lewati giliran</Text>
          </Pressable>
        </View>
      ) : isCaptain ? (
        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.confirmBtn,
              !selectedTile && styles.confirmBtnDisabled,
              pressed && !!selectedTile && styles.pressed,
            ]}
            disabled={!selectedTile}
            onPress={handleConfirmPick}
          >
            <Text style={styles.confirmBtnText}>
              {selectedTile ? `Rebut petak ini · +${selectedTile.value}` : 'Pilih petak dulu'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  turn: {
    flex: 1,
  },
  timer: {
    alignItems: 'flex-end',
  },
  timerValue: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    color: Colors.textPrimary,
  },
  timerUrgent: {
    color: Colors.danger,
  },
  timerLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: Colors.textMuted,
  },
  hint: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  selection: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingVertical: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  selectionBody: {
    flex: 1,
  },
  selectionLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  selectionTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  selectionValue: {
    fontFamily: Fonts.display,
    fontSize: 28,
    color: Palette.accent,
  },
  selectionEmpty: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textMuted,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  confirmBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  confirmBtnDisabled: {
    opacity: 0.4,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  confirmBtnText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
