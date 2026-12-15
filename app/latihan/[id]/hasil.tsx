import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Petak } from '../../../src/components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import { useAuth } from '../../../src/context/AuthContext';
import { formatDurasi, PILIHAN_KEYAKINAN, ringkasLatihan } from '../../../src/features/practice/mekanisme';
import { getModuleProgress, type PracticeResultSummary } from '../../../src/features/practice/practiceStorage';
import { kunciSebagaiArray } from '../../../src/utils/soal';

const WARNA_LEVEL = [Palette.tileC, Palette.tileA, Palette.tileB];

function sapaanSkor(skor: number) {
  if (skor >= 90) return 'Luar biasa';
  if (skor >= 75) return 'Bagus';
  if (skor >= 50) return 'Lumayan';
  return 'Ayo coba lagi';
}

export default function PracticeResultScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { akun } = useAuth();
  const [result, setResult] = useState<PracticeResultSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [fokus, setFokus] = useState<number | null>(null);
  const [semuaPembahasan, setSemuaPembahasan] = useState(false);

  useEffect(() => {
    if (!id) return;
    let aktif = true;
    getModuleProgress(id)
      .then((p) => {
        if (aktif) setResult(p?.lastResult ?? null);
      })
      .catch(() => {
        if (aktif) setResult(null);
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [id]);

  const ringkas = useMemo(() => (result?.jawaban ? ringkasLatihan(result.jawaban) : null), [result]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!result || !ringkas || !result.soal) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>Belum ada hasil latihan.</Text>
          <Pressable onPress={() => router.replace('/(tabs)/latihan')} hitSlop={8}>
            <Text style={styles.link}>Kembali ke latihan</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const soal = result.soal;
  const jawaban = result.jawaban ?? [];
  const salahIds = jawaban.filter((j) => !j.benar).map((j) => j.questionId);
  const nama = (akun?.nama ?? '').split(' ')[0];
  const nomorDetail = semuaPembahasan ? jawaban.map((j) => j.nomor) : fokus ? [fokus] : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hasil latihan</Text>
        <Pressable
          onPress={() => router.replace('/(tabs)/latihan')}
          hitSlop={10}
          style={styles.close}
          accessibilityLabel="Tutup"
        >
          <Ionicons name="close" size={22} color={Colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Skor */}
        <Petak color={Palette.tileA} radius={22} depth={6} style={styles.scoreTile}>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreValue}>{ringkas.skor}</Text>
          </View>
          <View style={styles.scoreBody}>
            <Text style={styles.scoreTitle}>
              {sapaanSkor(ringkas.skor)}
              {nama ? `, ${nama}` : ''}!
            </Text>
            <Text style={styles.scoreMeta}>
              {result.judul ?? 'Latihan'} · {ringkas.benar} dari {ringkas.total} benar
            </Text>
            <Text style={styles.scoreMeta}>
              {formatDurasi(ringkas.detik)} · +{ringkas.poin} poin
            </Text>
          </View>
        </Petak>

        {/* Per level berpikir */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Per level berpikir</Text>
          {ringkas.perLevel.map((c, i) => (
            <View key={c.grup} style={styles.levelRow}>
              <Text style={styles.levelLabel}>{c.grup}</Text>
              <View style={styles.levelTrack}>
                <View
                  style={[
                    styles.levelFill,
                    { width: `${Math.max(3, c.persen)}%`, backgroundColor: WARNA_LEVEL[i % WARNA_LEVEL.length] },
                  ]}
                />
              </View>
              <Text style={styles.levelPct}>{c.persen}%</Text>
            </View>
          ))}
        </View>

        {/* Insight keyakinan */}
        <View
          style={[
            styles.insight,
            {
              borderLeftColor:
                ringkas.insight.nada === 'waspada'
                  ? Colors.warning
                  : ringkas.insight.nada === 'semangat'
                    ? Colors.success
                    : Colors.primary,
            },
          ]}
        >
          <Ionicons
            name={ringkas.insight.nada === 'waspada' ? 'bulb-outline' : 'sparkles-outline'}
            size={18}
            color={
              ringkas.insight.nada === 'waspada'
                ? Colors.warning
                : ringkas.insight.nada === 'semangat'
                  ? Colors.success
                  : Colors.primary
            }
          />
          <Text style={styles.insightText}>{ringkas.insight.teks}</Text>
        </View>

        {/* Jawabanmu */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Jawabanmu</Text>
          <View style={styles.grid}>
            {jawaban.map((j) => {
              const aktif = fokus === j.nomor;
              return (
                <Pressable
                  key={j.nomor}
                  onPress={() => setFokus(aktif ? null : j.nomor)}
                  style={styles.cell}
                  accessibilityLabel={`Soal ${j.nomor}, ${j.benar ? 'benar' : 'salah'}`}
                >
                  <Petak
                    color={j.benar ? Palette.tileC : Palette.danger}
                    radius={12}
                    depth={4}
                    style={[styles.cellTile, aktif && styles.cellActive]}
                  >
                    <Text style={styles.cellText}>{j.nomor}</Text>
                    {j.keyakinan === 'yakin' && !j.benar ? <View style={styles.cellFlag} /> : null}
                  </Petak>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.gridHint}>Ketuk nomor untuk melihat pembahasannya. Titik = yakin tapi salah.</Text>
        </View>

        {/* Pembahasan terpilih / semua */}
        {nomorDetail.map((n) => {
          const j = jawaban.find((x) => x.nomor === n);
          const q = soal.find((s) => s.id === j?.questionId);
          if (!j || !q) return null;
          const kunci = kunciSebagaiArray(q.correctKey);
          const labelKunci =
            q.options.length > 0
              ? q.options
                  .filter((o) => kunci.includes(o.key))
                  .map((o) => `${o.key} · ${o.label}`)
                  .join(', ')
              : (j.kunciTeks ?? '-');
          const yakin = PILIHAN_KEYAKINAN.find((k) => k.value === j.keyakinan)?.label;
          return (
            <View key={n} style={styles.detail}>
              <Text style={styles.detailEyebrow}>
                Soal {n} · {q.levelBloom ?? 'C2'} · {yakin}
                {j.pakaiPetunjuk ? ' · pakai petunjuk' : ''}
              </Text>
              <Text style={styles.detailQ}>{q.question}</Text>
              <Text style={[styles.detailKey, { color: j.benar ? Colors.success : Colors.danger }]}>
                {j.benar ? 'Benar' : 'Salah'} · kunci {labelKunci}
              </Text>
              {q.explanation ? <Text style={styles.detailExplain}>{q.explanation}</Text> : null}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        {salahIds.length > 0 ? (
          <Pressable
            onPress={() =>
              router.replace({ pathname: `/latihan/${id}/main`, params: { retryIds: salahIds.join(',') } } as never)
            }
            style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
          >
            <Text style={styles.primaryText}>Ulangi {salahIds.length} soal yang salah</Text>
          </Pressable>
        ) : null}
        <View style={styles.footerRow}>
          <Pressable
            onPress={() => {
              setSemuaPembahasan((v) => !v);
              setFokus(null);
            }}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryText}>{semuaPembahasan ? 'Tutup pembahasan' : 'Lihat pembahasan'}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.replace('/(tabs)/peringkat')}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryText}>Peringkat</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  emptyText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  link: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  headerTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  close: {
    width: 40,
    height: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  scoreTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    padding: Spacing.xl,
  },
  scoreCircle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 6,
    borderColor: INK,
    backgroundColor: Palette.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontFamily: Fonts.display,
    fontSize: 32,
    color: INK,
  },
  scoreBody: {
    flex: 1,
    gap: 3,
  },
  scoreTitle: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 26,
    letterSpacing: -0.6,
    color: INK,
  },
  scoreMeta: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(18, 15, 43, 0.72)',
  },
  block: {
    gap: Spacing.md,
  },
  blockTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  levelLabel: {
    width: 48,
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  levelTrack: {
    flex: 1,
    height: 10,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  levelFill: {
    height: '100%',
    borderRadius: 4,
  },
  levelPct: {
    width: 40,
    textAlign: 'right',
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  insight: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingLeft: Spacing.md,
    borderLeftWidth: 3,
  },
  insightText: {
    flex: 1,
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  cell: {
    width: '18%',
    flexGrow: 1,
    maxWidth: '19%',
  },
  cellTile: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellActive: {
    borderWidth: 3,
    borderColor: Palette.text,
  },
  cellText: {
    fontFamily: Fonts.display,
    fontSize: 18,
    color: INK,
  },
  cellFlag: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: INK,
  },
  gridHint: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
  detail: {
    gap: 6,
    paddingVertical: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderStrong,
  },
  detailEyebrow: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  detailQ: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.textPrimary,
  },
  detailKey: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
  },
  detailExplain: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  footer: {
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  footerRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  primary: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  primaryText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 15,
    color: Colors.onPrimary,
  },
  secondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.lg,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
});
