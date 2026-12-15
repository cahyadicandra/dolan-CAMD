import { describe, expect, test } from '@jest/globals';
import {
  BARN,
  SIZE,
  canPick,
  claimTile,
  getTile,
  initialGrid,
  neighbors,
  sproutTiles,
  teamScore,
} from './grid';

describe('Logika Grid Rebut Sawah (Territory Grid)', () => {
  test('ukuran grid 5x5 dan Lumbung di (2, 2)', () => {
    expect(SIZE).toBe(5);
    expect(BARN).toEqual({ row: 2, col: 2 });
  });

  test('neighbors() membatasi koordinat di sudut dan tengah', () => {
    expect(neighbors(0, 0)).toHaveLength(2);
    expect(neighbors(2, 2)).toHaveLength(4);
  });

  test('initialGrid() menghasilkan 25 petak, 4 tim di sudut, dan Lumbung 500 di tengah', () => {
    const grid = initialGrid();
    expect(grid).toHaveLength(25);
    expect(getTile(grid, 0, 0)?.ownerTeamId).toBe('A');
    expect(getTile(grid, 0, 4)?.ownerTeamId).toBe('B');
    expect(getTile(grid, 4, 4)?.ownerTeamId).toBe('C');
    expect(getTile(grid, 4, 0)?.ownerTeamId).toBe('D');
    expect(getTile(grid, 2, 2)?.value).toBe(500);
  });

  test('sproutTiles() & canPick() hanya valid untuk petak tunas kosong bersebelahan', () => {
    const grid = initialGrid();
    expect(sproutTiles(grid, 'A')).toHaveLength(2);
    expect(canPick(grid, 'A', 0, 1)).toBe(true);
    expect(canPick(grid, 'A', 1, 0)).toBe(true);
    expect(canPick(grid, 'A', 0, 4)).toBe(false);
    expect(canPick(grid, 'A', 2, 2)).toBe(false);
  });

  test('Lumbung (2, 2) dapat dipilih setelah sawah tim terhubung', () => {
    let testGrid = initialGrid();
    testGrid = claimTile(testGrid, 'A', 1, 0);
    testGrid = claimTile(testGrid, 'A', 1, 1);
    testGrid = claimTile(testGrid, 'A', 1, 2);
    expect(canPick(testGrid, 'A', 2, 2)).toBe(true);
  });

  test('teamScore() menghitung skor dan total petak dengan benar', () => {
    let scoreGrid = initialGrid();
    expect(teamScore(scoreGrid, 'A')).toEqual({ tiles: 1, score: 100 });
    scoreGrid = claimTile(scoreGrid, 'A', 1, 2);
    expect(teamScore(scoreGrid, 'A')).toEqual({ tiles: 2, score: 400 });
  });
});
