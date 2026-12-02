import { isJawabanBenar, kunciSebagaiArray } from '../../../src/utils/soal';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing } from '../../../src/constants/theme';
import { QuestionView } from '../../../src/features/practice/_temp/QuestionView';
import { getQuestionsForModule } from '../../../src/features/practice/practiceQuestions';
import {
  saveModuleProgress,
  type PracticeAnswerRecord,
} from '../../../src/features/practice/practiceStorage';
import type { AnswerKey } from '../../../src/types';

export default function PracticePlayScreen() {
  const router = useRouter();
  const { id, retryIds } = useLocalSearchParams<{
    id: string;
    retryIds?: string;
  }>();

  const questions = useMemo(() => {
    const all = getQuestionsForModule(id ?? 'prac-01');
    if (retryIds) {
      const idSet = new Set(retryIds.split(','));
      const filtered = all.filter((q) => idSet.has(q.id));
      if (filtered.length > 0) return filtered;
    }
    return all;
  }, [id, retryIds]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<AnswerKey | null>(null);
  const [answers, setAnswers] = useState<PracticeAnswerRecord[]>([]);
  const questionStartRef = useRef<number>(0);

  useEffect(() => {
    questionStartRef.current = Date.now();
  }, []);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  const handleSelectAnswer = async (key: AnswerKey) => {
    if (selectedKey !== null || !currentQuestion) return;
    setSelectedKey(key);

    const timeSpentSeconds = Math.max(
      1,
      Math.round((Date.now() - questionStartRef.current) / 1000),
    );
    const isCorrect = isJawabanBenar(currentQuestion.correctKey, key);

    const record: PracticeAnswerRecord = {
      questionId: currentQuestion.id,
      selectedKey: key,
      correctKey: kunciSebagaiArray(currentQuestion.correctKey)[0] ?? key,
      isCorrect,
      timeSpentSeconds,
    };

    const nextAnswers = [...answers, record];
    setAnswers(nextAnswers);

    const moduleId = id ?? 'prac-01';
    const answeredCount = nextAnswers.length;
    const isFinished = answeredCount >= questions.length;
    const score = nextAnswers.reduce((acc, item) => {
      if (!item.isCorrect) return acc;
      const q = questions.find((qq) => qq.id === item.questionId);
      return acc + (q?.basePoints ?? 100);
    }, 0);

    await saveModuleProgress({
      moduleId,
      completedQuestions: answeredCount,
      totalQuestions: questions.length,
      status: isFinished ? 'selesai' : 'lanjutkan',
      bestScore: score,
    });
  };

  const handleNext = async () => {
    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedKey(null);
      questionStartRef.current = Date.now();
      return;
    }

    const moduleId = id ?? 'prac-01';
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const score = answers.reduce((acc, item) => {
      if (!item.isCorrect) return acc;
      const q = questions.find((qq) => qq.id === item.questionId);
      return acc + (q?.basePoints ?? 100);
    }, 0);
    const totalTime = answers.reduce((acc, a) => acc + a.timeSpentSeconds, 0);
    const avgTimeSeconds =
      answers.length > 0 ? Math.round(totalTime / answers.length) : 0;
    const accuracyPercent =
      questions.length > 0
        ? Math.round((correctCount / questions.length) * 100)
        : 0;
    const wrongQuestions = questions.filter((q) => {
      const ans = answers.find((a) => a.questionId === q.id);
      return ans && !ans.isCorrect;
    });

    await saveModuleProgress({
      moduleId,
      completedQuestions: questions.length,
      totalQuestions: questions.length,
      status: 'selesai',
      bestScore: score,
      lastResult: {
        moduleId,
        score,
        correctCount,
        totalCount: questions.length,
        accuracyPercent,
        avgTimeSeconds,
        answers,
        wrongQuestions,
        completedAt: new Date().toISOString(),
      },
    });

    router.replace(`/latihan/${moduleId}/hasil` as never);
  };

  if (!currentQuestion) return null;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.topBarTitle}>Latihan Mandiri</Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <QuestionView
          question={currentQuestion}
          currentIndex={currentIndex}
          totalQuestions={questions.length}
          mode="offline"
          selectedKey={selectedKey}
          onSelectAnswer={handleSelectAnswer}
          onNextPress={handleNext}
          isLastQuestion={isLastQuestion}
        />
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
    paddingTop: Spacing.sm,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: Colors.primary,
  },
  spacer: {
    width: 40,
  },
  content: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
});
