import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_TEAMS, TERRITORY_QUESTIONS } from '../data/territory';
import { canPick, claimTile, initialGrid, teamScore } from '../features/territory/grid';
import { territoryService } from '../services/territoryService';
import { AnswerKey } from '../types';
import {
  Team,
  TeamId,
  TerritoryQuestion,
  TerritoryResult,
  TerritoryTurn,
  Tile,
  VoteTally,
} from '../types/territory';
import { isJawabanBenar, kunciSebagaiArray } from '../utils/soal';
import { useAuth } from './AuthContext';

interface TerritoryContextType {
  grid: Tile[];
  teams: Team[];
  turn: TerritoryTurn;
  question: TerritoryQuestion | null;
  votes: VoteTally;
  voters: Record<AnswerKey, string[]>;
  myVote: AnswerKey | null;
  selectedTile: Tile | null;
  lastResult: TerritoryResult | null;
  myTeamId: TeamId;
  isCaptain: boolean;
  mockRole: 'captain' | 'member';
  setMockRole: (role: 'captain' | 'member') => void;
  selectTile: (tile: Tile | null) => void;
  confirmPickTile: (tileOverride?: Tile) => void;
  voteAnswer: (key: AnswerKey) => void;
  submitFinalAnswer: (key: AnswerKey) => void;
  applyBotClaim: (teamId: TeamId, row: number, col: number) => void;
  proceedToNextTurn: () => void;
  resetGame: () => void;
}

const TerritoryContext = createContext<TerritoryContextType | null>(null);

const DEFAULT_VOTES: VoteTally = { A: 0, B: 0, C: 0, D: 0 };
const DEFAULT_VOTERS: Record<AnswerKey, string[]> = { A: [], B: [], C: [], D: [] };

