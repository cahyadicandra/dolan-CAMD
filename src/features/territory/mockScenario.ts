import { TeamId, Tile } from '../../types/territory';
import { sproutTiles, claimTile } from './grid';

export const MOCK_ROOM_CODE = '615207';

export interface BotAction {
  teamId: TeamId;
  pickedTile: Tile;
  isCorrect: boolean;
}

/**
 * Mensimulasikan giliran bot untuk Tim B, C, atau D
 * - Memilih petak tunas acak
 * - Akurasi jawaban 60% benar
 */
export function simulateBotTurn(grid: Tile[], teamId: TeamId): BotAction | null {
  const sprouts = sproutTiles(grid, teamId);
  if (sprouts.length === 0) return null;

  // Pilih petak tunas acak
  const randomIndex = Math.floor(Math.random() * sprouts.length);
  const pickedTile = sprouts[randomIndex];

  // 60% peluang benar
  const isCorrect = Math.random() < 0.6;

  return {
    teamId,
    pickedTile,
    isCorrect,
  };
}

/**
 * Terapkan hasil aksi bot ke grid
 */
export function applyBotActionToGrid(grid: Tile[], botAction: BotAction): Tile[] {
  if (botAction.isCorrect) {
    return claimTile(grid, botAction.teamId, botAction.pickedTile.row, botAction.pickedTile.col);
  }
  return grid;
}
