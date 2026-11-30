import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { MOCK_LEADERBOARD, MOCK_USER } from '../../src/data/mockData';

export default function PeringkatScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Peringkat Kelas</Text>
        <Text style={styles.subtitle}>
          {MOCK_USER.className} · {MOCK_USER.schoolName}
        </Text>

        <View style={styles.list}>
          {MOCK_LEADERBOARD.map((entry) => (
            <View
              key={entry.id}
              style={[
                styles.rowCard,
                entry.isCurrentUser && styles.currentUserCard,
              ]}
            >
              <Text style={styles.rank}>#{entry.rank}</Text>
              <View
                style={[
                  styles.avatar,
                  entry.isCurrentUser && styles.currentUserAvatar,
                ]}
              >
                <Text style={styles.avatarText}>{entry.initials}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>
                  {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                </Text>
                <Text style={styles.meta}>Akurasi {entry.accuracy}%</Text>
              </View>
              <Text style={styles.points}>{entry.points} poin</Text>
            </View>
          ))}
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
  content: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: -Spacing.sm,
  },
  list: {
    gap: Spacing.md,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
    ...Shadows.card,
  },
  currentUserCard: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  rank: {
    width: 30,
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    backgroundColor: '#64748B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentUserAvatar: {
    backgroundColor: Colors.success,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  meta: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  points: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
});
