import { Scene } from "phaser";
import { CONSTANTS } from "../game/constants.js";
import type { TetrisPiece } from "../game/constants.js";
import { BoardManager } from "../game/BoardManager.js";

export class GameScene extends Scene {
    private boardManager!: BoardManager;
    private blockSize: number = CONSTANTS.BLOCK_SIZE;
    private boardOffsetX: number = 60;
    private boardOffsetY: number = 60;
    private gfxBoard: Phaser.GameObjects.Graphics | null = null;
    private gfxNext: Phaser.GameObjects.Graphics | null = null;
    private textScore!: Phaser.GameObjects.Text;
    private textLevel!: Phaser.GameObjects.Text;
    private textLines!: Phaser.GameObjects.Text;
    private textGameOver!: Phaser.GameObjects.Text;
    private textPause!: Phaser.GameObjects.Text;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private dropTimer!: Phaser.Time.TimerEvent;
    private moveTimer!: { [key: string]: number };
    private keyDelay: number = CONSTANTS.KEY_DELAY;

    constructor() {
        super({ key: "GameScene" });
        this.moveTimer = {};
    }

    create(): void {
        this.boardManager = new BoardManager();
        
        this.boardManager.onGameOver = () => {
            this.textGameOver.setVisible(true);
            this.dropTimer.paused = true;
        };
        
        this.boardManager.onLinesCleared = () => {
            this.updateUI();
        };
        
        this.boardManager.start();
        
        this.gfxBoard = this.add.graphics();
        this.gfxNext = this.add.graphics();
        
        this.createUI();
        this.setupControls();
        this.setupTimers();
        
        this.drawBoard();
        this.drawNextPiece();
    }

    update(): void {
        if (!this.boardManager) return;
        
        const state = this.boardManager.getState();
        
        if (state.gameOver || state.isPaused) return;
        
        this.handleInput();
        this.drawBoard();
        this.drawNextPiece();
    }

    private createUI(): void {
        this.add.rectangle(
            this.boardOffsetX - 5,
            this.boardOffsetY - 5,
            CONSTANTS.BOARD_WIDTH * this.blockSize + 10,
            CONSTANTS.BOARD_HEIGHT * this.blockSize + 10,
            0x222222
        );
        
        const nextPieceX = this.boardOffsetX + CONSTANTS.BOARD_WIDTH * this.blockSize + 50;
        const nextPieceY = this.boardOffsetY;
        
        this.add.rectangle(
            nextPieceX,
            nextPieceY,
            150,
            150,
            0x222222
        );
        
        this.add.text(
            nextPieceX,
            nextPieceY - 30,
            "NEXT",
            {
                fontSize: "20px",
                color: "#ffffff",
                fontStyle: "bold"
            }
        ).setOrigin(0.5);
        
        const statsX = nextPieceX;
        const statsY = nextPieceY + 180;
        
        this.add.text(
            statsX - 60,
            statsY,
            "SCORE",
            {
                fontSize: "16px",
                color: "#ffffff"
            }
        ).setOrigin(0, 0.5);
        
        this.textScore = this.add.text(
            statsX + 50,
            statsY,
            "0",
            {
                fontSize: "20px",
                color: "#ffff00",
                fontStyle: "bold"
            }
        ).setOrigin(1, 0.5);
        
        this.add.text(
            statsX - 60,
            statsY + 30,
            "LEVEL",
            {
                fontSize: "16px",
                color: "#ffffff"
            }
        ).setOrigin(0, 0.5);
        
        this.textLevel = this.add.text(
            statsX + 50,
            statsY + 30,
            "1",
            {
                fontSize: "20px",
                color: "#00ff00",
                fontStyle: "bold"
            }
        ).setOrigin(1, 0.5);
        
        this.add.text(
            statsX - 60,
            statsY + 60,
            "LINES",
            {
                fontSize: "16px",
                color: "#ffffff"
            }
        ).setOrigin(0, 0.5);
        
        this.textLines = this.add.text(
            statsX + 50,
            statsY + 60,
            "0",
            {
                fontSize: "20px",
                color: "#ff00ff",
                fontStyle: "bold"
            }
        ).setOrigin(1, 0.5);
        
        this.textGameOver = this.add.text(
            this.boardOffsetX + (CONSTANTS.BOARD_WIDTH * this.blockSize) / 2,
            this.boardOffsetY + (CONSTANTS.BOARD_HEIGHT * this.blockSize) / 2,
            "GAME OVER",
            {
                fontSize: "32px",
                color: "#ff0000",
                fontStyle: "bold",
                stroke: "#ffffff",
                strokeThickness: 2
            }
        ).setOrigin(0.5).setVisible(false);
        
        this.textPause = this.add.text(
            this.boardOffsetX + (CONSTANTS.BOARD_WIDTH * this.blockSize) / 2,
            this.boardOffsetY + (CONSTANTS.BOARD_HEIGHT * this.blockSize) / 2 - 50,
            "PAUSED",
            {
                fontSize: "32px",
                color: "#ffff00",
                fontStyle: "bold",
                stroke: "#000000",
                strokeThickness: 2
            }
        ).setOrigin(0.5).setVisible(false);
    }

