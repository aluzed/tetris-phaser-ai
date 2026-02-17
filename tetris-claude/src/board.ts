import { COLS, ROWS } from './constants';

export type Cell = string | null;

export class Board {
  grid: Cell[][];

  constructor() {
    this.grid = this.createEmptyGrid();
  }

  createEmptyGrid(): Cell[][] {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  reset(): void {
    this.grid = this.createEmptyGrid();
  }

  isOccupied(x: number, y: number): boolean {
    if (x < 0 || x >= COLS || y >= ROWS) return true;
    if (y < 0) return false;
    return this.grid[y][x] !== null;
  }

  place(x: number, y: number, type: string): void {
    if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
      this.grid[y][x] = type;
    }
  }

  clearLines(): number {
    let cleared = 0;
    for (let row = ROWS - 1; row >= 0; row--) {
      if (this.grid[row].every(cell => cell !== null)) {
        this.grid.splice(row, 1);
        this.grid.unshift(Array(COLS).fill(null));
        cleared++;
        row++;
      }
    }
    return cleared;
  }
}
