import { TeamId, Tile } from '../../types/territory';

export const SIZE = 5;
export const BARN = { row: 2, col: 2 };

/**
 * Mengembalikan daftar koordinat tetangga [row, col] yang valid (atas, bawah, kiri, kanan)
 */
export function neighbors(r: number, c: number): [number, number][] {
  const deltas: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  return deltas
    .map(([dr, dc]) => [r + dr, c + dc] as [number, number])
    .filter(([row, col]) => row >= 0 && row < SIZE && col >= 0 && col < SIZE);
}

/**
 * Menghitung nilai poin petak berdasarkan jarak Manhattan ke Lumbung (pusat 2,2)
 */
export function calculateTileValue(row: number, col: number): 100 | 200 | 300 | 500 {
  if (row === BARN.row && col === BARN.col) {
    return 500;
  }
  const dist = Math.abs(row - BARN.row) + Math.abs(col - BARN.col);
  if (dist === 1) return 300;
  if (dist === 2) return 200;
  return 100;
}

/**
 * Membuat kondisi grid awal (5x5, 4 sudut milik tim, pusat adalah lumbung)
 */
export function initialGrid(): Tile[] {
  const tiles: Tile[] = [];

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const isBarn = r === BARN.row && c === BARN.col;
      const value = calculateTileValue(r, c);

      let ownerTeamId: TeamId | undefined = undefined;

      // 4 Sudut awal milik masing-masing tim
      if (r === 0 && c === 0) ownerTeamId = 'A'; // Pojok kiri atas
      else if (r === 0 && c === SIZE - 1) ownerTeamId = 'B'; // Pojok kanan atas
      else if (r === SIZE - 1 && c === SIZE - 1) ownerTeamId = 'C'; // Pojok kanan bawah
      else if (r === SIZE - 1 && c === 0) ownerTeamId = 'D'; // Pojok kiri bawah

      tiles.push({
        row: r,
        col: c,
        value,
        ownerTeamId,
        isBarn,
      });
    }
  }

  return tiles;
}

/**
 * Mengambil petak dari grid berdasarkan baris dan kolom
 */
export function getTile(grid: Tile[], r: number, c: number): Tile | undefined {
  return grid.find((tile) => tile.row === r && tile.col === c);
}

/**
 * Mencari semua petak tunas 🌱 (petak kosong & bersebelahan dengan petak milik tim)
 */
export function sproutTiles(grid: Tile[], team: TeamId): Tile[] {
  // Ambil semua petak milik tim tersebut
  const ownedTiles = grid.filter((t) => t.ownerTeamId === team);

  // Kumpulkan semua koordinat tetangga dari petak-petak milik tim
  const candidateNeighborKeys = new Set<string>();

  for (const owned of ownedTiles) {
    const adj = neighbors(owned.row, owned.col);
    for (const [nr, nc] of adj) {
      candidateNeighborKeys.add(`${nr},${nc}`);
    }
  }

  // Petak tunas adalah petak kosong (belum ada pemilik) yang ada di daftar candidateNeighborKeys
  return grid.filter((tile) => {
    if (tile.ownerTeamId !== undefined) return false;
    return candidateNeighborKeys.has(`${tile.row},${tile.col}`);
  });
}

/**
 * Memeriksa apakah petak pada (r, c) sah untuk dipilih oleh tim saat giliran
 */
export function canPick(grid: Tile[], team: TeamId, r: number, c: number): boolean {
  const sprouts = sproutTiles(grid, team);
  return sprouts.some((t) => t.row === r && t.col === c);
}

/**
 * Menghitung total petak dan total skor yang dimiliki oleh tim
 */
export function teamScore(grid: Tile[], team: TeamId): { tiles: number; score: number } {
  const teamTiles = grid.filter((t) => t.ownerTeamId === team);
  const score = teamTiles.reduce((acc, curr) => acc + curr.value, 0);

  return {
    tiles: teamTiles.length,
    score,
  };
}

/**
 * Memberikan petak kepada tim yang berhasil menjawab dengan benar (Pure Function)
 */
export function claimTile(grid: Tile[], team: TeamId, r: number, c: number): Tile[] {
  return grid.map((tile) => {
    if (tile.row === r && tile.col === c) {
      return {
        ...tile,
        ownerTeamId: team,
      };
    }
    return tile;
  });
}
