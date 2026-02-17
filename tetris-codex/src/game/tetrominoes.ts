export interface TetrominoDef {
  id: number;
  color: number;
  matrix: number[][];
}

export const TETROMINOES: TetrominoDef[] = [
  { id: 1, color: 0x35a7ff, matrix: [[1, 1, 1, 1]] },
  { id: 2, color: 0xff5964, matrix: [[1, 0, 0], [1, 1, 1]] },
  { id: 3, color: 0x6bf178, matrix: [[0, 0, 1], [1, 1, 1]] },
  { id: 4, color: 0xffca3a, matrix: [[1, 1], [1, 1]] },
  { id: 5, color: 0x8ac926, matrix: [[0, 1, 1], [1, 1, 0]] },
  { id: 6, color: 0x1982c4, matrix: [[0, 1, 0], [1, 1, 1]] },
  { id: 7, color: 0x9d4edd, matrix: [[1, 1, 0], [0, 1, 1]] }
];

export const COLORS_BY_ID = new Map<number, number>(
  TETROMINOES.map((tetromino) => [tetromino.id, tetromino.color])
);

export function cloneMatrix(matrix: number[][]): number[][] {
  return matrix.map((row) => [...row]);
}

export function rotateMatrixCW(matrix: number[][]): number[][] {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      rotated[x][rows - 1 - y] = matrix[y][x];
    }
  }

  return rotated;
}

export function rotateMatrixCCW(matrix: number[][]): number[][] {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      rotated[cols - 1 - x][y] = matrix[y][x];
    }
  }

  return rotated;
}
