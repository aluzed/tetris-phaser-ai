export type Cell = number;
export type Board = Cell[][];

export interface Piece {
  id: number;
  shape: number[][];
  x: number;
  y: number;
}

export interface GameSnapshot {
  board: Board;
  activePiece: Piece;
  nextPiece: Piece;
  score: number;
  level: number;
  lines: number;
  isGameOver: boolean;
}
