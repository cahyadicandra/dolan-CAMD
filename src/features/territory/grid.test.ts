import {
  SIZE,
  BARN,
  neighbors,
  initialGrid,
  sproutTiles,
  canPick,
  teamScore,
  claimTile,
  getTile,
} from './grid';

// Lightweight assertions compatible with Jest for when Jest types are not yet installed by Cahya
function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function expect<T>(actual: T) {
  return {
    toBe(expected: T) {
      assert(actual === expected, `Expected ${expected}, but got ${actual}`);
    },
    toEqual(expected: any) {
      const match = JSON.stringify(actual) === JSON.stringify(expected);
      assert(match, `Expected ${JSON.stringify(expected)}, but got ${JSON.stringify(actual)}`);
    },
    toHaveLength(len: number) {
      assert(
        Array.isArray(actual) && actual.length === len,
        `Expected length ${len}, but got ${(actual as any)?.length}`
      );
    },
  };
}

export function runGridTests() {
  console.log('🧪 Menjalankan Unit Test Logika Grid...');

  // Test 1
  expect(SIZE).toBe(5);
  expect(BARN).toEqual({ row: 2, col: 2 });
  console.log('  ✓ Ukuran grid 5x5 dan Lumbung di (2, 2)');

  // Test 2
  const cornerNeighbors = neighbors(0, 0);
  expect(cornerNeighbors).toHaveLength(2);
  const centerNeighbors = neighbors(2, 2);
  expect(centerNeighbors).toHaveLength(4);
  console.log('  ✓ Fungsi neighbors() membatasi koordinat di tepi/sudut');

  // Test 3
  const grid = initialGrid();
  expect(grid).toHaveLength(25);
  expect(getTile(grid, 0, 0)?.ownerTeamId).toBe('A');
  expect(getTile(grid, 0, 4)?.ownerTeamId).toBe('B');
  expect(getTile(grid, 4, 4)?.ownerTeamId).toBe('C');
  expect(getTile(grid, 4, 0)?.ownerTeamId).toBe('D');
  expect(getTile(grid, 2, 2)?.value).toBe(500);
  console.log('  ✓ initialGrid() 25 petak, 4 tim di sudut, Lumbung 500 di tengah');

  // Test 4
  const sproutsA = sproutTiles(grid, 'A');
  expect(sproutsA).toHaveLength(2); // (1,0) dan (0,1)
  expect(canPick(grid, 'A', 0, 1)).toBe(true);
  expect(canPick(grid, 'A', 1, 0)).toBe(true);
  expect(canPick(grid, 'A', 0, 4)).toBe(false); // petak lawan
  expect(canPick(grid, 'A', 2, 2)).toBe(false); // lumbung belum terjangkau
  console.log('  ✓ sproutTiles() & canPick() hanya valid untuk petak tunas kosong bersebelahan');

  // Test 5
  let testGrid = initialGrid();
  testGrid = claimTile(testGrid, 'A', 1, 0);
  testGrid = claimTile(testGrid, 'A', 1, 1);
  testGrid = claimTile(testGrid, 'A', 1, 2); // tepat di atas lumbung (2,2)
  expect(canPick(testGrid, 'A', 2, 2)).toBe(true);
  console.log('  ✓ Lumbung (2, 2) dapat dipilih setelah sawah tim terhubung');

  // Test 6
  let scoreGrid = initialGrid();
  expect(teamScore(scoreGrid, 'A')).toEqual({ tiles: 1, score: 100 });
  scoreGrid = claimTile(scoreGrid, 'A', 1, 2);
  expect(teamScore(scoreGrid, 'A')).toEqual({ tiles: 2, score: 400 });
  console.log('  ✓ teamScore() menghitung skor dan total petak dengan benar');

  console.log('✅ Semua Unit Test Grid Berhasil (100% Pass)!');
}

// Eksekusi fungsi test untuk memvalidasi logika
runGridTests();
