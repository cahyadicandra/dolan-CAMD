import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaskotAvatar } from '../../src/components/ui/MaskotAvatar';
import { Petak } from '../../src/components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { getLeaderboard, getTeamLeaderboard } from '../../src/services/homeService';
import type { LeaderboardEntryExtended, LeaderboardPeriod, TeamLeaderboardEntry } from '../../src/types/home';

type Mode = 'siswa' | 'tim';

const PERIODE: { key: LeaderboardPeriod; label: string }[] = [
  { key: 'minggu', label: 'Minggu ini' },
  { key: 'bulan', label: 'Bulan ini' },
];

const WARNA_TIM: Record<TeamLeaderboardEntry['id'], string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

const WARNA_PODIUM = [Palette.tileB, Palette.tileA, Palette.tileC];
const TINGGI_PODIUM = [104, 80, 62];

/** Perubahan posisi dibanding periode sebelumnya. */
function Delta({ nilai = 0 }: { nilai?: number }) {
  if (!nilai) return <Text style={styles.deltaFlat}>–</Text>;
  const naik = nilai > 0;
  return (
    <Text style={[styles.delta, { color: naik ? Colors.success : Colors.danger }]}>
      {naik ? '▲' : '▼'}
      {Math.abs(nilai)}
    </Text>
  );
}

