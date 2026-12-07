import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Radius, Spacing } from '../../src/constants/theme';
import { ProfileAvatar } from '../../src/features/profile/components/ProfileAvatar';
import {
  AVATAR_COLORS,
  CARD_ACCENT_COLORS,
  containsProfanity,
  EMOJI_OPTIONS,
  FRAME_OPTIONS,
  getBadges,
  getStudentProfile,
  SUBJECT_OPTIONS,
  updateStudentProfile,
  type AvatarMode,
  type EditableStudentProfile,
} from '../../src/services/profileService';
import type { BadgeItem } from '../../src/types/home';

export default function EditProfilScreen() {
  const router = useRouter();
  const [initial, setInitial] = useState<EditableStudentProfile | null>(null);
  const [badges, setBadges] = useState<BadgeItem[]>([]);

  const [avatarMode, setAvatarMode] = useState<AvatarMode>('initials');
  const [avatarColor, setAvatarColor] = useState<string>(AVATAR_COLORS[0]);
  const [avatarEmoji, setAvatarEmoji] = useState<string>(EMOJI_OPTIONS[0]);
  const [frameId, setFrameId] = useState('default');
  const [nickname, setNickname] = useState('');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [bio, setBio] = useState('');
  const [favoriteSubjects, setFavoriteSubjects] = useState<string[]>([]);
  const [cardAccentColor, setCardAccentColor] = useState<string>(
    CARD_ACCENT_COLORS[0],
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getStudentProfile(), getBadges()]).then(([prof, b]) => {
      setInitial(prof);
      setBadges(b);
      setAvatarMode(prof.avatarMode);
      setAvatarColor(prof.avatarColor);
      setAvatarEmoji(prof.avatarEmoji);
      setFrameId(prof.frameId);
      setNickname(prof.nickname);
      setFullName(prof.fullName);
      setClassName(prof.className);
      setSchoolName(prof.schoolName);
      setBio(prof.bio);
      setFavoriteSubjects(prof.favoriteSubjects);
      setCardAccentColor(prof.cardAccentColor);
    });
  }, []);

  const previewInitials = useMemo(() => {
    const parts = nickname.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DL';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }, [nickname]);

  const nicknameError = useMemo(() => {
    const trimmed = nickname.trim();
    if (trimmed.length < 3) return 'Nama panggilan minimal 3 karakter.';
    if (trimmed.length > 15) return 'Nama panggilan maksimal 15 karakter.';
    if (containsProfanity(trimmed)) return 'Gunakan kata yang sopan.';
    return null;
  }, [nickname]);

  const textError = useMemo(() => {
    if (containsProfanity(fullName) || containsProfanity(bio)) {
      return 'Gunakan kata yang sopan pada nama lengkap dan bio.';
    }
    return null;
  }, [fullName, bio]);

  const hasChanges = useMemo(() => {
    if (!initial) return false;
    const favA = [...favoriteSubjects].sort().join('|');
    const favB = [...initial.favoriteSubjects].sort().join('|');
    return (
      avatarMode !== initial.avatarMode ||
      avatarColor !== initial.avatarColor ||
      avatarEmoji !== initial.avatarEmoji ||
      frameId !== initial.frameId ||
      nickname.trim() !== initial.nickname.trim() ||
      fullName.trim() !== initial.fullName.trim() ||
      bio.trim() !== initial.bio.trim() ||
      cardAccentColor !== initial.cardAccentColor ||
      favA !== favB
    );
  }, [
    avatarColor,
    avatarEmoji,
    avatarMode,
    bio,
    cardAccentColor,
    favoriteSubjects,
    frameId,
    fullName,
    initial,
    nickname,
  ]);

  const canSave = hasChanges && !nicknameError && !textError && !saving;

  const handleClose = useCallback(() => {
    if (!hasChanges) {
      router.back();
      return;
    }
    Alert.alert(
      'Buang perubahan?',
      'Perubahan profil yang belum disimpan akan hilang.',
      [
        { text: 'Lanjut edit', style: 'cancel' },
        { text: 'Buang', style: 'destructive', onPress: () => router.back() },
      ],
    );
  }, [hasChanges, router]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!hasChanges) return false;
      handleClose();
      return true;
    });
    return () => sub.remove();
  }, [hasChanges, handleClose]);

  const handleToggleSubject = (subject: string) => {
    setFavoriteSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject],
    );
  };

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await updateStudentProfile({
        avatarMode,
        avatarColor,
        avatarEmoji,
        frameId,
        nickname: nickname.trim(),
        fullName: fullName.trim(),
        bio: bio.trim(),
        favoriteSubjects,
        cardAccentColor,
      });
      Alert.alert('Berhasil', 'Profil diperbarui.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert(
        'Gagal menyimpan',
        err instanceof Error ? err.message : 'Coba lagi beberapa saat.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <Pressable onPress={handleClose} style={styles.iconBtn}>
          <Ionicons name="close" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Ubah profil</Text>
        <Pressable
          disabled={!canSave}
          onPress={handleSave}
          style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
        >
          <Text
            style={[styles.saveBtnText, !canSave && styles.saveBtnTextDisabled]}
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Preview Langsung */}
        <View style={styles.previewCard}>
          <View
            style={[styles.previewStrip, { backgroundColor: cardAccentColor }]}
          />
          <ProfileAvatar
            initials={previewInitials}
            avatarMode={avatarMode}
            avatarColor={avatarColor}
            avatarEmoji={avatarEmoji}
            frameId={frameId}
            size={80}
          />
          <Text style={styles.previewName}>
            {nickname.trim() || 'Nama Panggilan'}
          </Text>
        </View>

        {/* Pilih Mode Avatar */}
        <View style={styles.section}>
          <Text style={styles.label}>Avatar</Text>
          <View style={styles.modeRow}>
            <Pressable
              onPress={() => setAvatarMode('initials')}
              style={[
                styles.modeBtn,
                avatarMode === 'initials' && styles.modeBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  avatarMode === 'initials' && styles.modeBtnTextActive,
                ]}
              >
                Inisial + Warna
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setAvatarMode('emoji')}
              style={[
                styles.modeBtn,
                avatarMode === 'emoji' && styles.modeBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  avatarMode === 'emoji' && styles.modeBtnTextActive,
                ]}
              >
                Emoji
              </Text>
            </Pressable>
          </View>

          {avatarMode === 'initials' ? (
            <View style={styles.colorGrid}>
              {AVATAR_COLORS.map((color) => (
                <Pressable
                  key={color}
                  onPress={() => setAvatarColor(color)}
                  style={[
                    styles.colorDot,
                    { backgroundColor: color },
                    avatarColor === color && styles.colorDotSelected,
                  ]}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emojiGrid}>
              {EMOJI_OPTIONS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => setAvatarEmoji(emoji)}
                  style={[
                    styles.emojiBox,
                    avatarEmoji === emoji && styles.emojiBoxSelected,
                  ]}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Pilih Bingkai */}
        <View style={styles.section}>
          <Text style={styles.label}>Bingkai Avatar</Text>
          <View style={styles.frameRow}>
            {FRAME_OPTIONS.map((frame) => {
              const unlocked =
                !frame.requiredBadgeId ||
                badges.some(
                  (b) => b.id === frame.requiredBadgeId && b.unlocked,
                );
              const selected = frameId === frame.id;
              return (
                <Pressable
                  key={frame.id}
                  onPress={() => {
                    if (!unlocked) {
                      Alert.alert(
                        'Bingkai terkunci',
                        `Dapatkan lencana "${frame.requiredBadgeName}" untuk membuka bingkai ini.`,
                      );
                      return;
                    }
                    setFrameId(frame.id);
                  }}
                  style={[
                    styles.frameChip,
                    selected && styles.frameChipSelected,
                    !unlocked && styles.frameChipLocked,
                  ]}
                >
                  <View
                    style={[
                      styles.frameSwatch,
                      { borderColor: frame.borderColor },
                    ]}
                  />
                  <Text style={styles.frameLabel}>{frame.label}</Text>
                  {!unlocked ? (
                    <Ionicons
                      name="lock-closed"
                      size={12}
                      color={Colors.textMuted}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Form Data Siswa */}
        <View style={styles.section}>
          <Text style={styles.label}>Nama panggilan (3–15 karakter)</Text>
          <TextInput
            value={nickname}
            onChangeText={setNickname}
            maxLength={15}
            style={styles.input}
            placeholder="Contoh: Rara"
            placeholderTextColor={Colors.textMuted}
          />
          {nicknameError ? (
            <Text style={styles.errorText}>{nicknameError}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Nama lengkap</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            maxLength={40}
            style={styles.input}
            placeholder="Nama lengkap"
            placeholderTextColor={Colors.textMuted}
          />
          {textError ? <Text style={styles.errorText}>{textError}</Text> : null}
        </View>

        <View style={styles.twoCol}>
          <View style={[styles.section, styles.flex1]}>
            <Text style={styles.label}>Kelas (dari QR guru)</Text>
            <View style={[styles.input, { opacity: 0.6 }]}>
              <Text style={{ fontFamily: Fonts.bodyMedium, fontSize: 14, color: Colors.textSecondary }}>
                {className || 'Belum gabung kelas'}
              </Text>
            </View>
          </View>
          <View style={[styles.section, styles.flex1]}>
            <Text style={styles.label}>Sekolah</Text>
            <View style={[styles.input, { opacity: 0.6 }]}>
              <Text style={{ fontFamily: Fonts.bodyMedium, fontSize: 14, color: Colors.textSecondary }}>
                {schoolName || '–'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Bio</Text>
            <Text style={styles.counter}>{bio.length}/80</Text>
          </View>
          <TextInput
            value={bio}
            onChangeText={setBio}
            maxLength={80}
            multiline
            style={[styles.input, styles.bioInput]}
            placeholder="Ceritakan minat belajarmu..."
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        {/* Mapel Favorit */}
        <View style={styles.section}>
          <Text style={styles.label}>Mapel favorit</Text>
          <View style={styles.chipsWrap}>
            {SUBJECT_OPTIONS.map((sub) => {
              const active = favoriteSubjects.includes(sub);
              return (
                <Pressable
                  key={sub}
                  onPress={() => handleToggleSubject(sub)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {sub}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Warna Aksen Kartu */}
        <View style={styles.section}>
          <Text style={styles.label}>Warna aksen kartu profil</Text>
          <View style={styles.colorGrid}>
            {CARD_ACCENT_COLORS.map((color) => (
              <Pressable
                key={color}
                onPress={() => setCardAccentColor(color)}
                style={[
                  styles.colorDot,
                  { backgroundColor: color },
                  cardAccentColor === color && styles.colorDotSelected,
                ]}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  iconBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    fontFamily: Fonts.display,
    fontSize: 20,
    letterSpacing: -0.4,
    color: Colors.textPrimary,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  saveBtnDisabled: {
    backgroundColor: Colors.surface,
  },
  saveBtnText: {
    fontFamily: Fonts.bodyExtra,
    fontSize: 13,
    color: Colors.onPrimary,
  },
  saveBtnTextDisabled: {
    color: Colors.textMuted,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderStrong,
  },
  previewStrip: {
    position: 'absolute',
    left: 0,
    bottom: -1,
    width: 48,
    height: 3,
    borderRadius: 2,
  },
  previewName: {
    flexShrink: 1,
    fontFamily: Fonts.display,
    fontSize: 28,
    letterSpacing: -0.8,
    color: Colors.textPrimary,
  },
  section: {
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: Colors.textMuted,
  },
  counter: {
    fontFamily: Fonts.bodySemi,
    fontSize: 11,
    color: Colors.textMuted,
  },
  modeRow: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: 3,
  },
  modeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9,
  },
  modeBtnActive: {
    backgroundColor: Colors.surfaceMuted,
  },
  modeBtnText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textMuted,
  },
  modeBtnTextActive: {
    color: Colors.textPrimary,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  colorDot: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderBottomWidth: 3,
    borderBottomColor: 'rgba(0,0,0,0.18)',
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: Colors.textPrimary,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  emojiBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiBoxSelected: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  emojiText: {
    fontFamily: Fonts.body,
    fontSize: 22,
  },
  frameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  frameChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  frameChipSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  frameChipLocked: {
    opacity: 0.5,
  },
  frameSwatch: {
    width: 14,
    height: 14,
    borderRadius: Radius.pill,
    borderWidth: 3,
  },
  frameLabel: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Fonts.bodyMedium,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  bioInput: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  twoCol: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  flex1: {
    flex: 1,
  },
  errorText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.danger,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  chipText: {
    fontFamily: Fonts.bodySemi,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.primary,
  },
});
