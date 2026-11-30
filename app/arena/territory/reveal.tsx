import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTerritory } from '../../../src/context/TerritoryContext';
import { TeamScoreList } from '../../../src/features/territory/TeamScoreList';

export default function TerritoryRevealScreen() {
  const router = useRouter();
  const { lastResult, teams, myTeamId, turn, proceedToNextTurn } = useTerritory();

  const handleNext = () => {
    proceedToNextTurn();
    // Jika musim tanam belum selesai, lanjut ke giliran berikutnya
    if (turn.season >= turn.totalSeasons) {
      router.replace('/arena/territory/finish');
    } else {
      router.replace('/arena/territory/watch');
    }
  };

  const isCorrect = lastResult?.correct ?? false;
  const targetTile = lastResult?.tile;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner Status Hasil */}
        <View style={[styles.resultBanner, isCorrect ? styles.bannerCorrect : styles.bannerWrong]}>
          <Ionicons
            name={isCorrect ? 'checkmark-circle' : 'close-circle'}
            size={48}
            color={isCorrect ? '#34D399' : '#EF4444'}
          />
          <Text style={styles.resultTitle}>
            {isCorrect ? '🎉 Petak Berhasil Direbut!' : '❌ Jawaban Kurang Tepat!'}
          </Text>
          <Text style={styles.resultSubtitle}>
            {isCorrect
              ? `Selamat! Tim kamu mendapatkan tambahan +${targetTile?.value || 300} poin panen.`
              : 'Petak sawah tetap kosong dan belum bisa diklaim oleh tim.'}
          </Text>
        </View>

        {/* Pembahasan Soal */}
        {lastResult && (
          <View style={styles.explanationCard}>
            <View style={styles.explanationHeader}>
              <Ionicons name="school-outline" size={16} color="#60A5FA" />
              <Text style={styles.explanationLabel}>Kunci & Pembahasan Singkat:</Text>
            </View>
            <Text style={styles.correctKeyText}>
              Jawaban Benar: Opsi <Text style={styles.boldText}>{lastResult.correctKey}</Text>
            </Text>
            <Text style={styles.explanationBody}>{lastResult.explanation}</Text>
          </View>
        )}

        {/* Hasil Panen Sementara */}
        <TeamScoreList teams={teams} myTeamId={myTeamId} />

        {/* Tombol Lanjut */}
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>Lanjut ke Giliran Berikutnya 🌾</Text>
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
    padding: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  resultBanner: {
    width: '100%',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginVertical: 12,
    borderWidth: 2,
  },
  bannerCorrect: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10B981',
  },
  bannerWrong: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: '#EF4444',
  },
  resultTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 10,
    marginBottom: 6,
  },
  resultSubtitle: {
    color: '#CBD5E1',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  explanationCard: {
    width: '100%',
    backgroundColor: '#151B38',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#28315A',
    marginBottom: 10,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  explanationLabel: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '700',
  },
  correctKeyText: {
    color: '#FDE047',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  boldText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  explanationBody: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
  },
  nextButton: {
    width: '100%',
    backgroundColor: '#2B5BF5',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#2B5BF5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
});