    private setupControls(): void {
        if (!this.input.keyboard) return;
        
        this.cursors = this.input.keyboard.createCursorKeys();
        
        this.input.keyboard.on("keydown-SPACE", () => {
            this.boardManager.pause();
            const state = this.boardManager.getState();
            this.textPause.setVisible(state.isPaused);
            this.updateUI();
        });
        
        this.input.keyboard.on("keydown-R", () => {
            this.boardManager.restart();
            this.updateUI();
        });
    }

    private setupTimers(): void {
        this.dropTimer = this.time.addEvent({
            delay: this.getDropDelay(),
            callback: () => {
                this.boardManager.dropPiece();
            },
            loop: true
        });
    }

    private handleInput(): void {
        const currentTime = this.time.now;
        const state = this.boardManager.getState();
        
        if (state.gameOver || state.isPaused) return;
        
        if (this.input.keyboard && Phaser.Input.Keyboard.JustDown(this.cursors.left!)) {
            this.boardManager.movePiece(-1, 0);
        } else if (this.cursors.left && this.cursors.left.isDown) {
            if (!this.moveTimer.left || currentTime - this.moveTimer.left > this.keyDelay) {
                this.boardManager.movePiece(-1, 0);
                this.moveTimer.left = currentTime;
            }
        } else {
            delete this.moveTimer.left;
        }
        
        if (this.input.keyboard && Phaser.Input.Keyboard.JustDown(this.cursors.right!)) {
            this.boardManager.movePiece(1, 0);
        } else if (this.cursors.right && this.cursors.right.isDown) {
            if (!this.moveTimer.right || currentTime - this.moveTimer.right > this.keyDelay) {
                this.boardManager.movePiece(1, 0);
                this.moveTimer.right = currentTime;
            }
        } else {
            delete this.moveTimer.right;
        }
        
        if (this.cursors.down && this.cursors.down.isDown) {
            if (!this.moveTimer.down || currentTime - this.moveTimer.down > this.keyDelay / 3) {
                this.boardManager.dropPiece();
                this.moveTimer.down = currentTime;
            }
        } else {
            delete this.moveTimer.down;
        }
        
        if (this.input.keyboard && this.cursors.up && Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
            this.boardManager.rotatePiece();
        }
    }

    private drawBoard(): void {
        if (!this.gfxBoard) return;
        
        this.gfxBoard.clear();
        
        const state = this.boardManager.getState();
        this.drawGrid(this.gfxBoard, state.board, this.boardOffsetX, this.boardOffsetY);
        
        if (state.currentPiece) {
            this.drawPiece(this.gfxBoard, state.currentPiece, this.boardOffsetX, this.boardOffsetY);
        }
    }

