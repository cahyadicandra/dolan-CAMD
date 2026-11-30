import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { MOCK_PLAYERS_TEAM_A } from '../../../src/data/territory';

export default function TerritoryLobbyScreen() {
  const router = useRouter();
  const { teams, myTeamId, mockRole, setMockRole, resetGame } = useTerritory();

  const myTeam = teams.find((t) => t.id === myTeamId) || teams[0];
  const otherTeams = teams.filter((t) => t.id !== myTeamId);

  const handleStartGame = () => {
    resetGame();
    router.replace('/arena/territory/pick');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/arena/join')} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
          </TouchableOpacity>
          <View style={styles.headerTitleBox}>
            <Text style={styles.headerSubtitle}>ASALink Arena • Mode Tim</Text>
            <Text style={styles.headerTitle}>🌾 Rebut Sawah</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* Switch Role Pengujian (Kapten / Anggota) */}
        <View style={styles.roleToggleContainer}>
          <Text style={styles.roleToggleLabel}>Mode Simulasi Kamu:</Text>
          <View style={styles.roleBtnGroup}>
            <TouchableOpacity
              style={[styles.roleBtn, mockRole === 'captain' && styles.roleBtnActive]}
              onPress={() => setMockRole('captain')}
            >
              <Ionicons
                name="ribbon"
                size={14}
                color={mockRole === 'captain' ? '#1E1B4B' : '#94A3B8'}
              />
              <Text
                style={[
                  styles.roleBtnText,
                  mockRole === 'captain' && styles.roleBtnTextActive,
                ]}
              >
                Kapten Tim
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.roleBtn, mockRole === 'member' && styles.roleBtnActive]}
              onPress={() => setMockRole('member')}
            >
              <Ionicons
                name="person"
                size={14}
                color={mockRole === 'member' ? '#1E1B4B' : '#94A3B8'}
              />
              <Text
                style={[
                  styles.roleBtnText,
                  mockRole === 'member' && styles.roleBtnTextActive,
                ]}
              >
                Anggota Tim
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Kartu Tim Saya */}
        <View style={[styles.myTeamCard, { borderColor: myTeam.color }]}>
          <View style={styles.myTeamHeader}>
            <View style={styles.teamTitleRow}>
              <View style={[styles.teamDotLarge, { backgroundColor: myTeam.color }]} />
              <View>
                <Text style={styles.teamTag}>TIM KAMU</Text>
                <Text style={[styles.teamMainName, { color: myTeam.color }]}>
                  {myTeam.name}
                </Text>
              </View>
            </View>
            <View style={styles.memberCountBadge}>
              <Ionicons name="people" size={14} color="#94A3B8" />
              <Text style={styles.memberCountText}>4 Siswa</Text>
            </View>
          </View>

          {/* Daftar Anggota Tim */}
          <Text style={styles.sectionSubtitle}>Daftar Petani Tim:</Text>
          <View style={styles.memberList}>
            {MOCK_PLAYERS_TEAM_A.map((player) => {
              const isCurrentPlayerCaptain =
                (mockRole === 'captain' && player.isCaptain) ||
                (mockRole === 'member' && !player.isCaptain && player.id === 'p-2');

              return (
                <View key={player.id} style={styles.memberItem}>
                  <View style={[styles.avatarCircle, { backgroundColor: myTeam.color }]}>
                    <Text style={styles.avatarText}>{player.initials}</Text>
                  </View>
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>
                      {player.name}
                      {player.id === 'p-1' && mockRole === 'captain' ? ' (Kamu)' : ''}
                      {player.id === 'p-2' && mockRole === 'member' ? ' (Kamu)' : ''}
                    </Text>
                    {player.isCaptain ? (
                      <View style={styles.captainBadge}>
                        <Ionicons name="ribbon" size={12} color="#FDE047" />
                        <Text style={styles.captainBadgeText}>Kapten</Text>
                      </View>
                    ) : (
                      <Text style={styles.memberRoleText}>Anggota</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Tim Lawan Ringkas */}
        <Text style={styles.sectionTitle}>🌾 Tim Lawan di Kelas:</Text>
        <View style={styles.otherTeamsGrid}>
          {otherTeams.map((team) => (
            <View key={team.id} style={[styles.otherTeamCard, { borderLeftColor: team.color }]}>
              <View style={[styles.teamDot, { backgroundColor: team.color }]} />
              <Text style={styles.otherTeamName}>{team.name}</Text>
            </View>
          ))}
        </View>

        {/* Aturan Main 3 Langkah */}
        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>📜 Aturan Cepat Rebut Sawah:</Text>
          <View style={styles.ruleStep}>
            <Text style={styles.stepNum}>1.</Text>
            <Text style={styles.stepText}>
              <Text style={styles.boldText}>Pilih Petak Tunas (🌱):</Text> Kapten memilih petak kosong yang bersebelahan dengan sawah tim.
            </Text>
          </View>
          <View style={styles.ruleStep}>
            <Text style={styles.stepNum}>2.</Text>
            <Text style={styles.stepText}>
              <Text style={styles.boldText}>Diskusi & Vote:</Text> Semua anggota tim berdiskusi dan voting jawaban terbaik.
            </Text>
          </View>
          <View style={styles.ruleStep}>
            <Text style={styles.stepNum}>3.</Text>
            <Text style={styles.stepText}>
              <Text style={styles.boldText}>Panen Poin:</Text> Jika benar, petak sawah direbut dan poin bertambah. Lumbung bernilai 500!
            </Text>
          </View>
        </View>

        {/* Tombol Mulai */}
        <TouchableOpacity style={styles.startButton} onPress={handleStartGame}>
          <Text style={styles.startButtonText}>Mulai Musim Tanam 🚜</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0F26',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backBtn: {
    padding: 8,
  },
  headerTitleBox: {
    alignItems: 'center',
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
  },
  roleToggleContainer: {
    backgroundColor: '#151B38',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#28315A',
  },
  roleToggleLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  roleBtnGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#1E264A',
    gap: 6,
  },
  roleBtnActive: {
    backgroundColor: '#5EEAD4',
  },
  roleBtnText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '800',
  },
  roleBtnTextActive: {
    color: '#042F2E',
  },
  myTeamCard: {
    backgroundColor: '#151B38',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    marginBottom: 20,
  },
  myTeamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#28315A',
    paddingBottom: 12,
    marginBottom: 12,
  },
  teamTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamDotLarge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 10,
  },
  teamTag: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  teamMainName: {
    fontSize: 18,
    fontWeight: '900',
  },
  memberCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E264A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  memberCountText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 10,
  },
  memberList: {
    gap: 8,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E264A',
    padding: 8,
    borderRadius: 10,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  memberInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  memberName: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  captainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(234, 179, 8, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4,
  },
  captainBadgeText: {
    color: '#FDE047',
    fontSize: 10,
    fontWeight: '800',
  },
  memberRoleText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  otherTeamsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  otherTeamCard: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151B38',
    padding: 10,
    borderRadius: 10,
    borderLeftWidth: 4,
    gap: 8,
  },
  teamDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  otherTeamName: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  rulesCard: {
    backgroundColor: '#151B38',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#28315A',
    marginBottom: 24,
  },
  rulesTitle: {
    color: '#FDE047',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
  },
  ruleStep: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  stepNum: {
    color: '#5EEAD4',
    fontSize: 12,
    fontWeight: '900',
    width: 20,
  },
  stepText: {
    color: '#94A3B8',
    fontSize: 12,
    flex: 1,
    lineHeight: 18,
  },
  boldText: {
    color: '#F8FAFC',
    fontWeight: '800',
  },
  startButton: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
});
