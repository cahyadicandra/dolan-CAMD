import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaskotAvatar } from '../../../src/components/ui/MaskotAvatar';
import { Petak } from '../../../src/components/ui/Petak';
import { Eyebrow } from '../../../src/components/ui/Typo';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../src/constants/theme';
import { useAuth } from '../../../src/context/AuthContext';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { getTeamById, getTeamMembersWithUser } from '../../../src/data/teams';

const ATURAN = [
  ['Pilih petak', 'Kapten memilih petak kosong yang bersebelahan dengan sawah tim (bertanda oranye).'],
  ['Diskusi', 'Semua anggota memberi saran jawaban, kapten mengirim jawaban tim.'],
  ['Panen', 'Jawaban benar merebut petak. Lumbung di tengah bernilai 500.'],
] as const;

export default function TerritoryLobbyScreen() {
  const router = useRouter();
  const { akun } = useAuth();
  const { teams, myTeamId, mockRole, setMockRole, resetGame } = useTerritory();

  const myTeam = teams.find((t) => t.id === myTeamId) || teams[0];
  const otherTeams = teams.filter((t) => t.id !== myTeamId);
  const classTeam = getTeamById(myTeam.id);
  const members = classTeam
    ? getTeamMembersWithUser(classTeam, akun ? { nama: akun.nama, tim: myTeam.id } : null).slice(0, 5)
    : [];

  const handleStartGame = () => {
    resetGame();
    router.replace('/arena/territory/pick');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Pressable onPress={() => router.replace('/arena/join')} hitSlop={8} style={styles.exitButton}>
          <Text style={styles.exitText}>Keluar</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Eyebrow>Territory Grid · mode tim</Eyebrow>
          <Text style={styles.title}>Rebut Sawah</Text>
        </View>

        {/* Tim saya */}
        <View style={styles.teamRow}>
          <Petak color={myTeam.color} radius={16} depth={5} style={styles.teamTile}>
            <Text style={styles.teamTileLetter}>{myTeam.id}</Text>
          </Petak>
          <View style={styles.teamBody}>
            <Text style={styles.teamLabel}>Timmu</Text>
            <Text style={styles.teamName}>{myTeam.name}</Text>
            <Text style={styles.teamMeta}>{members.length} petani</Text>
          </View>
          <Pressable onPress={() => router.push('/tim?ganti=1' as never)} hitSlop={8}>
            <Text style={styles.changeTeamLink}>Ganti</Text>
          </Pressable>
        </View>

        <View>
          {members.map((p, i) => {
            const saya = !!p.isMe;
            return (
              <View key={p.id} style={[styles.member, i < members.length - 1 && styles.divider]}>
                <MaskotAvatar nama={p.nama} size={34} />
                <Text style={[styles.memberName, saya && styles.memberNameMe]} numberOfLines={1}>
                  {p.nama}
                  {saya ? ' · kamu' : ''}
                </Text>
                {p.isCaptain ? <Text style={styles.captain}>Kapten</Text> : null}
              </View>
            );
          })}
        </View>

        {/* Tim lawan */}
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Lawan</Text>
          <View style={styles.rivals}>
            {otherTeams.map((t) => (
              <View key={t.id} style={styles.rival}>
                <Petak color={t.color} radius={9} depth={3} style={styles.rivalTile}>
                  <Text style={styles.rivalLetter}>{t.id}</Text>
                </Petak>
                <Text style={styles.rivalName}>{t.name.replace(/^Tim /, '')}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Aturan */}
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Cara main</Text>
          {ATURAN.map(([judul, isi], i) => (
            <View key={judul} style={styles.rule}>
              <Text style={styles.ruleNo}>{i + 1}</Text>
              <Text style={styles.ruleText}>
                <Text style={styles.ruleTitle}>{judul}. </Text>
                {isi}
              </Text>
            </View>
          ))}
        </View>

        {/* Simulasi peran (mode mock) */}
        <View style={styles.block}>
          <Text style={styles.blockLabel}>Simulasi peran</Text>
          <View style={styles.segment}>
            {(['captain', 'member'] as const).map((r) => (
              <Pressable
                key={r}
                onPress={() => setMockRole(r)}
                style={[styles.segmentBtn, mockRole === r && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, mockRole === r && styles.segmentTextActive]}>
                  {r === 'captain' ? 'Kapten' : 'Anggota'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
          onPress={handleStartGame}
        >
          <Text style={styles.startButtonText}>Mulai musim tanam</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.arenaBg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  exitButton: {
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  exitText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  intro: {
    gap: 6,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 38,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: Colors.textPrimary,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  teamTile: {
    width: 72,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamTileLetter: {
    fontFamily: Fonts.display,
    fontSize: 38,
    color: Palette.ink,
  },
  teamBody: {
    flex: 1,
  },
  teamLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  teamName: {
    fontFamily: Fonts.display,
    fontSize: 26,
    letterSpacing: -0.6,
    color: Colors.textPrimary,
  },
  teamMeta: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  changeTeamLink: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  member: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 10,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  memberName: {
    flex: 1,
    fontFamily: Fonts.bodySemi,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  memberNameMe: {
    color: Colors.primary,
  },
  captain: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Palette.tileBarn,
  },
  block: {
    gap: Spacing.md,
  },
  blockLabel: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  rivals: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
  rival: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rivalTile: {
    width: 28,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rivalLetter: {
    fontFamily: Fonts.display,
    fontSize: 14,
    color: Palette.ink,
  },
  rivalName: {
    fontFamily: Fonts.bodySemi,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  rule: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  ruleNo: {
    width: 18,
    fontFamily: Fonts.display,
    fontSize: 18,
    color: Colors.primary,
  },
  ruleText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  ruleTitle: {
    fontFamily: Fonts.bodyBold,
    color: Colors.textPrimary,
  },
  segment: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: 3,
  },
  segmentBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9,
  },
  segmentBtnActive: {
    backgroundColor: Colors.surfaceMuted,
  },
  segmentText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textMuted,
  },
  segmentTextActive: {
    color: Colors.textPrimary,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  startButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  pressed: {
    transform: [{ translateY: 2 }],
  },
  startButtonText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 16,
    color: Colors.onPrimary,
  },
});
