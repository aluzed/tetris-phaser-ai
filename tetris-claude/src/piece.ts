import { SHAPES, PIECE_TYPES } from './constants';
import { Board } from './board';

export class Piece {
  type: string;
  rotation: number;
  x: number;
  y: number;

  constructor(type: string) {
    this.type = type;
    this.rotation = 0;
    this.x = 3;
    this.y = -1;
  }

  get blocks(): number[][] {
    return SHAPES[this.type][this.rotation];
  }

  canPlace(board: Board, dx: number, dy: number, rotation?: number): boolean {
    const rot = rotation !== undefined ? rotation : this.rotation;
    const shape = SHAPES[this.type][rot];
    for (const [bx, by] of shape) {
      if (board.isOccupied(this.x + bx + dx, this.y + by + dy)) {
        return false;
      }
    }
    return true;
  }

  move(dx: number, dy: number, board: Board): boolean {
    if (this.canPlace(board, dx, dy)) {
      this.x += dx;
      this.y += dy;
      return true;
    }
    return false;
  }

  rotate(board: Board): boolean {
    const totalRotations = SHAPES[this.type].length;
    const newRotation = (this.rotation + 1) % totalRotations;
    // Try normal rotation
    if (this.canPlace(board, 0, 0, newRotation)) {
      this.rotation = newRotation;
      return true;
    }
    // Wall kick: try shifting left/right
    for (const kick of [-1, 1, -2, 2]) {
      const shape = SHAPES[this.type][newRotation];
      let valid = true;
      for (const [bx, by] of shape) {
        if (board.isOccupied(this.x + bx + kick, this.y + by)) {
          valid = false;
          break;
        }
      }
      if (valid) {
        this.rotation = newRotation;
        this.x += kick;
        return true;
      }
    }
    return false;
  }

  lock(board: Board): void {
    for (const [bx, by] of this.blocks) {
      board.place(this.x + bx, this.y + by, this.type);
    }
  }

  static randomType(): string {
    return PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
  }
}