export default function PeringkatScreen() {
  const router = useRouter();
  const { akun } = useAuth();
  const [mode, setMode] = useState<Mode>('siswa');
  const [periode, setPeriode] = useState<LeaderboardPeriod>('minggu');
  const [siswa, setSiswa] = useState<LeaderboardEntryExtended[]>([]);
  const [tim, setTim] = useState<TeamLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const muat = useCallback(async () => {
    const [s, t] = await Promise.all([
      getLeaderboard(periode, 'kelas'),
      getTeamLeaderboard(periode, akun?.tim),
    ]);
    setSiswa(s);
    setTim(t);
    setLoading(false);
  }, [periode, akun?.tim]);

  useFocusEffect(
    useCallback(() => {
      muat();
    }, [muat]),
  );

  const gantiPeriode = (p: LeaderboardPeriod) => {
    if (p === periode) return;
    setLoading(true);
    setPeriode(p);
  };

  // Baris milik siswa sendiri memakai nama akun
  const daftarSiswa = useMemo(
    () => siswa.map((e) => (e.isCurrentUser && akun ? { ...e, name: akun.nama } : e)),
    [siswa, akun],
  );
  const saya = daftarSiswa.find((e) => e.isCurrentUser) ?? null;
  const diAtasSaya = saya ? daftarSiswa.find((e) => e.rank === saya.rank - 1) : null;

  const timSaya = tim.find((t) => t.isMine) ?? null;
  const rankTimSaya = timSaya ? tim.indexOf(timSaya) + 1 : 0;
  const timDiAtas = rankTimSaya > 1 ? tim[rankTimSaya - 2] : null;

  // podium tampil 2 · 1 · 3
  const podium = [daftarSiswa[1], daftarSiswa[0], daftarSiswa[2]].filter(Boolean) as LeaderboardEntryExtended[];
  const sisa = daftarSiswa.slice(3);

  if (!akun?.kelas) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.content}>
          <Text style={styles.title}>Peringkat</Text>
          <View style={styles.noClass}>
            <Text style={styles.noClassTitle}>Peringkat muncul setelah gabung kelas</Text>
            <Text style={styles.noClassBody}>
              Pindai QR kelas dari gurumu. Setelah itu kamu bersaing dengan teman sekelas di sini.
            </Text>
            <Pressable onPress={() => router.push('/kelas/gabung' as never)} hitSlop={8}>
              <Text style={styles.noClassLink}>Gabung kelas →</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const bar =
    mode === 'siswa' && saya
      ? {
          rank: saya.rank,
          teks:
            diAtasSaya != null
              ? `Kamu · ${diAtasSaya.points - saya.points} poin lagi untuk menyusul #${diAtasSaya.rank}`
              : 'Kamu di puncak kelas. Pertahankan!',
          poin: saya.points,
        }
      : mode === 'tim' && timSaya
        ? {
            rank: rankTimSaya,
            teks:
              timDiAtas != null
                ? `Tim ${timSaya.name} · ${timDiAtas.points - timSaya.points} poin lagi untuk menyusul ${timDiAtas.name}`
                : `Tim ${timSaya.name} memimpin kelas`,
            poin: timSaya.points,
          }
        : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await muat();
              setRefreshing(false);
            }}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.titleRow}>
          <Text style={styles.title}>Peringkat</Text>
          <Text style={styles.kelas}>{akun.kelas.nama}</Text>
        </View>

        {/* Siswa | Tim */}
        <View style={styles.segment}>
          {(['siswa', 'tim'] as Mode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[styles.segmentBtn, mode === m && styles.segmentBtnActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === m }}
            >
              <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
                {m === 'siswa' ? 'Siswa' : 'Tim'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Periode */}
        <View style={styles.chips}>
          {PERIODE.map((p) => (
            <Pressable
              key={p.key}
              onPress={() => gantiPeriode(p.key)}
              style={[styles.chip, periode === p.key && styles.chipActive]}
            >
              <Text style={[styles.chipText, periode === p.key && styles.chipTextActive]}>{p.label}</Text>
            </Pressable>
          ))}
        </View>

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={Colors.primary} />
          </View>
        ) : mode === 'siswa' ? (
          <>
            <View style={styles.podiumRow}>
              {podium.map((e) => (
                <View key={e.id} style={styles.podiumCol}>
                  {e.isCurrentUser ? <Text style={styles.youTag}>Kamu</Text> : null}
                  <MaskotAvatar nama={e.name} size={e.rank === 1 ? 52 : 44} />
                  <Text style={styles.podiumName} numberOfLines={1}>
                    {e.name.split(' ')[0]}
                  </Text>
                  <Text style={styles.podiumPoints}>{e.points} poin</Text>
                  <Petak
                    color={WARNA_PODIUM[e.rank - 1]}
                    radius={14}
                    depth={6}
                    style={[styles.podiumBlock, { height: TINGGI_PODIUM[e.rank - 1] }]}
                  >
                    <Text style={styles.podiumRank}>{e.rank}</Text>
                  </Petak>
                </View>
              ))}
            </View>

            <View>
              {sisa.map((e) => (
                <View key={e.id} style={[styles.row, e.isCurrentUser && styles.rowMine]}>
                  <Text style={styles.rank}>{e.rank}</Text>
                  <MaskotAvatar nama={e.name} size={34} />
                  <Text style={styles.name} numberOfLines={1}>
                    {e.name}
                  </Text>
                  <Delta nilai={e.rankDelta} />
                  <Text style={styles.points}>{e.points}</Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <View>
            {/* Status tim saya / CTA gabung tim */}
            <Pressable
              onPress={() => router.push('/tim' as never)}
              style={({ pressed }) => [
                styles.myTeamBanner,
                !timSaya && styles.myTeamBannerEmpty,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
            >
              {timSaya ? (
                <>
                  <Petak color={WARNA_TIM[timSaya.id]} radius={9} depth={3} style={styles.teamTile}>
                    <Text style={styles.teamLetter}>{timSaya.id}</Text>
                  </Petak>
                  <View style={styles.teamBody}>
                    <Text style={styles.myTeamLabel}>Timmu</Text>
                    <Text style={styles.name}>Tim {timSaya.name}</Text>
                    <Text style={styles.teamMeta}>Lihat anggota atau pindah tim</Text>
                  </View>
                  <Text style={styles.myTeamAction}>Detail →</Text>
                </>
              ) : (
                <>
                  <View style={styles.teamBody}>
                    <Text style={styles.myTeamLabel}>Belum punya tim</Text>
                    <Text style={styles.name}>Gabung ke tim kelasmu</Text>
                    <Text style={styles.teamMeta}>Pilih salah satu tim di bawah untuk Rebut Sawah.</Text>
                  </View>
                  <Text style={styles.myTeamAction}>Pilih →</Text>
                </>
              )}
            </Pressable>

            <Text style={styles.teamNote}>
              Poin tim = total panen di sesi Rebut Sawah {periode === 'minggu' ? 'minggu' : 'bulan'} ini.
            </Text>
            {tim.map((t, i) => (
              <Pressable
                key={t.id}
                onPress={() =>
                  router.push((t.isMine ? '/tim' : `/tim?pilih=${t.id}`) as never)
                }
                style={({ pressed }) => [styles.row, t.isMine && styles.rowMine, pressed && styles.pressed]}
              >
                <Text style={styles.rank}>{i + 1}</Text>
                <Petak color={WARNA_TIM[t.id]} radius={9} depth={3} style={styles.teamTile}>
                  <Text style={styles.teamLetter}>{t.id}</Text>
                </Petak>
                <View style={styles.teamBody}>
                  <Text style={styles.name}>{t.name}</Text>
                  <Text style={styles.teamMeta}>
                    {t.members} anggota{t.isMine ? ' · timmu' : ''}
                  </Text>
                </View>
                <Delta nilai={t.rankDelta} />
                <Text style={styles.points}>{t.points}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bar posisiku: selalu terlihat */}
      {!loading && bar ? (
        <Pressable
          disabled={mode !== 'tim'}
          onPress={() => router.push('/tim' as never)}
          style={styles.barWrap}
        >
          <Petak color={Palette.accent} radius={16} depth={5} striped={false} style={styles.bar}>
            <Text style={styles.barRank}>#{bar.rank}</Text>
            <Text style={styles.barText} numberOfLines={2}>
              {bar.teks}
            </Text>
            <Text style={styles.barPoin}>{bar.poin}</Text>
          </Petak>
        </Pressable>
      ) : !loading && mode === 'tim' && !timSaya ? (
        <Pressable onPress={() => router.push('/tim' as never)} style={styles.barWrap}>
          <Petak color={Palette.accent} radius={16} depth={5} striped={false} style={styles.bar}>
            <Text style={styles.barText} numberOfLines={2}>
              Kamu belum tergabung di tim mana pun. Ketuk untuk gabung tim!
            </Text>
            <Text style={styles.barRank}>→</Text>
          </Petak>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: 110,
    gap: Spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  kelas: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  segmentBtnActive: {
    backgroundColor: Colors.surfaceMuted,
  },
  segmentText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textMuted,
  },
  segmentTextActive: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textPrimary,
  },
  chips: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  chipActive: {
    backgroundColor: Colors.textPrimary,
    borderColor: Colors.textPrimary,
  },
  chipText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: INK,
  },
  loading: {
    paddingVertical: Spacing.xxxl,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
  },
  youTag: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.primary,
    marginBottom: 6,
  },
  podiumName: {
    marginTop: 8,
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  podiumPoints: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 10,
  },
  podiumBlock: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingTop: 10,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  podiumRank: {
    fontFamily: Fonts.display,
    fontSize: 34,
    color: INK,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 12,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  rowMine: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
    borderBottomColor: 'transparent',
  },
  rank: {
    width: 20,
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  name: {
    flex: 1,
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  delta: {
    width: 30,
    textAlign: 'right',
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
  },
  deltaFlat: {
    width: 30,
    textAlign: 'right',
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.textMuted,
  },
  points: {
    width: 54,
    textAlign: 'right',
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  teamNote: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  teamTile: {
    width: 34,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamLetter: {
    fontFamily: Fonts.display,
    fontSize: 17,
    color: INK,
  },
  teamBody: {
    flex: 1,
  },
  teamMeta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  myTeamBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  myTeamBannerEmpty: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  myTeamLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.primary,
  },
  myTeamAction: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
  barWrap: {
    position: 'absolute',
    left: Spacing.xl,
    right: Spacing.xl,
    bottom: Spacing.md,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
  },
  barRank: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: INK,
  },
  barText: {
    flex: 1,
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    lineHeight: 18,
    color: INK,
  },
  barPoin: {
    fontFamily: Fonts.display,
    fontSize: 20,
    color: INK,
  },
  noClass: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xl,
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  noClassTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  noClassBody: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  noClassLink: {
    marginTop: Spacing.xs,
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
});