    private drawNextPiece(): void {
        if (!this.gfxNext) return;
        
        this.gfxNext.clear();
        
        const state = this.boardManager.getState();
        const nextPieceX = this.boardOffsetX + CONSTANTS.BOARD_WIDTH * this.blockSize + 50;
        const nextPieceY = this.boardOffsetY + 30;
        
        if (state.nextPiece) {
            this.drawGridOverlay(this.gfxNext, state.nextPiece, nextPieceX, nextPieceY, 0xffffff);
        }
    }

    private drawGrid(gfx: Phaser.GameObjects.Graphics, board: number[][], offsetX: number, offsetY: number): void {
        for (let row = 0; row < CONSTANTS.BOARD_HEIGHT; row++) {
            for (let col = 0; col < CONSTANTS.BOARD_WIDTH; col++) {
                const x = offsetX + col * this.blockSize;
                const y = offsetY + row * this.blockSize;
                
                gfx.lineStyle(1, 0x444444);
                gfx.strokeRect(x, y, this.blockSize, this.blockSize);
                
                const cellColor = board[row][col];
                if (cellColor !== 0) {
                    gfx.fillStyle(cellColor);
                    gfx.fillRect(x + 2, y + 2, this.blockSize - 4, this.blockSize - 4);
                    
                    gfx.lineStyle(1, 0xffffff, 0.3);
                    gfx.strokeRect(x + 2, y + 2, this.blockSize - 4, this.blockSize - 4);
                }
            }
        }
    }

    private drawPiece(gfx: Phaser.GameObjects.Graphics, piece: TetrisPiece, offsetX: number, offsetY: number): void {
        const { shape, x, y, color } = piece;
        
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const drawX = offsetX + (x + col) * this.blockSize;
                    const drawY = offsetY + (y + row) * this.blockSize;
                    
                    gfx.fillStyle(color);
                    gfx.fillRect(drawX + 2, drawY + 2, this.blockSize - 4, this.blockSize - 4);
                    
                    gfx.lineStyle(1, 0xffffff, 0.3);
                    gfx.strokeRect(drawX + 2, drawY + 2, this.blockSize - 4, this.blockSize - 4);
                }
            }
        }
    }

    private drawGridOverlay(gfx: Phaser.GameObjects.Graphics, shape: number[][], offsetX: number, offsetY: number, color: number): void {
        const shapeWidth = shape[0].length;
        const shapeHeight = shape.length;

        const overlaySize = this.blockSize * 0.8;
        const totalWidth = shapeWidth * overlaySize;
        const totalHeight = shapeHeight * overlaySize;
        
        const startX = offsetX - totalWidth / 2;
        const startY = offsetY - totalHeight / 2;

        for (let row = 0; row < shapeHeight; row++) {
            for (let col = 0; col < shapeWidth; col++) {
                if (shape[row][col]) {
                    const x = startX + col * overlaySize;
                    const y = startY + row * overlaySize;
                    
                    gfx.fillStyle(color);
                    gfx.fillRect(x, y, overlaySize, overlaySize);
                }
            }
        }
    }

    private updateUI(): void {
        const state = this.boardManager.getState();
        
        this.textScore.setText(state.score.toString());
        this.textLevel.setText(state.level.toString());
        this.textLines.setText(state.lines.toString());
        
        this.textGameOver.setVisible(state.gameOver);
        
        if (this.dropTimer) {
            const newDelay = this.getDropDelay();
            if (this.dropTimer.delay !== newDelay) {
                this.dropTimer.reset({
                    delay: newDelay,
                    callback: () => {
                        this.boardManager.dropPiece();
                    },
                    loop: true
                });
            }
        }
    }

    private getDropDelay(): number {
        const state = this.boardManager.getState();
        return Math.max(100, CONSTANTS.INITIAL_DROP_DELAY - (state.level - 1) * 50);
    }
}