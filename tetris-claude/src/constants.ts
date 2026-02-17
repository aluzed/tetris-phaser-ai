export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 32;
export const BOARD_WIDTH = COLS * BLOCK_SIZE;
export const BOARD_HEIGHT = ROWS * BLOCK_SIZE;
export const SIDEBAR_WIDTH = 180;
export const GAME_WIDTH = BOARD_WIDTH + SIDEBAR_WIDTH;
export const GAME_HEIGHT = BOARD_HEIGHT;

export const COLORS: Record<string, number> = {
  I: 0x00f0f0,
  O: 0xf0f000,
  T: 0xa000f0,
  S: 0x00f000,
  Z: 0xf00000,
  J: 0x0000f0,
  L: 0xf0a000,
};

export const SHAPES: Record<string, number[][][]> = {
  I: [
    [[0,0],[1,0],[2,0],[3,0]],
    [[0,0],[0,1],[0,2],[0,3]],
  ],
  O: [
    [[0,0],[1,0],[0,1],[1,1]],
  ],
  T: [
    [[0,0],[1,0],[2,0],[1,1]],
    [[0,0],[0,1],[0,2],[1,1]],
    [[1,0],[0,1],[1,1],[2,1]],
    [[1,0],[1,1],[1,2],[0,1]],
  ],
  S: [
    [[1,0],[2,0],[0,1],[1,1]],
    [[0,0],[0,1],[1,1],[1,2]],
  ],
  Z: [
    [[0,0],[1,0],[1,1],[2,1]],
    [[1,0],[0,1],[1,1],[0,2]],
  ],
  J: [
    [[0,0],[0,1],[1,1],[2,1]],
    [[0,0],[1,0],[0,1],[0,2]],
    [[0,0],[1,0],[2,0],[2,1]],
    [[1,0],[1,1],[0,2],[1,2]],
  ],
  L: [
    [[2,0],[0,1],[1,1],[2,1]],
    [[0,0],[0,1],[0,2],[1,2]],
    [[0,0],[1,0],[2,0],[0,1]],
    [[0,0],[1,0],[1,1],[1,2]],
  ],
};

export const PIECE_TYPES = Object.keys(SHAPES);

export const DROP_INTERVAL_BASE = 800;
export const DROP_INTERVAL_MIN = 80;
export const DROP_SPEED_FACTOR = 50;
export const SOFT_DROP_INTERVAL = 50;
export const DAS_DELAY = 170;
export const ARR_DELAY = 50;
export const LOCK_DELAY = 500;

export const POINTS_SINGLE = 100;
export const POINTS_DOUBLE = 300;
export const POINTS_TRIPLE = 500;
export const POINTS_TETRIS = 800;
