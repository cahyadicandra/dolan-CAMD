import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Fonts, Radius } from '../../../constants/theme';
import {
  FRAME_OPTIONS,
  type AvatarMode,
} from '../../../services/profileService';

interface ProfileAvatarProps {
  initials: string;
  avatarMode: AvatarMode;
  avatarColor: string;
  avatarEmoji: string;
  frameId: string;
  size?: number;
}

export function ProfileAvatar({
  initials,
  avatarMode,
  avatarColor,
  avatarEmoji,
  frameId,
  size = 76,
}: ProfileAvatarProps) {
  const frame =
    FRAME_OPTIONS.find((f) => f.id === frameId) ?? FRAME_OPTIONS[0];
  const innerSize = size - 8;

  return (
    <View
      style={[
        styles.frameRing,
        {
          width: size,
          height: size,
          borderColor: frame.borderColor,
        },
      ]}
    >
      <View
        style={[
          styles.avatarCircle,
          {
            width: innerSize,
            height: innerSize,
            backgroundColor:
              avatarMode === 'emoji' ? Colors.surfaceMuted : avatarColor,
          },
        ]}
      >
        <Text
          style={[
            styles.avatarText,
            {
              fontSize:
                avatarMode === 'emoji'
                  ? Math.round(innerSize * 0.48)
                  : Math.round(innerSize * 0.36),
            },
          ]}
        >
          {avatarMode === 'emoji' ? avatarEmoji : initials}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frameRing: {
    borderRadius: Radius.pill,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  avatarCircle: {
    borderRadius: Radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: Colors.surface,
    fontFamily: Fonts.bodyExtra,
  },
});
