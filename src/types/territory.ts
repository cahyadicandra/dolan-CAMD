import { AnswerKey, AnswerOption, QuizQuestion } from './index';

export type TeamId = 'A' | 'B' | 'C' | 'D';

export interface Team {
  id: TeamId;
  name: string;
  color: string;
  tiles: number;
  score: number;
  captainId: string;
  memberIds: string[];
}

export interface Tile {
  row: number;
  col: number;
  value: 100 | 200 | 300 | 500;
  ownerTeamId?: TeamId;
  isBarn: boolean;
}

export interface TerritoryTurn {
  season: number;
  totalSeasons: number;
  teamId: TeamId;
  phase: 'pick' | 'discuss' | 'reveal';
  tile?: Tile;
  deadline: number;
  serverNow: number;
}

export type VoteTally = Record<AnswerKey, number>;

export interface TerritoryResult {
  correct: boolean;
  correctKey: AnswerKey;
  explanation: string;
  tile: Tile;
  teams: Team[];
}

export interface TerritoryPlayer {
  id: string;
  name: string;
  initials?: string;
  avatar?: string;
  isCaptain?: boolean;
  teamId?: TeamId;
}

export interface TerritoryState {
  grid: Tile[];
  teams: Team[];
  turn: TerritoryTurn;
  me: TerritoryPlayer;
}

export interface TerritoryQuestion extends QuizQuestion {
  tileRow?: number;
  tileCol?: number;
  tilePoints?: number;
}
