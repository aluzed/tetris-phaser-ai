import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  LINES_PER_LEVEL,
  SCORE_DOUBLE,
  SCORE_SINGLE,
  SCORE_TETRIS,
  SCORE_TRIPLE
} from './constants';
import type { Board, GameSnapshot, Piece } from './types';
import { cloneMatrix, rotateMatrixCCW, rotateMatrixCW, TETROMINOES } from './tetrominoes';

const SCORE_BY_CLEAR_COUNT = [0, SCORE_SINGLE, SCORE_DOUBLE, SCORE_TRIPLE, SCORE_TETRIS];

export class TetrisEngine {
  private board: Board;
  private activePiece: Piece;
  private nextPiece: Piece;
  private bag: number[];

  private score = 0;
  private level = 1;
  private lines = 0;
  private isGameOver = false;

  constructor() {
    this.board = this.createEmptyBoard();
    this.bag = [];
    this.activePiece = this.createPieceFromBag();
    this.nextPiece = this.createPieceFromBag();

    if (this.collides(this.activePiece, 0, 0, this.activePiece.shape)) {
      this.isGameOver = true;
    }
  }

  public restart(): void {
    this.board = this.createEmptyBoard();
    this.bag = [];
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.isGameOver = false;
    this.activePiece = this.createPieceFromBag();
    this.nextPiece = this.createPieceFromBag();

    if (this.collides(this.activePiece, 0, 0, this.activePiece.shape)) {
      this.isGameOver = true;
    }
  }

  public moveLeft(): boolean {
    return this.tryMove(-1, 0);
  }

  public moveRight(): boolean {
    return this.tryMove(1, 0);
  }

  public softDrop(): boolean {
    if (this.tryMove(0, 1)) {
      return true;
    }

    this.lockPiece();
    return false;
  }

  public hardDrop(): void {
    if (this.isGameOver) {
      return;
    }

    let droppedRows = 0;
    while (this.tryMove(0, 1)) {
      droppedRows += 1;
    }

    this.score += droppedRows * 2;
    this.lockPiece();
  }

  public rotateCW(): boolean {
    return this.tryRotate(rotateMatrixCW(this.activePiece.shape));
  }

  public rotateCCW(): boolean {
    return this.tryRotate(rotateMatrixCCW(this.activePiece.shape));
  }

  public tick(): void {
    if (!this.isGameOver) {
      this.softDrop();
    }
  }

  public getSnapshot(): GameSnapshot {
    return {
      board: this.board.map((row) => [...row]),
      activePiece: {
        id: this.activePiece.id,
        shape: cloneMatrix(this.activePiece.shape),
        x: this.activePiece.x,
        y: this.activePiece.y
      },
      nextPiece: {
        id: this.nextPiece.id,
        shape: cloneMatrix(this.nextPiece.shape),
        x: this.nextPiece.x,
        y: this.nextPiece.y
      },
      score: this.score,
      level: this.level,
      lines: this.lines,
      isGameOver: this.isGameOver
    };
  }

  private tryMove(offsetX: number, offsetY: number): boolean {
    if (this.isGameOver) {
      return false;
    }

    if (!this.collides(this.activePiece, offsetX, offsetY, this.activePiece.shape)) {
      this.activePiece.x += offsetX;
      this.activePiece.y += offsetY;
      return true;
    }

    return false;
  }

  private tryRotate(newShape: number[][]): boolean {
    if (this.isGameOver) {
      return false;
    }

    const wallKickOffsets = [0, -1, 1, -2, 2];

    for (const offset of wallKickOffsets) {
      if (!this.collides(this.activePiece, offset, 0, newShape)) {
        this.activePiece.shape = newShape;
        this.activePiece.x += offset;
        return true;
      }
    }

    return false;
  }

  private lockPiece(): void {
    for (let y = 0; y < this.activePiece.shape.length; y += 1) {
      for (let x = 0; x < this.activePiece.shape[y].length; x += 1) {
        if (this.activePiece.shape[y][x] === 0) {
          continue;
        }

        const boardX = this.activePiece.x + x;
        const boardY = this.activePiece.y + y;

        if (boardY < 0) {
          this.isGameOver = true;
          return;
        }

        this.board[boardY][boardX] = this.activePiece.id;
      }
    }

    const cleared = this.clearLines();
    this.updateScore(cleared);

    this.activePiece = this.nextPiece;
    this.nextPiece = this.createPieceFromBag();

    if (this.collides(this.activePiece, 0, 0, this.activePiece.shape)) {
      this.isGameOver = true;
    }
  }

  private clearLines(): number {
    let cleared = 0;

    for (let y = BOARD_HEIGHT - 1; y >= 0; y -= 1) {
      const full = this.board[y].every((cell) => cell !== 0);

      if (!full) {
        continue;
      }

      this.board.splice(y, 1);
      this.board.unshift(Array(BOARD_WIDTH).fill(0));
      cleared += 1;
      y += 1;
    }

    this.lines += cleared;
    this.level = Math.floor(this.lines / LINES_PER_LEVEL) + 1;

    return cleared;
  }

  private updateScore(linesCleared: number): void {
    this.score += (SCORE_BY_CLEAR_COUNT[linesCleared] ?? 0) * this.level;
  }

  private collides(piece: Piece, offsetX: number, offsetY: number, shape: number[][]): boolean {
    for (let y = 0; y < shape.length; y += 1) {
      for (let x = 0; x < shape[y].length; x += 1) {
        if (shape[y][x] === 0) {
          continue;
        }

        const nextX = piece.x + x + offsetX;
        const nextY = piece.y + y + offsetY;

        if (nextX < 0 || nextX >= BOARD_WIDTH || nextY >= BOARD_HEIGHT) {
          return true;
        }

        if (nextY >= 0 && this.board[nextY][nextX] !== 0) {
          return true;
        }
      }
    }

    return false;
  }

  private createPieceFromBag(): Piece {
    if (this.bag.length === 0) {
      this.refillBag();
    }

    const id = this.bag.pop()!;
    const definition = TETROMINOES.find((t) => t.id === id)!;
    const shape = cloneMatrix(definition.matrix);
    const x = Math.floor((BOARD_WIDTH - shape[0].length) / 2);

    return {
      id,
      shape,
      x,
      y: -this.getSpawnOffsetY(shape)
    };
  }

  private getSpawnOffsetY(shape: number[][]): number {
    for (let y = 0; y < shape.length; y += 1) {
      if (shape[y].some((cell) => cell !== 0)) {
        return y;
      }
    }

    return 0;
  }

  private refillBag(): void {
    this.bag = TETROMINOES.map((t) => t.id);

    for (let i = this.bag.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
    }
  }

  private createEmptyBoard(): Board {
    return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0));
  }
}
