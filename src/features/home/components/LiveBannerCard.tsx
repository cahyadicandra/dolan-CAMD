import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Petak } from '../../../components/ui/Petak';
import { Colors, Fonts, Palette, Radius, Spacing } from '../../../constants/theme';
import { LiveSession } from '../../../types';

interface LiveBannerCardProps {
  session: LiveSession | null;
  onJoinPress: () => void;
  onPracticePress?: () => void;
}

/** Sesi yang sedang dibuka guru, tampil sebagai petak besar seperti ubin di papan smartboard. */
export function LiveBannerCard({ session, onJoinPress, onPracticePress }: LiveBannerCardProps) {
  const [pulse] = useState(() => new Animated.Value(1));

  const sessionId = session?.id ?? null;

  useEffect(() => {
    if (!sessionId) return;
    pulse.setValue(1);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.3, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
      pulse.setValue(1);
    };
  }, [pulse, sessionId]);

  if (!session) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Belum ada sesi dibuka</Text>
        <Text style={styles.emptyBody}>
          Kalau guru membuka ruang di smartboard, sesinya muncul di sini.
        </Text>
        {onPracticePress ? (
          <Pressable onPress={onPracticePress} hitSlop={8}>
            <Text style={styles.emptyLink}>Latihan mandiri dulu →</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <Pressable onPress={onJoinPress} style={({ pressed }) => pressed && styles.pressed}>
      <Petak color={Palette.tileB} radius={22} depth={6} style={styles.tile}>
        <View style={styles.topRow}>
          <View style={styles.liveTag}>
            <Animated.View style={[styles.liveDot, { opacity: pulse }]} />
            <Text style={styles.liveText}>Live di kelasmu</Text>
          </View>
          <Text style={styles.count}>
            {session.joinedCount === 0 ? 'Siap diikuti' : `${session.joinedCount} di lobi`}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {session.title}
        </Text>
        <Text style={styles.meta}>
          {session.teacherName} · {session.subject}
        </Text>

        <View style={styles.footer}>
          <View>
            <Text style={styles.codeLabel}>Kode ruang</Text>
            <Text style={styles.code}>{session.roomCode}</Text>
          </View>
          <View style={styles.joinBtn}>
            <Text style={styles.joinText}>Gabung</Text>
            <Ionicons name="arrow-forward" size={16} color={Palette.text} />
          </View>
        </View>
      </Petak>
    </Pressable>
  );
}

const INK = Palette.ink;

const styles = StyleSheet.create({
  pressed: {
    transform: [{ translateY: 2 }],
  },
  tile: {
    padding: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: INK,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Palette.danger,
  },
  liveText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: Palette.text,
  },
  count: {
    fontFamily: Fonts.bodySemi,
    fontSize: 12,
    color: 'rgba(18, 15, 43, 0.7)',
  },
  title: {
    marginTop: Spacing.lg,
    fontFamily: Fonts.display,
    fontSize: 28,
    lineHeight: 30,
    letterSpacing: -0.8,
    color: INK,
  },
  meta: {
    marginTop: 6,
    fontFamily: Fonts.bodyMedium,
    fontSize: 13,
    color: 'rgba(18, 15, 43, 0.72)',
  },
  footer: {
    marginTop: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  codeLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: 'rgba(18, 15, 43, 0.6)',
  },
  code: {
    fontFamily: Fonts.display,
    fontSize: 26,
    letterSpacing: 2,
    color: INK,
  },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: INK,
    borderRadius: Radius.md,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  joinText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 15,
    color: Palette.text,
  },
  empty: {
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.borderStrong,
    padding: Spacing.xl,
    gap: 6,
  },
  emptyTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    color: Colors.textPrimary,
    letterSpacing: -0.4,
  },
  emptyBody: {
    fontFamily: Fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  emptyLink: {
    marginTop: Spacing.sm,
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
});
