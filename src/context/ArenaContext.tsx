import React, { createContext, useContext, useState } from 'react';
import { MOCK_ARENA_QUESTIONS, MOCK_LIVE_SESSION, MOCK_USER } from '../data/mockData';
import { AnswerKey, ArenaAnswerResult, QuizQuestion } from '../types';

interface ArenaContextValue {
  roomCode: string;
  nickname: string;
  score: number;
  rank: number;
  currentQuestionIndex: number;
  currentQuestion: QuizQuestion;
  lastResult: ArenaAnswerResult | null;
  joinArena: (roomCode: string, nickname: string) => void;
  submitAnswer: (selectedKey: AnswerKey | null, timeSpentSeconds: number) => ArenaAnswerResult;
  nextQuestion: () => void;
  resetArena: () => void;
}

const ArenaContext = createContext<ArenaContextValue | undefined>(undefined);

export function ArenaProvider({ children }: { children: React.ReactNode }) {
  const [roomCode, setRoomCode] = useState(MOCK_LIVE_SESSION.roomCode);
  const [nickname, setNickname] = useState(MOCK_USER.name);
  const [score, setScore] = useState(820);
  const [rank, setRank] = useState(2);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [lastResult, setLastResult] = useState<ArenaAnswerResult | null>(null);

  const currentQuestion =
    MOCK_ARENA_QUESTIONS[currentQuestionIndex % MOCK_ARENA_QUESTIONS.length];

  const joinArena = (code: string, name: string) => {
    setRoomCode(code.trim() || MOCK_LIVE_SESSION.roomCode);
    setNickname(name.trim() || MOCK_USER.name);
    setScore(820);
    setRank(2);
    setCurrentQuestionIndex(0);
    setLastResult(null);
  };

  const submitAnswer = (
    selectedKey: AnswerKey | null,
    timeSpentSeconds: number
  ): ArenaAnswerResult => {
    const isCorrect = selectedKey === currentQuestion.correctKey;
    const earnedPoints = isCorrect ? currentQuestion.basePoints : 0;
    const updatedTotal = score + earnedPoints;
    const updatedRank = isCorrect ? Math.max(1, rank) : rank + 1;

    setScore(updatedTotal);
    setRank(updatedRank);

    const result: ArenaAnswerResult = {
      question: currentQuestion,
      selectedKey,
      isCorrect,
      earnedPoints,
      timeSpentSeconds,
      totalPoints: updatedTotal,
      currentRank: updatedRank,
    };

    setLastResult(result);
    return result;
  };

  const nextQuestion = () => {
    setCurrentQuestionIndex((prev) => (prev + 1) % MOCK_ARENA_QUESTIONS.length);
  };

  const resetArena = () => {
    setScore(820);
    setRank(2);
    setCurrentQuestionIndex(0);
    setLastResult(null);
  };

  return (
    <ArenaContext.Provider
      value={{
        roomCode,
        nickname,
        score,
        rank,
        currentQuestionIndex,
        currentQuestion,
        lastResult,
        joinArena,
        submitAnswer,
        nextQuestion,
        resetArena,
      }}
    >
      {children}
    </ArenaContext.Provider>
  );
}

export function useArena() {
  const ctx = useContext(ArenaContext);
  if (!ctx) {
    throw new Error('useArena must be used within an ArenaProvider');
  }
  return ctx;
}
