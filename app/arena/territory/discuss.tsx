import React, { useState, useEffect, useMemo } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { AnswerKey } from '../../../src/types';

export default function TerritoryDiscussScreen() {
  const router = useRouter();
  const {
    turn,
    teams,
    myTeamId,
    question,
    votes,
    voters,
    myVote,
    isCaptain,
    voteAnswer,
    submitFinalAnswer,
  } = useTerritory();

  const myTeam = teams.find((t) => t.id === myTeamId) || teams[0];

  // Timer hitung mundur 40 detik
  const [secondsLeft, setSecondsLeft] = useState(40);
  const [selectedQuickReaction, setSelectedQuickReaction] = useState<string | null>(null);

  // Cari opsi dengan suara voting terbanyak (Saran Tim)
  const suggestedOptionKey = useMemo(() => {
    let maxVotes = 0;
    let topKey: AnswerKey = 'A';

    (Object.keys(votes) as AnswerKey[]).forEach((key) => {
      if (votes[key] > maxVotes) {
        maxVotes = votes[key];
        topKey = key;
      }
    });

    return maxVotes > 0 ? topKey : null;
  }, [votes]);

  // Pilihan yang akan dikirim oleh kapten (default ke suara terbanyak atau myVote)
  const [captainSelectedKey, setCaptainSelectedKey] = useState<AnswerKey | null>(null);

  useEffect(() => {
    if (suggestedOptionKey && !captainSelectedKey) {
      setCaptainSelectedKey(suggestedOptionKey);
    }
  }, [suggestedOptionKey]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Waktu habis: otomatis kirim suara terbanyak
          const finalKey = captainSelectedKey || suggestedOptionKey || 'A';
          handleFinalSubmit(finalKey);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [captainSelectedKey, suggestedOptionKey]);

  const handleFinalSubmit = (keyToSubmit: AnswerKey) => {
    submitFinalAnswer(keyToSubmit);
    router.replace('/arena/territory/reveal');
  };

  const onPressSubmitCaptain = () => {
    const keyToSubmit = captainSelectedKey || myVote || suggestedOptionKey;
    if (!keyToSubmit) return;

    // Jika kapten memilih berbeda dari saran suara terbanyak tim
    if (suggestedOptionKey && keyToSubmit !== suggestedOptionKey) {
      Alert.alert(
        'Konfirmasi Keputusan Kapten',
        `Pilihanmu (${keyToSubmit}) berbeda dari saran terbanyak tim (${suggestedOptionKey}). Tetap kirim pilihanmu?`,
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Tetap Kirim', onPress: () => handleFinalSubmit(keyToSubmit) },
        ]
      );
    } else {
      handleFinalSubmit(keyToSubmit);
    }
  };

  if (!question) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingBox}>
          <Text style={styles.loadingText}>Memuat soal diskusi tim...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Info */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.teamDot, { backgroundColor: myTeam.color }]} />
            <Text style={[styles.teamName, { color: myTeam.color }]}>{myTeam.name}</Text>
            <Text style={styles.petakTag}>
              • Petak {question.tileRow !== undefined ? `${question.tileRow + 1},${(question.tileCol || 0) + 1}` : '2,2'}
            </Text>
          </View>
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsText}>+{question.tilePoints || 300} Poin</Text>
          </View>
        </View>

        {/* Timer Bar */}
        <View style={styles.timerCard}>
          <Ionicons name="time" size={18} color="#F97316" />
          <Text style={styles.timerText}>Waktu Diskusi Tim: {secondsLeft} dtk</Text>
        </View>

        {/* Kartu Soal */}
        <View style={styles.questionCard}>
          <Text style={styles.questionNumber}>
            SOAL MUSIM {turn.season} DARI {turn.totalSeasons}
          </Text>
          <Text style={styles.questionText}>{question.question}</Text>
        </View>

        {/* Banner Saran Tim */}
        {suggestedOptionKey && (
          <View style={styles.suggestionBanner}>
            <Ionicons name="bulb" size={16} color="#FDE047" />
            <Text style={styles.suggestionText}>
              Saran Terbanyak Tim Saat Ini: <Text style={styles.boldText}>Opsi {suggestedOptionKey}</Text>
            </Text>
          </View>
        )}

        {/* Daftar 4 Opsi Jawaban */}
        <View style={styles.optionsContainer}>
          {question.options.map((opt) => {
            const isMySelected = myVote === opt.key;
            const isCaptainTarget = captainSelectedKey === opt.key;
            const isTeamSuggested = suggestedOptionKey === opt.key;
            const voteCount = votes[opt.key] || 0;
            const voterList = voters[opt.key] || [];

            return (
              <TouchableOpacity
                key={opt.key}
                activeOpacity={0.8}
                onPress={() => {
                  voteAnswer(opt.key);
                  if (isCaptain) setCaptainSelectedKey(opt.key);
                }}
                style={[
                  styles.optionCard,
                  isMySelected && styles.optionCardSelected,
                  isTeamSuggested && styles.optionCardSuggested,
                ]}
              >
                <View style={styles.optionHeader}>
                  <View style={styles.optionKeyBox}>
                    <Text style={styles.optionKeyText}>{opt.key}</Text>
                  </View>
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                </View>

                {/* Info Voting Anggota Tim */}
                <View style={styles.voteFooter}>
                  <View style={styles.voteCountBadge}>
                    <Ionicons name="people" size={12} color="#94A3B8" />
                    <Text style={styles.voteCountText}>{voteCount} Suara</Text>
                  </View>

                  {voterList.length > 0 && (
                    <Text style={styles.voterNamesText} numberOfLines={1}>
                      {voterList.join(', ')}
                    </Text>
                  )}

                  {isTeamSuggested && (
                    <View style={styles.suggestedBadge}>
                      <Text style={styles.suggestedBadgeText}>★ Saran Tim</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Reaksi Cepat untuk Anggota */}
        <View style={styles.quickReactionsRow}>
          <Text style={styles.reactionLabel}>Tanggapan Cepat:</Text>
          {['👍 Yakin', '🤔 Ragu', '❓ Cek Lagi'].map((r) => (
            <TouchableOpacity
              key={r}
              style={[
                styles.reactionChip,
                selectedQuickReaction === r && styles.reactionChipActive,
              ]}
              onPress={() => setSelectedQuickReaction(r)}
            >
              <Text
                style={[
                  styles.reactionChipText,
                  selectedQuickReaction === r && styles.reactionChipTextActive,
                ]}
              >
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tombol Aksi Bawah */}
        <View style={styles.footerAction}>
          {isCaptain ? (
            <TouchableOpacity style={styles.captainSubmitBtn} onPress={onPressSubmitCaptain}>
              <Text style={styles.captainSubmitText}>
                Kirim Jawaban Tim ({captainSelectedKey || myVote || suggestedOptionKey || 'Pilih'}) 👑
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.memberStatusBox}>
              <Ionicons name="checkmark-circle" size={18} color="#34D399" />
              <Text style={styles.memberStatusText}>
                Suaramu ({myVote || 'Belum memilih'}) tersimpan. Menunggu kapten mengirim jawaban...
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0F26',
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '900',
  },
  petakTag: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  pointsBadge: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#34D399',
  },
  pointsText: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '900',
  },
  timerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.4)',
  },
  timerText: {
    color: '#F97316',
    fontSize: 13,
    fontWeight: '800',
  },
  questionCard: {
    backgroundColor: '#151B38',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#28315A',
    marginBottom: 12,
  },
  questionNumber: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  questionText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  suggestionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(234, 179, 8, 0.15)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EAB308',
  },
  suggestionText: {
    color: '#FEF08A',
    fontSize: 12,
    fontWeight: '700',
  },
  boldText: {
    fontWeight: '900',
    color: '#FFFFFF',
  },
  optionsContainer: {
    gap: 10,
    marginBottom: 16,
  },
  optionCard: {
    backgroundColor: '#1E264A',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#28315A',
  },
  optionCardSelected: {
    borderColor: '#60A5FA',
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
  },
  optionCardSuggested: {
    borderColor: '#FDE047',
    borderWidth: 2,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  optionKeyBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  optionKeyText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '900',
  },
  optionLabel: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  voteFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  voteCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  voteCountText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  voterNamesText: {
    color: '#64748B',
    fontSize: 11,
    flex: 1,
    marginHorizontal: 8,
  },
  suggestedBadge: {
    backgroundColor: '#EAB308',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  suggestedBadgeText: {
    color: '#713F12',
    fontSize: 10,
    fontWeight: '900',
  },
  quickReactionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  reactionLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  reactionChip: {
    backgroundColor: '#151B38',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#28315A',
  },
  reactionChipActive: {
    backgroundColor: '#064E3B',
    borderColor: '#34D399',
  },
  reactionChipText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  reactionChipTextActive: {
    color: '#34D399',
    fontWeight: '800',
  },
  footerAction: {
    marginTop: 4,
  },
  captainSubmitBtn: {
    backgroundColor: '#F97316',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  captainSubmitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  memberStatusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#151B38',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  memberStatusText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
});
