import { isJawabanBenar, kunciSebagaiArray } from '../utils/soal';
import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { AnswerKey } from '../types';
import {
  Tile,
  Team,
  TeamId,
  TerritoryTurn,
  TerritoryResult,
  TerritoryQuestion,
  VoteTally,
} from '../types/territory';
import { initialGrid, claimTile, teamScore, sproutTiles, canPick } from '../features/territory/grid';
import { INITIAL_TEAMS, TERRITORY_QUESTIONS } from '../data/territory';
import { territoryService } from '../services/territoryService';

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
  confirmPickTile: () => void;
  voteAnswer: (key: AnswerKey) => void;
  submitFinalAnswer: (key: AnswerKey) => void;
  proceedToNextTurn: () => void;
  resetGame: () => void;
}

const TerritoryContext = createContext<TerritoryContextType | null>(null);

const DEFAULT_VOTES: VoteTally = { A: 0, B: 0, C: 0, D: 0 };
const DEFAULT_VOTERS: Record<AnswerKey, string[]> = { A: [], B: [], C: [], D: [] };

export const TerritoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [grid, setGrid] = useState<Tile[]>(() => initialGrid());
  const [teams, setTeams] = useState<Team[]>(() => INITIAL_TEAMS);
  const [mockRole, setMockRole] = useState<'captain' | 'member'>('captain');
  const myTeamId: TeamId = 'A';
  const isCaptain = mockRole === 'captain';

  const [turn, setTurn] = useState<TerritoryTurn>({
    season: 1,
    totalSeasons: 12,
    teamId: 'A',
    phase: 'pick',
    deadline: Date.now() + 45000,
    serverNow: Date.now(),
  });

  const [selectedTile, setSelectedTile] = useState<Tile | null>(null);
  const [question, setQuestion] = useState<TerritoryQuestion | null>(null);
  const [votes, setVotes] = useState<VoteTally>(DEFAULT_VOTES);
  const [voters, setVoters] = useState<Record<AnswerKey, string[]>>(DEFAULT_VOTERS);
  const [myVote, setMyVote] = useState<AnswerKey | null>(null);
  const [lastResult, setLastResult] = useState<TerritoryResult | null>(null);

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
  }, [grid, turn, votes]);

  const selectTile = (tile: Tile | null) => {
    if (!tile) {
      setSelectedTile(null);
      return;
    }
    // Validasi apakah petak bisa dipilih oleh tim saat ini
    if (canPick(grid, turn.teamId, tile.row, tile.col)) {
      setSelectedTile(tile);
    }
  };

  const confirmPickTile = () => {
    if (!selectedTile) return;

    // Ambil soal yang sesuai dengan nomor musim tanam
    const qIndex = (turn.season - 1) % TERRITORY_QUESTIONS.length;
    const baseQ = TERRITORY_QUESTIONS[qIndex];
    const qWithTile: TerritoryQuestion = {
      ...baseQ,
      tileRow: selectedTile.row,
      tileCol: selectedTile.col,
      tilePoints: selectedTile.value,
      basePoints: selectedTile.value,
    };

    setQuestion(qWithTile);

    // Reset votes
    // Simulasi vote anggota tim lain secara otomatis
    const initialTally: VoteTally = { A: 0, B: 0, C: 0, D: 0 };
    const initialVoters: Record<AnswerKey, string[]> = { A: [], B: [], C: [], D: [] };

    // 2 teman tim memberikan saran (misal Siti Rahma dan Budi Santoso)
    const suggestedKey = kunciSebagaiArray(baseQ.correctKey)[0] ?? 'A';
    initialTally[suggestedKey] = 2;
    initialVoters[suggestedKey] = ['Siti R.', 'Budi S.'];

    setVotes(initialTally);
    setVoters(initialVoters);
    setMyVote(null);

    setTurn((prev) => ({
      ...prev,
      phase: 'discuss',
      tile: selectedTile,
      deadline: Date.now() + 40000,
    }));
  };

  const voteAnswer = (key: AnswerKey) => {
    setMyVote((prevMyVote) => {
      setVotes((prevTally) => {
        const nextTally = { ...prevTally };
        if (prevMyVote) {
          nextTally[prevMyVote] = Math.max(0, nextTally[prevMyVote] - 1);
        }
        nextTally[key] = (nextTally[key] || 0) + 1;
        return nextTally;
      });

      setVoters((prevVoters) => {
        const nextVoters = { ...prevVoters };
        if (prevMyVote) {
          nextVoters[prevMyVote] = (nextVoters[prevMyVote] || []).filter((n) => n !== 'Kamu');
        }
        nextVoters[key] = [...(nextVoters[key] || []), 'Kamu'];
        return nextVoters;
      });

      return key;
    });
  };

  const submitFinalAnswer = (key: AnswerKey) => {
    if (!question || !turn.tile) return;

    const isCorrect = isJawabanBenar(question.correctKey, key);
    const targetTile = turn.tile;

    let updatedGrid = grid;
    if (isCorrect) {
      updatedGrid = claimTile(grid, turn.teamId, targetTile.row, targetTile.col);
      setGrid(updatedGrid);
    }

    // Perbarui skor tim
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
  };

  const proceedToNextTurn = () => {
    const nextSeason = turn.season + 1;
    setSelectedTile(null);
    setQuestion(null);
    setLastResult(null);

    // Giliran berputar: Tim A -> B -> C -> D -> A ...
    const teamOrder: TeamId[] = ['A', 'B', 'C', 'D'];
    const currentTeamIndex = teamOrder.indexOf(turn.teamId);
    const nextTeamId = teamOrder[(currentTeamIndex + 1) % teamOrder.length];

    setTurn({
      season: nextSeason,
      totalSeasons: 12,
      teamId: nextTeamId,
      phase: nextTeamId === myTeamId ? 'pick' : 'pick', // watch diurus oleh router
      deadline: Date.now() + 45000,
      serverNow: Date.now(),
    });
  };

  const resetGame = () => {
    setGrid(initialGrid());
    setTeams(INITIAL_TEAMS);
    setSelectedTile(null);
    setQuestion(null);
    setVotes(DEFAULT_VOTES);
    setVoters(DEFAULT_VOTERS);
    setMyVote(null);
    setLastResult(null);
    setTurn({
      season: 1,
      totalSeasons: 12,
      teamId: 'A',
      phase: 'pick',
      deadline: Date.now() + 45000,
      serverNow: Date.now(),
    });
  };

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
    ]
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
