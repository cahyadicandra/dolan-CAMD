import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Animated, BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaskotAvatar } from '../../src/components/ui/MaskotAvatar';
import { Eyebrow } from '../../src/components/ui/Typo';
import { USE_MOCK } from '../../src/config/env';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../src/constants/theme';
import { useArena } from '../../src/context/ArenaContext';
import { getBerandaData } from '../../src/services/homeService';

const NAMA_MODE: Record<string, string> = {
  speed_clash: 'Speed Clash',
  territory_grid: 'Territory Grid',
  coin_wager: 'Coin Wager',
};

const WARNA_TIM: Record<string, string> = {
  A: Palette.tileA,
  B: Palette.tileB,
  C: Palette.tileC,
  D: Palette.tileD,
};

export default function ArenaLobbyScreen() {
  const router = useRouter();
  const { room, me, players, leaveRoom } = useArena();
  const [pulse] = useState(() => new Animated.Value(1));
  const isRestOnly = room?.isRestOnly ?? !USE_MOCK;
  const [berlangsungLive, setBerlangsungLive] = useState(Boolean(room?.isSessionActive));

  useEffect(() => {
    if (!isRestOnly) return;
    let aktif = true;
    const rawCode = room?.code.replace(/\s+/g, '') ?? '';
    const cek = () => {
      getBerandaData()
        .then((b) => {
          if (!aktif) return;
          const ketemu = b.sesiBerlangsung.some(
            (s) => (room?.sesiId && s.id === room.sesiId) || (rawCode && s.kodeRoom === rawCode),
          );
          if (ketemu) setBerlangsungLive(true);
        })
        .catch(() => {});
    };
    cek();
    const id = setInterval(cek, 5000);
    return () => {
      aktif = false;
      clearInterval(id);
    };
  }, [isRestOnly, room?.code, room?.sesiId]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.3, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const handleConfirmExit = useCallback(() => {
    Alert.alert('Keluar dari ruang?', 'Kamu akan meninggalkan lobi sebelum permainan dimulai.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () => {
          leaveRoom();
          router.replace('/(tabs)');
        },
      },
    ]);
  }, [leaveRoom, router]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleConfirmExit();
      return true;
    });
    return () => sub.remove();
  }, [handleConfirmExit]);

  // Peserta dari server (sesi:pemain); minimal diri sendiri
  const participants = (players.length ? players : me ? [me] : []).map((p) => ({
    id: p.id,
    name: p.nickname,
    maskot: p.maskot,
    teamId: p.teamId,
    isMe: p.id === me?.id,
  }));
  const jumlah = room?.playerCount ?? participants.length;
  const mode = NAMA_MODE[room?.template ?? 'speed_clash'] ?? 'Speed Clash';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View>
          <Text style={styles.codeLabel}>Kode ruang</Text>
          <Text style={styles.code}>{room?.code ?? '— — —'}</Text>
        </View>
        <Pressable style={styles.exitButton} onPress={handleConfirmExit} hitSlop={8}>
          <Text style={styles.exitText}>Keluar</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Eyebrow>
            {mode} · {jumlah} siswa
          </Eyebrow>
          <Text style={styles.title}>{room?.title ?? 'Sesi kelas'}</Text>
          <Text style={styles.subtitle}>
            {room?.teacherName ?? 'Guru'} · {room?.chapter ?? ''}
          </Text>
        </View>

        <View style={styles.waiting}>
          <Animated.View style={[styles.waitingDot, { opacity: pulse }]} />
          <View style={styles.waitingBody}>
            <Text style={styles.waitingTitle}>
              {room?.isSessionActive || berlangsungLive
                ? 'Sesi sedang berlangsung di smartboard'
                : isRestOnly
                  ? 'Kamu sudah bergabung ke sesi'
                  : 'Menunggu guru menekan Mulai'}
            </Text>
            <Text style={styles.waitingSub}>
              {isRestOnly
                ? `Kamu tercatat sebagai peserta${me?.teamId ? ` (Tim ${me.teamId})` : ''}. Ikuti soal yang ditampilkan guru di layar smartboard.`
                : 'Soal pertama akan muncul di HP dan smartboard bersamaan.'}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Di lobi</Text>
          <Text style={styles.sectionCount}>{participants.length}</Text>
        </View>
        <View style={styles.grid}>
          {participants.map((p) => {
            const teamColor = p.teamId ? WARNA_TIM[p.teamId] : undefined;
            return (
              <View key={p.id} style={styles.person}>
                <View style={[styles.ring, p.isMe && styles.ringMe]}>
                  <MaskotAvatar maskot={p.maskot} nama={p.name} size={52} />
                </View>
                <Text numberOfLines={1} style={[styles.personName, p.isMe && styles.personNameMe]}>
                  {p.isMe ? 'Kamu' : p.name.split(' ')[0]}
                </Text>
                {p.teamId ? (
                  <View style={[styles.teamBadge, teamColor ? { borderColor: teamColor } : undefined]}>
                    <Text
                      numberOfLines={1}
                      style={[styles.teamBadgeText, teamColor ? { color: teamColor } : undefined]}
                    >
                      Tim {p.teamId}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Ionicons name="phone-portrait-outline" size={14} color={Colors.textMuted} />
        <Text style={styles.footerText}>Jangan tutup aplikasi selama permainan berlangsung.</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  codeLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  code: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: 2,
    color: Colors.primary,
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
  container: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  intro: {
    gap: 6,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 30,
    lineHeight: 33,
    letterSpacing: -0.8,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  waiting: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.borderStrong,
  },
  waitingDot: {
    marginTop: 5,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.success,
  },
  waitingBody: {
    flex: 1,
    gap: 4,
  },
  waitingTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  waitingSub: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
    marginBottom: -Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  sectionCount: {
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: Spacing.lg,
  },
  person: {
    width: '25%',
    alignItems: 'center',
    gap: 6,
  },
  ring: {
    padding: 3,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  ringMe: {
    borderColor: Colors.primary,
  },
  personName: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: Colors.textSecondary,
    maxWidth: 76,
  },
  personNameMe: {
    fontFamily: Fonts.bodyBold,
    color: Colors.primary,
  },
  teamBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    backgroundColor: Colors.surface,
  },
  teamBadgeText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
  },
  footerText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.textMuted,
  },
});
