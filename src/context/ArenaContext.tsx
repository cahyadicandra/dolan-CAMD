import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { arenaService } from '../services/arenaService';
import type { MaskotId } from '../types/api';
import {
  Answer,
  ConnectionState,
  LeaderboardShowPayload,
  LiveAnswerResult,
  LiveQuestion,
  Player,
  Room,
  RoomFinishedPayload,
} from '../types/speed';

export interface ArenaContextValue {
  // Dipakai bersama (Daus membaca ini)
  room: Room | null;
  me: Player | null;
  /** pemain di sesi (dari sesi:pemain / room:state) */
  players: Player[];
  nickname: string;
  playerId: string | null;
  connection: ConnectionState;
  arenaError: string | null;
  clearArenaError(): void;
  joinRoom(
    code: string,
    nickname: string,
    extra?: { maskot?: MaskotId; nis?: string },
  ): Promise<{ ok: true; room: Room } | { ok: false; reason: string }>;
  leaveRoom(): void;

  // Khusus Speed Clash
  question: LiveQuestion | null;
  lastResult: LiveAnswerResult | null;
  leaderboard: LeaderboardShowPayload | null;
  finishedSummary: RoomFinishedPayload | null;
  answeredKey: Answer | null;
  submitAnswer(key: Answer | null, answeredInMs: number, isian?: string): void;

  // Nilai pembantu (derived values)
  score: number;
  rank: number;
}

const ArenaContext = createContext<ArenaContextValue | undefined>(undefined);

export function ArenaProvider({ children }: { children: React.ReactNode }) {
  const [room, setRoom] = useState<Room | null>(null);
  const [me, setMe] = useState<Player | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [nickname, setNickname] = useState(() => arenaService.loadSession()?.nickname ?? '');
  const [playerId, setPlayerId] = useState<string | null>(() => arenaService.loadSession()?.playerId ?? null);
  const [connection, setConnection] = useState<ConnectionState>('disconnected');
  const [arenaError, setArenaError] = useState<string | null>(null);

  const [question, setQuestion] = useState<LiveQuestion | null>(null);
  const [lastResult, setLastResult] = useState<LiveAnswerResult | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardShowPayload | null>(null);
  const [finishedSummary, setFinishedSummary] = useState<RoomFinishedPayload | null>(null);
  const [answeredKey, setAnsweredKey] = useState<Answer | null>(null);

  const clearArenaError = useCallback(() => setArenaError(null), []);

  useEffect(() => {
    const unsubJoined = arenaService.on('room:joined', ({ room: joinedRoom, me: joinedMe }) => {
      setRoom(joinedRoom);
      setMe(joinedMe);
      setNickname(joinedMe.nickname);
      setPlayerId(joinedMe.id);
      setArenaError(null);
      setConnection('connected');
    });

    const unsubState = arenaService.on('room:state', ({ room: updatedRoom, players: updatedPlayers }) => {
      setRoom(updatedRoom);
      setPlayers(updatedPlayers);
      // Merge tanpa menimpa skor (sesi:pemain dari CMS tidak membawa skor)
      setMe((prev) => {
        if (!prev) return prev;
        const currentMe = updatedPlayers.find((p: Player) => p.id === prev.id);
        if (!currentMe) return prev;
        return {
          ...prev,
          ...currentMe,
          points: Math.max(prev.points, currentMe.points),
        };
      });
    });

    const unsubQuestion = arenaService.on('question:show', (liveQ) => {
      setQuestion(liveQ);
      setAnsweredKey(null);
      setArenaError(null);
    });

    const unsubResult = arenaService.on('question:result', (result) => {
      setLastResult(result);
      setMe((prev) => (prev ? { ...prev, points: result.totalPoints } : null));
    });

    const unsubLeaderboard = arenaService.on('leaderboard:show', (lb) => {
      setLeaderboard(lb);
      setMe(lb.me);
    });

    const unsubFinished = arenaService.on('room:finished', (fin) => {
      setFinishedSummary(fin);
      setMe(fin.me);
    });

    const unsubConnection = arenaService.on('connection', (state: ConnectionState) => {
      setConnection(state);
    });

    const unsubError = arenaService.on('room:error', (err: { message?: string; reason?: string }) => {
      setArenaError(err?.message || err?.reason || 'Terjadi gangguan pada sesi.');
    });

    return () => {
      unsubConnection();
      unsubError();
      unsubJoined();
      unsubState();
      unsubQuestion();
      unsubResult();
      unsubLeaderboard();
      unsubFinished();
    };
  }, []);

  const joinRoom = async (
    code: string,
    name: string,
    extra?: { maskot?: MaskotId; nis?: string },
  ): Promise<{ ok: true; room: Room } | { ok: false; reason: string }> => {
    // Bersihkan state sesi lama sebelum bergabung ke ruang baru
    setPlayers([]);
    setQuestion(null);
    setLastResult(null);
    setLeaderboard(null);
    setFinishedSummary(null);
    setAnsweredKey(null);
    setArenaError(null);
    setConnection('connecting');

    const res = await arenaService.joinRoom({
      code,
      nickname: name,
      playerId: playerId || undefined,
      maskot: extra?.maskot,
      nis: extra?.nis,
    });

    if (res.ok) {
      setNickname(name);
      return { ok: true, room: res.room };
    } else {
      setConnection('disconnected');
      return { ok: false, reason: res.message || res.reason };
    }
  };

  const leaveRoom = () => {
    arenaService.leaveRoom();
    setRoom(null);
    setMe(null);
    setPlayers([]);
    setQuestion(null);
    setLastResult(null);
    setLeaderboard(null);
    setFinishedSummary(null);
    setAnsweredKey(null);
    setArenaError(null);
    setConnection('disconnected');
  };

  const submitAnswer = (key: Answer | null, answeredInMs: number, isian?: string) => {
    if (!question) return;
    setAnsweredKey(key);
    arenaService.submitAnswer({
      questionId: question.id,
      key,
      isian,
      answeredInMs,
    });
  };

  return (
    <ArenaContext.Provider
      value={{
        room,
        me,
        players,
        nickname: nickname || me?.nickname || '',
        playerId,
        connection,
        arenaError,
        clearArenaError,
        joinRoom,
        leaveRoom,
        question,
        lastResult,
        leaderboard,
        finishedSummary,
        answeredKey,
        submitAnswer,
        score: me?.points ?? 0,
        rank: lastResult?.currentRank ?? 0,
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

/**
 * Hook event navigator otomatis untuk mode Speed
 */
export function useSpeedArenaEvents() {
  const router = useRouter();
  const { room } = useArena();

  useEffect(() => {
    if (!room || (room.mode !== 'speed' && !room.isRestOnly)) return;

    const unsubQ = arenaService.on('question:show', () => {
      router.replace('/arena/play');
    });

    const unsubRes = arenaService.on('question:result', () => {
      router.replace('/arena/result');
    });

    const unsubLb = arenaService.on('leaderboard:show', () => {
      router.replace('/arena/leaderboard');
    });

    const unsubFin = arenaService.on('room:finished', () => {
      router.replace('/arena/finish');
    });

    return () => {
      unsubQ();
      unsubRes();
      unsubLb();
      unsubFin();
    };
  }, [room, router]);
}
