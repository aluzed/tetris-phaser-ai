export const CONSTANTS = {
    BLOCK_SIZE: 30,
    BOARD_WIDTH: 10,
    BOARD_HEIGHT: 20,
    COLORS: {
        CYAN: 0x00FFFF,
        BLUE: 0x0000FF,
        ORANGE: 0xFF8C00,
        YELLOW: 0xFFFF00,
        GREEN: 0x00FF00,
        PURPLE: 0x800080,
        RED: 0xFF0000
    },
    KEY_DELAY: 150,
    INITIAL_DROP_DELAY: 1000
};

export type TetrisPiece = {
    x: number;
    y: number;
    shape: number[][];
    color: number;
};

export type GameState = {
    board: number[][];
    currentPiece: TetrisPiece | null;
    nextPiece: number[][];
    score: number;
    level: number;
    lines: number;
    gameOver: boolean;
    isPaused: boolean;
};