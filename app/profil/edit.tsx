import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing } from '../../src/constants/theme';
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

  const hasChanges = useMemo(() => {
    if (!initial) return false;
    return (
      avatarMode !== initial.avatarMode ||
      avatarColor !== initial.avatarColor ||
      avatarEmoji !== initial.avatarEmoji ||
      frameId !== initial.frameId ||
      nickname !== initial.nickname ||
      fullName !== initial.fullName ||
      className !== initial.className ||
      schoolName !== initial.schoolName ||
      bio !== initial.bio ||
      cardAccentColor !== initial.cardAccentColor ||
      JSON.stringify(favoriteSubjects) !==
        JSON.stringify(initial.favoriteSubjects)
    );
  }, [
    avatarColor,
    avatarEmoji,
    avatarMode,
    bio,
    cardAccentColor,
    className,
    favoriteSubjects,
    frameId,
    fullName,
    initial,
    nickname,
    schoolName,
  ]);

  const canSave = hasChanges && !nicknameError && !saving;

  const handleClose = () => {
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
  };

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
        className: className.trim(),
        schoolName: schoolName.trim(),
        bio: bio.trim(),
        favoriteSubjects,
        cardAccentColor,
      });
      Alert.alert('Berhasil', 'Profil diperbarui.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <Pressable onPress={handleClose} style={styles.iconBtn}>
          <Ionicons name="close" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Edit Profil</Text>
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
          <Text style={styles.previewMeta}>
            {className || 'Kelas'} · {schoolName || 'Sekolah'}
          </Text>
          {bio.trim() ? (
            <Text style={styles.previewBio}>{bio.trim()}</Text>
          ) : null}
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
            style={styles.input}
            placeholder="Nama lengkap"
            placeholderTextColor={Colors.textMuted}
          />
        </View>

        <View style={styles.twoCol}>
          <View style={[styles.section, styles.flex1]}>
            <Text style={styles.label}>Kelas</Text>
            <TextInput
              value={className}
              onChangeText={setClassName}
              style={styles.input}
              placeholder="XII IPA 2"
              placeholderTextColor={Colors.textMuted}
            />
          </View>
          <View style={[styles.section, styles.flex1]}>
            <Text style={styles.label}>Sekolah</Text>
            <TextInput
              value={schoolName}
              onChangeText={setSchoolName}
              style={styles.input}
              placeholder="SMA Nusantara"
              placeholderTextColor={Colors.textMuted}
            />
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
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  saveBtnDisabled: {
    backgroundColor: Colors.border,
  },
  saveBtnText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtnTextDisabled: {
    color: Colors.textMuted,
  },
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadows.card,
  },
  previewStrip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: Spacing.sm,
  },
  previewMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  previewBio: {
    fontSize: 12,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  section: {
    gap: Spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  counter: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  modeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  modeBtnTextActive: {
    color: Colors.primary,
    fontWeight: '700',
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
    borderRadius: Radius.pill,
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
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiBoxSelected: {
    borderColor: Colors.primary,
    borderWidth: 2,
    backgroundColor: Colors.primaryLight,
  },
  emojiText: {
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
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  frameChipSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  frameChipLocked: {
    opacity: 0.65,
  },
  frameSwatch: {
    width: 14,
    height: 14,
    borderRadius: Radius.pill,
    borderWidth: 3,
  },
  frameLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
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
    fontSize: 12,
    color: Colors.danger,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.surface,
    fontWeight: '700',
  },
});
