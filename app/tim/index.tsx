import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaskotAvatar } from '../../src/components/ui/MaskotAvatar';
import { Petak } from '../../src/components/ui/Petak';
import { Tombol } from '../../src/components/ui/Tombol';
import { Eyebrow } from '../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { useAuth } from '../../src/context/AuthContext';
import { CLASS_TEAMS, getTeamById, getTeamMembersWithUser } from '../../src/data/teams';
import type { TimId } from '../../src/types/api';

const VALID_TIM: TimId[] = ['A', 'B', 'C', 'D'];

function parseTimParam(val?: string): TimId | null {
  const upper = val?.toUpperCase() as TimId | undefined;
  return upper && VALID_TIM.includes(upper) ? upper : null;
}

/**
 * Halaman Tim kelas: melihat tim sendiri & daftar anggota,
 * atau memilih/bergabung ke salah satu tim (A–D) untuk Rebut Sawah & Peringkat Tim.
 */
export default function TimScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ pilih?: string; ganti?: string }>();
  const { akun, gabungTim, keluarTim } = useAuth();

  const kelas = akun?.kelas ?? null;
  const timSayaId = akun?.tim ?? null;
  const timSaya = useMemo(() => getTeamById(timSayaId), [timSayaId]);

  const initialPick = parseTimParam(params.pilih);
  const [ganti, setGanti] = useState(params.ganti === '1' || (!!initialPick && initialPick !== timSayaId));
  const [pilihan, setPilihan] = useState<TimId | null>(initialPick ?? timSayaId ?? 'A');
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const peringkatTim = useMemo(() => {
    const urut = [...CLASS_TEAMS].sort((a, b) => b.poinMingguIni - a.poinMingguIni);
    const map = new Map<TimId, number>();
    urut.forEach((t, i) => map.set(t.id, i + 1));
    return map;
  }, []);

  const timDipilih = useMemo(() => getTeamById(pilihan), [pilihan]);

  const simpanPilihan = async () => {
    if (!pilihan) return;
    setLoading(true);
    setGalat(null);
    try {
      await gabungTim(pilihan);
      setGanti(false);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal bergabung ke tim.');
    } finally {
      setLoading(false);
    }
  };

  const konfirmasiKeluarTim = () => {
    if (!timSaya) return;
    Alert.alert(
      `Keluar dari Tim ${timSaya.nama}?`,
      'Kamu bisa bergabung lagi ke tim mana pun di kelas ini kapan saja.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar tim',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await keluarTim();
              setGanti(false);
              setPilihan('A');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  // Belum gabung kelas
  if (!kelas) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </Pressable>
        </View>
        <View style={styles.content}>
          <View style={styles.heading}>
            <Eyebrow>Tim kelas</Eyebrow>
            <Text style={styles.title}>Gabung kelas dulu.</Text>
            <Text style={styles.body}>
              Tim dibentuk di dalam kelasmu untuk mode Rebut Sawah dan peringkat tim. Pindai QR kelas dari gurumu terlebih dahulu.
            </Text>
          </View>
          <Tombol label="Gabung kelas" onPress={() => router.push('/kelas/gabung' as never)} />
        </View>
      </SafeAreaView>
    );
  }

  const tampilDetail = !!timSaya && !ganti;
  const anggotaTimSaya = timSaya ? getTeamMembersWithUser(timSaya, akun) : [];
  const timLain = timSaya ? CLASS_TEAMS.filter((t) => t.id !== timSaya.id) : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (ganti && timSaya ? setGanti(false) : router.back())}
          hitSlop={10}
          style={styles.iconBtn}
          accessibilityLabel="Kembali"
        >
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.kelasPill}>{kelas.nama}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {tampilDetail && timSaya ? (
          <>
            <View style={styles.heading}>
              <Eyebrow>Tim aktifmu</Eyebrow>
              <Text style={styles.title}>Tim {timSaya.nama}</Text>
            </View>

            {/* Kartu utama tim */}
            <Petak color={timSaya.warna} radius={22} depth={6} style={styles.heroCard}>
              <View style={styles.heroTop}>
                <View style={styles.heroLetterWrap}>
                  <Text style={styles.heroLetter}>{timSaya.id}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={styles.heroEyebrow}>
                    {kelas.nama} · {kelas.sekolah.nama}
                  </Text>
                  <Text style={styles.heroName}>Tim {timSaya.nama}</Text>
                </View>
              </View>
              <Text style={styles.heroMotto}>{timSaya.semboyan}</Text>
              <View style={styles.heroStats}>
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatVal}>#{peringkatTim.get(timSaya.id) ?? '-'}</Text>
                  <Text style={styles.heroStatLbl}>peringkat</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatVal}>{timSaya.poinMingguIni}</Text>
                  <Text style={styles.heroStatLbl}>poin minggu ini</Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStat}>
                  <Text style={styles.heroStatVal}>
                    {anggotaTimSaya.length}/{timSaya.kapasitas}
                  </Text>
                  <Text style={styles.heroStatLbl}>anggota</Text>
                </View>
              </View>
            </Petak>

            {/* Daftar anggota tim */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Anggota tim ({anggotaTimSaya.length})</Text>
              <View>
                {anggotaTimSaya.map((m, i) => (
                  <View
                    key={m.id}
                    style={[
                      styles.memberRow,
                      m.isMe && styles.memberRowMe,
                      i < anggotaTimSaya.length - 1 && !m.isMe && styles.rowDivider,
                    ]}
                  >
                    <MaskotAvatar nama={m.nama} size={34} />
                    <View style={styles.flex}>
                      <Text style={[styles.memberName, m.isMe && styles.memberNameMe]} numberOfLines={1}>
                        {m.nama}
                        {m.isMe ? ' · kamu' : ''}
                      </Text>
                      {m.isCaptain ? <Text style={styles.captainTag}>Kapten tim</Text> : null}
                    </View>
                    <Text style={styles.memberPoints}>{m.poinMingguIni}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Tim lain di kelas */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tim lain di {kelas.nama}</Text>
              <View>
                {timLain.map((t, i) => (
                  <Pressable
                    key={t.id}
                    onPress={() => {
                      setPilihan(t.id);
                      setGanti(true);
                    }}
                    style={({ pressed }) => [
                      styles.otherRow,
                      i < timLain.length - 1 && styles.rowDivider,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Petak color={t.warna} radius={9} depth={3} style={styles.miniTile}>
                      <Text style={styles.miniLetter}>{t.id}</Text>
                    </Petak>
                    <View style={styles.flex}>
                      <Text style={styles.otherName}>Tim {t.nama}</Text>
                      <Text style={styles.otherMeta}>
                        {t.anggota.length}/{t.kapasitas} anggota · #{peringkatTim.get(t.id)} di kelas
                      </Text>
                    </View>
                    <Text style={styles.otherPoints}>{t.poinMingguIni}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Aksi */}
            <View style={styles.actions}>
              <Tombol
                label="Pindah tim"
                varian="garis"
                onPress={() => {
                  setPilihan(timSaya.id);
                  setGanti(true);
                }}
              />
              <Pressable onPress={konfirmasiKeluarTim} hitSlop={8} style={styles.leaveBtn}>
                <Text style={styles.leaveText}>Keluar dari tim</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <View style={styles.heading}>
              <Eyebrow>{timSaya ? 'Pindah tim' : 'Gabung tim'}</Eyebrow>
              <Text style={styles.title}>{timSaya ? 'Pilih tim barumu.' : 'Pilih tim di kelasmu.'}</Text>
              <Text style={styles.body}>
                Tim dipakai saat bermain Rebut Sawah dan menentukan klasemen tim kelas {kelas.nama}. Ketuk tim untuk melihat anggotanya.
              </Text>
            </View>

            <View style={styles.teamList}>
              {CLASS_TEAMS.map((t) => {
                const selected = pilihan === t.id;
                const isMine = timSayaId === t.id;
                const members = getTeamMembersWithUser(t, akun);
                const captain = members.find((m) => m.isCaptain);

                return (
                  <Pressable
                    key={t.id}
                    onPress={() => {
                      setPilihan(t.id);
                      setGalat(null);
                    }}
                    style={({ pressed }) => [
                      styles.teamCard,
                      selected && { borderColor: t.warna, backgroundColor: Colors.surfaceMuted },
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <View style={styles.teamCardTop}>
                      <Petak color={t.warna} radius={12} depth={4} style={styles.cardTile}>
                        <Text style={styles.cardLetter}>{t.id}</Text>
                      </Petak>
                      <View style={styles.flex}>
                        <View style={styles.cardTitleRow}>
                          <Text style={styles.cardName}>Tim {t.nama}</Text>
                          {isMine ? (
                            <View style={styles.mineBadge}>
                              <Text style={styles.mineBadgeText}>Timmu</Text>
                            </View>
                          ) : null}
                        </View>
                        <Text style={styles.cardMeta}>
                          {members.length}/{t.kapasitas} anggota · #{peringkatTim.get(t.id)} ({t.poinMingguIni} poin)
                        </Text>
                      </View>
                      <Ionicons
                        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={selected ? t.warna : Colors.textMuted}
                      />
                    </View>

                    <Text style={styles.cardMotto}>{t.semboyan}</Text>

                    {selected ? (
                      <View style={styles.previewBox}>
                        <Text style={styles.previewLabel}>
                          Kapten: <Text style={styles.previewStrong}>{captain?.nama ?? '-'}</Text>
                        </Text>
                        <View style={styles.previewChips}>
                          {members.slice(0, 5).map((m) => (
                            <View key={m.id} style={[styles.memberChip, m.isMe && styles.memberChipMe]}>
                              <Text style={[styles.memberChipText, m.isMe && styles.memberChipTextMe]}>
                                {m.nama.split(' ')[0]}
                                {m.isMe ? ' (kamu)' : ''}
                              </Text>
                            </View>
                          ))}
                          {members.length > 5 ? (
                            <View style={styles.memberChip}>
                              <Text style={styles.memberChipText}>+{members.length - 5} lainnya</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            {galat ? <Text style={styles.error}>{galat}</Text> : null}

            <View style={styles.actions}>
              <Tombol
                label={
                  timDipilih
                    ? timSaya
                      ? timDipilih.id === timSaya.id
                        ? `Sudah di Tim ${timDipilih.nama}`
                        : `Pindah ke Tim ${timDipilih.nama}`
                      : `Gabung Tim ${timDipilih.nama}`
                    : 'Pilih tim'
                }
                onPress={simpanPilihan}
                disabled={!timDipilih || timDipilih.id === timSayaId}
                loading={loading}
              />
              {ganti && timSaya ? (
                <Tombol label="Batal" varian="garis" onPress={() => setGanti(false)} />
              ) : null}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kelasPill: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.textSecondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  heading: {
    gap: Spacing.xs,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 37,
    letterSpacing: -1,
    color: Colors.textPrimary,
  },
  body: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  heroCard: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  heroLetterWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(18, 15, 43, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLetter: {
    fontFamily: Fonts.display,
    fontSize: 28,
    color: INK,
  },
  heroEyebrow: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(18, 15, 43, 0.65)',
  },
  heroName: {
    fontFamily: Fonts.display,
    fontSize: 28,
    lineHeight: 30,
    letterSpacing: -0.6,
    color: INK,
  },
  heroMotto: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(18, 15, 43, 0.78)',
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(18, 15, 43, 0.2)',
  },
  heroStat: {
    flex: 1,
  },
  heroStatVal: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: INK,
  },
  heroStatLbl: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: 'rgba(18, 15, 43, 0.68)',
  },
  heroStatDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: 'rgba(18, 15, 43, 0.2)',
    marginHorizontal: Spacing.sm,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 11,
    paddingHorizontal: Spacing.sm,
  },
  memberRowMe: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  memberName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  memberNameMe: {
    color: Colors.primary,
  },
  captainTag: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Palette.tileBarn,
    marginTop: 1,
  },
  memberPoints: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  otherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 12,
  },
  miniTile: {
    width: 34,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLetter: {
    fontFamily: Fonts.display,
    fontSize: 16,
    color: INK,
  },
  otherName: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  otherMeta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  otherPoints: {
    fontFamily: Fonts.display,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  teamList: {
    gap: Spacing.md,
  },
  teamCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  teamCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  cardTile: {
    width: 44,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLetter: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: INK,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardName: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.3,
    color: Colors.textPrimary,
  },
  mineBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.pill,
  },
  mineBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.primary,
  },
  cardMeta: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  cardMotto: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  previewBox: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderStrong,
    gap: Spacing.xs,
  },
  previewLabel: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  previewStrong: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textPrimary,
  },
  previewChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  memberChip: {
    backgroundColor: Colors.background,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  memberChipMe: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  memberChipText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  memberChipTextMe: {
    color: Colors.primary,
    fontFamily: Fonts.bodyBold,
  },
  actions: {
    gap: Spacing.md,
  },
  leaveBtn: {
    alignSelf: 'center',
    paddingVertical: Spacing.xs,
  },
  leaveText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.danger,
  },
  error: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.danger,
  },
  pressed: {
    opacity: 0.85,
  },
});