export const TerritoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { akun } = useAuth();
  const [grid, setGrid] = useState<Tile[]>(() => initialGrid());
  const [teams, setTeams] = useState<Team[]>(() => INITIAL_TEAMS);
  const [mockRole, setMockRole] = useState<'captain' | 'member'>('captain');
  const myTeamId: TeamId = akun?.tim ?? 'A';
  const isCaptain = mockRole === 'captain';

  const [turn, setTurn] = useState<TerritoryTurn>(() => {
    const now = Date.now();
    return {
      season: 1,
      totalSeasons: 12,
      teamId: myTeamId,
      phase: 'pick',
      deadline: now + 45000,
      serverNow: now,
    };
  });

  const [selectedTile, setSelectedTile] = useState<Tile | null>(null);
  const [question, setQuestion] = useState<TerritoryQuestion | null>(null);
  const [votes, setVotes] = useState<VoteTally>(DEFAULT_VOTES);
  const [voters, setVoters] = useState<Record<AnswerKey, string[]>>(DEFAULT_VOTERS);
  const [myVote, setMyVote] = useState<AnswerKey | null>(null);
  const [lastResult, setLastResult] = useState<TerritoryResult | null>(null);

  const myVoteRef = useRef<AnswerKey | null>(null);

  const selectTile = useCallback(
    (tile: Tile | null) => {
      if (!tile) {
        setSelectedTile(null);
        return;
      }
      if (canPick(grid, turn.teamId, tile.row, tile.col)) {
        setSelectedTile(tile);
      }
    },
    [grid, turn.teamId],
  );

  const confirmPickTile = useCallback(
    (tileOverride?: Tile) => {
      const target = tileOverride ?? selectedTile;
      if (!target) return;
      if (tileOverride) setSelectedTile(tileOverride);

      const qIndex = (turn.season - 1) % TERRITORY_QUESTIONS.length;
      const baseQ = TERRITORY_QUESTIONS[qIndex];
      const qWithTile: TerritoryQuestion = {
        ...baseQ,
        tileRow: target.row,
        tileCol: target.col,
        tilePoints: target.value,
        basePoints: target.value,
      };

      setQuestion(qWithTile);

      const initialTally: VoteTally = { A: 0, B: 0, C: 0, D: 0 };
      const initialVoters: Record<AnswerKey, string[]> = { A: [], B: [], C: [], D: [] };
      const suggestedKey = kunciSebagaiArray(baseQ.correctKey)[0] ?? 'A';
      initialTally[suggestedKey] = 2;
      initialVoters[suggestedKey] = ['Siti R.', 'Budi S.'];

      setVotes(initialTally);
      setVoters(initialVoters);
      myVoteRef.current = null;
      setMyVote(null);

      setTurn((prev) => ({
        ...prev,
        phase: 'discuss',
        tile: target,
        deadline: Date.now() + 40000,
      }));
    },
    [selectedTile, turn.season],
  );

  const voteAnswer = useCallback((key: AnswerKey) => {
    const prevVote = myVoteRef.current;
    if (prevVote === key) return;
    myVoteRef.current = key;
    setMyVote(key);

    setVotes((prevTally) => {
      const nextTally = { ...prevTally };
      if (prevVote) {
        nextTally[prevVote] = Math.max(0, nextTally[prevVote] - 1);
      }
      nextTally[key] = (nextTally[key] || 0) + 1;
      return nextTally;
    });

    setVoters((prevVoters) => {
      const nextVoters = { ...prevVoters };
      if (prevVote) {
        nextVoters[prevVote] = (nextVoters[prevVote] || []).filter((n) => n !== 'Kamu');
      }
      const existing = (nextVoters[key] || []).filter((n) => n !== 'Kamu');
      nextVoters[key] = [...existing, 'Kamu'];
      return nextVoters;
    });
  }, []);

  const submitFinalAnswer = useCallback(
    (key: AnswerKey) => {
      if (!question || !turn.tile) return;

      const isCorrect = isJawabanBenar(question.correctKey, key);
      const targetTile = turn.tile;

      let updatedGrid = grid;
      if (isCorrect) {
        updatedGrid = claimTile(grid, turn.teamId, targetTile.row, targetTile.col);
        setGrid(updatedGrid);
      }

      const updatedTeams = teams.map((t) => {
        const stats = teamScore(updatedGrid, t.id);
        return {
          ...t,
          tiles: stats.tiles,
          score: stats.score,
        };
      });
      setTeams(updatedTeams);

      const result: TerritoryResult = {
        correct: isCorrect,
        correctKey: kunciSebagaiArray(question.correctKey)[0] ?? 'A',
        explanation: question.explanation,
        tile: targetTile,
        teams: updatedTeams,
      };
      setLastResult(result);

      setTurn((prev) => ({
        ...prev,
        phase: 'reveal',
      }));
    },
    [grid, question, teams, turn.teamId, turn.tile],
  );

  const applyBotClaim = useCallback((teamId: TeamId, row: number, col: number) => {
    setGrid((prevGrid) => {
      const nextGrid = claimTile(prevGrid, teamId, row, col);
      setTeams((prevTeams) =>
        prevTeams.map((t) => {
          const stats = teamScore(nextGrid, t.id);
          return { ...t, tiles: stats.tiles, score: stats.score };
        }),
      );
      return nextGrid;
    });
  }, []);

  const proceedToNextTurn = useCallback(() => {
    setSelectedTile(null);
    setQuestion(null);
    setLastResult(null);
    myVoteRef.current = null;
    setMyVote(null);

    const teamOrder: TeamId[] = ['A', 'B', 'C', 'D'];
    setTurn((prev) => {
      const nextSeason = prev.season + 1;
      const currentTeamIndex = teamOrder.indexOf(prev.teamId);
      const nextTeamId = teamOrder[(currentTeamIndex + 1) % teamOrder.length];
      const now = Date.now();
      return {
        season: nextSeason,
        totalSeasons: prev.totalSeasons,
        teamId: nextTeamId,
        phase: 'pick',
        deadline: now + 45000,
        serverNow: now,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    const now = Date.now();
    setGrid(initialGrid());
    setTeams(INITIAL_TEAMS);
    setSelectedTile(null);
    setQuestion(null);
    setVotes(DEFAULT_VOTES);
    setVoters(DEFAULT_VOTERS);
    myVoteRef.current = null;
    setMyVote(null);
    setLastResult(null);
    setTurn({
      season: 1,
      totalSeasons: 12,
      teamId: myTeamId,
      phase: 'pick',
      deadline: now + 45000,
      serverNow: now,
    });
  }, [myTeamId]);

  // Sambungkan territoryService ke konteks
  useEffect(() => {
    territoryService.setListener({
      onPick: (row, col) => {
        const tile = grid.find((t) => t.row === row && t.col === col);
        if (tile) setSelectedTile(tile);
      },
      onVote: (key) => {
        voteAnswer(key);
      },
      onSubmit: (key) => {
        submitFinalAnswer(key);
      },
    });
  }, [grid, voteAnswer, submitFinalAnswer]);

  const value = useMemo(
    () => ({
      grid,
      teams,
      turn,
      question,
      votes,
      voters,
      myVote,
      selectedTile,
      lastResult,
      myTeamId,
      isCaptain,
      mockRole,
      setMockRole,
      selectTile,
      confirmPickTile,
      voteAnswer,
      submitFinalAnswer,
      applyBotClaim,
      proceedToNextTurn,
      resetGame,
    }),
    [
      grid,
      teams,
      turn,
      question,
      votes,
      voters,
      myVote,
      selectedTile,
      lastResult,
      myTeamId,
      isCaptain,
      mockRole,
      selectTile,
      confirmPickTile,
      voteAnswer,
      submitFinalAnswer,
      applyBotClaim,
      proceedToNextTurn,
      resetGame,
    ],
  );

  return <TerritoryContext.Provider value={value}>{children}</TerritoryContext.Provider>;
};

export const useTerritory = () => {
  const context = useContext(TerritoryContext);
  if (!context) {
    throw new Error('useTerritory harus digunakan di dalam TerritoryProvider');
  }
  return context;
};
