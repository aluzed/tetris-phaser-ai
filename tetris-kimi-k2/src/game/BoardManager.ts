import { CONSTANTS } from './constants.js';
import type { TetrisPiece, GameState } from './constants.js';
import { TetrisPieceData } from './TetrisPieceData.js';

export class BoardManager {
    private state: GameState;
    public onLinesCleared: (lines: number) => void = () => {};
    public onGameOver: () => void = () => {};

    constructor() {
        this.state = {
            board: this.createEmptyBoard(),
            currentPiece: null,
            nextPiece: TetrisPieceData.getRandomShape().shape,
            score: 0,
            level: 1,
            lines: 0,
            gameOver: false,
            isPaused: false
        };
    }

    getState(): GameState {
        return { ...this.state };
    }

    start(): void {
        this.state.gameOver = false;
        this.state.board = this.createEmptyBoard();
        this.state.score = 0;
        this.state.level = 1;
        this.state.lines = 0;
        this.state.isPaused = false;
        this.spawnNewPiece();
    }

    pause(): void {
        this.state.isPaused = !this.state.isPaused;
    }

    restart(): void {
        this.start();
    }

    spawnNewPiece(): void {
        const randomPiece = TetrisPieceData.getRandomShape();
        
        this.state.currentPiece = {
            x: TetrisPieceData.initialX,
            y: TetrisPieceData.initialY,
            shape: this.state.nextPiece,
            color: randomPiece.color
        };
        
        this.state.nextPiece = TetrisPieceData.getRandomShape().shape;

        if (this.checkCollision(this.state.currentPiece, 0, 0)) {
            this.state.gameOver = true;
            this.state.currentPiece = null;
            this.onGameOver();
        }
    }

    movePiece(dx: number, dy: number): boolean {
        if (!this.state.currentPiece || this.state.gameOver || this.state.isPaused) return false;

        if (this.checkCollision(this.state.currentPiece, dx, dy)) {
            if (dy > 0) {
                this.lockPiece();
                return false;
            }
            return false;
        }

        this.state.currentPiece.x += dx;
        this.state.currentPiece.y += dy;
        return true;
    }

    dropPiece(): boolean {
        if (!this.state.currentPiece || this.state.gameOver || this.state.isPaused) return false;

        return this.movePiece(0, 1);
    }

    hardDrop(): number {
        if (!this.state.currentPiece || this.state.gameOver || this.state.isPaused) return 0;

        let dropDistance = 0;
        while (this.movePiece(0, 1)) {
            dropDistance++;
        }

        this.state.score += dropDistance * 2;
        return dropDistance;
    }

    rotatePiece(): boolean {
        if (!this.state.currentPiece || this.state.gameOver || this.state.isPaused) return false;

        const rotatedShape = TetrisPieceData.rotate(this.state.currentPiece.shape);

        if (!this.checkCollision({
            ...this.state.currentPiece,
            shape: rotatedShape
        }, 0, 0)) {
            this.state.currentPiece.shape = rotatedShape;
            return true;
        }

        for (let dx of [-1, 1, -2, 2]) {
            const testPiece = {
                ...this.state.currentPiece,
                shape: rotatedShape,
                x: this.state.currentPiece.x + dx
            };
            if (!this.checkCollision(testPiece, 0, 0)) {
                this.state.currentPiece.shape = rotatedShape;
                this.state.currentPiece.x += dx;
                return true;
            }
        }

        return false;
    }

    private lockPiece(): void {
        if (!this.state.currentPiece) return;

        const { shape, x, y, color } = this.state.currentPiece;
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const boardY = y + row;
                    const boardX = x + col;
                    if (boardY >= 0 && boardY < CONSTANTS.BOARD_HEIGHT && 
                        boardX >= 0 && boardX < CONSTANTS.BOARD_WIDTH) {
                        this.state.board[boardY][boardX] = color;
                    }
                }
            }
        }

        this.clearLines();
        this.spawnNewPiece();
    }

    private clearLines(): void {
        let linesCleared = 0;

        for (let row = CONSTANTS.BOARD_HEIGHT - 1; row >= 0; row--) {
            if (this.state.board[row].every(cell => cell !== 0)) {
                this.state.board.splice(row, 1);
                this.state.board.unshift(new Array(CONSTANTS.BOARD_WIDTH).fill(0));
                linesCleared++;
                row++;
            }
        }

        if (linesCleared > 0) {
            this.state.lines += linesCleared;
            this.state.level = Math.floor(this.state.lines / 10) + 1;
            this.state.score += this.calculateScore(linesCleared);
            this.onLinesCleared(linesCleared);
        }
    }

    private calculateScore(lines: number): number {
        const baseScores = [0, 100, 300, 500, 800];
        return baseScores[lines] * this.state.level;
    }

    private checkCollision(piece: TetrisPiece | null, dx: number, dy: number): boolean {
        if (!piece) return false;

        const { shape, x, y } = piece;
        const newX = x + dx;
        const newY = y + dy;

        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const boardX = newX + col;
                    const boardY = newY + row;

                    if (boardX < 0 || boardX >= CONSTANTS.BOARD_WIDTH || 
                        boardY >= CONSTANTS.BOARD_HEIGHT ||
                        boardY < 0) {
                        return true;
                    }

                    if (boardY >= 0 && this.state.board[boardY][boardX] !== 0) {
                        return true;
                    }
                }
            }
        }

        return false;
    }

    private createEmptyBoard(): number[][] {
        return Array(CONSTANTS.BOARD_HEIGHT).fill(null).
            map(() => Array(CONSTANTS.BOARD_WIDTH).fill(0));
    }
}