import React, { createContext, useContext, useEffect, useState } from 'react';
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
  submitAnswer(key: Answer | null, answeredInMs: number): void;

  // Nilai pembantu (derived values)
  score: number;
  rank: number;
}

const ArenaContext = createContext<ArenaContextValue | undefined>(undefined);

export function ArenaProvider({ children }: { children: React.ReactNode }) {
  const [room, setRoom] = useState<Room | null>(null);
  const [me, setMe] = useState<Player | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [nickname, setNickname] = useState('');
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [connection, setConnection] = useState<ConnectionState>('disconnected');

  const [question, setQuestion] = useState<LiveQuestion | null>(null);
  const [lastResult, setLastResult] = useState<LiveAnswerResult | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardShowPayload | null>(null);
  const [finishedSummary, setFinishedSummary] = useState<RoomFinishedPayload | null>(null);
  const [answeredKey, setAnsweredKey] = useState<Answer | null>(null);

  useEffect(() => {
    // Cek apakah ada sesi tersimpan
    const saved = arenaService.loadSession();
    if (saved) {
      setNickname(saved.nickname);
      setPlayerId(saved.playerId);
    }
  }, []);

  useEffect(() => {
    const unsubJoined = arenaService.on('room:joined', ({ room: joinedRoom, me: joinedMe }) => {
      setRoom(joinedRoom);
      setMe(joinedMe);
      setNickname(joinedMe.nickname);
      setPlayerId(joinedMe.id);
      setConnection('connected');
    });

    const unsubState = arenaService.on('room:state', ({ room: updatedRoom, players }) => {
      setRoom(updatedRoom);
      setPlayers(players);
      if (me) {
        const currentMe = players.find((p) => p.id === me.id);
        if (currentMe) setMe(currentMe);
      }
    });

    const unsubQuestion = arenaService.on('question:show', (liveQ) => {
      setQuestion(liveQ);
      setAnsweredKey(null);
    });

    const unsubResult = arenaService.on('question:result', (result) => {
      setLastResult(result);
      if (me) {
        setMe((prev) => (prev ? { ...prev, points: result.totalPoints } : null));
      }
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

    return () => {
      unsubConnection();
      unsubJoined();
      unsubState();
      unsubQuestion();
      unsubResult();
      unsubLeaderboard();
      unsubFinished();
    };
  }, [me]);

  const joinRoom = async (
    code: string,
    name: string,
    extra?: { maskot?: MaskotId; nis?: string },
  ): Promise<{ ok: true; room: Room } | { ok: false; reason: string }> => {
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
    setConnection('disconnected');
  };

  const submitAnswer = (key: Answer | null, answeredInMs: number) => {
    if (!question) return;
    setAnsweredKey(key);
    arenaService.submitAnswer({
      questionId: question.id,
      key,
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
        joinRoom,
        leaveRoom,
        question,
        lastResult,
        leaderboard,
        finishedSummary,
        answeredKey,
        submitAnswer,
        score: me?.points ?? 0,
        rank: lastResult?.currentRank ?? 1,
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
    if (room?.mode !== 'speed') return;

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
  }, [room?.mode, router]);
}
