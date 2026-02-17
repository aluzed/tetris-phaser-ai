import Phaser from 'phaser';

const GRID_WIDTH = 10;
const GRID_HEIGHT = 20;
const CELL_SIZE = 30;

const COLORS = [
    0xff0000, // Red
    0x00ff00, // Green
    0x0000ff, // Blue
    0xffff00, // Yellow
    0xff00ff, // Magenta
    0x00ffff, // Cyan
    0xffa500  // Orange
];

const TETROMINOS = [
    // I
    [
        [0,0,0,0],
        [1,1,1,1],
        [0,0,0,0],
        [0,0,0,0]
    ],
    // J
    [
        [1,0,0],
        [1,1,1],
        [0,0,0]
    ],
    // L
    [
        [0,0,1],
        [1,1,1],
        [0,0,0]
    ],
    // O
    [
        [1,1],
        [1,1]
    ],
    // S
    [
        [0,1,1],
        [1,1,0],
        [0,0,0]
    ],
    // T
    [
        [0,1,0],
        [1,1,1],
        [0,0,0]
    ],
    // Z
    [
        [1,1,0],
        [0,1,1],
        [0,0,0]
    ]
];

export class GameScene extends Phaser.Scene {
    private grid: number[][] = [];
    private currentPiece: { shape: number[][]; x: number; y: number; color: number } | null = null;
    private nextPiece: { shape: number[][]; color: number } | null = null;
    private score: number = 0;
    private level: number = 1;
    private lines: number = 0;
    private fallTime: number = 0;
    private fallDelay: number = 1000;
    private graphics!: Phaser.GameObjects.Graphics;
    private scoreText!: Phaser.GameObjects.Text;
    private levelText!: Phaser.GameObjects.Text;
    private linesText!: Phaser.GameObjects.Text;
    private gameOver: boolean = false;

    constructor() {
        super({ key: 'GameScene' });
    }

    init() {
        this.grid = Array(GRID_HEIGHT).fill(0).map(() => Array(GRID_WIDTH).fill(0));
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.fallDelay = 1000;
        this.gameOver = false;
    }

    create() {
        this.graphics = this.add.graphics();
        this.createGrid();
        this.spawnNewPiece();
        this.spawnNextPiece();

        this.input.keyboard?.on('keydown-LEFT', () => this.movePiece(-1, 0));
        this.input.keyboard?.on('keydown-RIGHT', () => this.movePiece(1, 0));
        this.input.keyboard?.on('keydown-DOWN', () => this.movePiece(0, 1));
        this.input.keyboard?.on('keydown-UP', () => this.rotatePiece());
        this.input.keyboard?.on('keydown-SPACE', () => this.hardDrop());

        this.scoreText = this.add.text(650, 100, 'Score: 0', { fontSize: '24px', color: '#ff0' });
        this.levelText = this.add.text(650, 150, 'Level: 1', { fontSize: '24px', color: '#0ff' });
        this.linesText = this.add.text(650, 200, 'Lines: 0', { fontSize: '24px', color: '#0f0' });

        this.add.text(650, 300, 'CONTROLS', { fontSize: '28px', color: '#fff' }).setOrigin(0.5, 0);
        this.add.text(650, 350, '← → : Move', { fontSize: '20px', color: '#ccc' });
        this.add.text(650, 380, '↑ : Rotate', { fontSize: '20px', color: '#ccc' });
        this.add.text(650, 410, '↓ : Soft Drop', { fontSize: '20px', color: '#ccc' });
        this.add.text(650, 440, 'SPACE : Hard Drop', { fontSize: '20px', color: '#ccc' });
    }

    createGrid() {
        this.graphics.lineStyle(1, 0x333333);
        for (let y = 0; y < GRID_HEIGHT; y++) {
            for (let x = 0; x < GRID_WIDTH; x++) {
                this.graphics.strokeRect(x * CELL_SIZE + 50, y * CELL_SIZE + 50, CELL_SIZE, CELL_SIZE);
            }
        }
    }

    spawnNewPiece() {
        if (this.nextPiece) {
            this.currentPiece = {
                shape: this.nextPiece.shape,
                x: Math.floor(GRID_WIDTH / 2) - Math.floor(this.nextPiece.shape[0].length / 2),
                y: 0,
                color: this.nextPiece.color
            };
        } else {
            const shapeIndex = Math.floor(Math.random() * TETROMINOS.length);
            this.currentPiece = {
                shape: TETROMINOS[shapeIndex],
                x: Math.floor(GRID_WIDTH / 2) - Math.floor(TETROMINOS[shapeIndex][0].length / 2),
                y: 0,
                color: COLORS[shapeIndex]
            };
        }
        this.spawnNextPiece();
        
        if (this.checkCollision(this.currentPiece.x, this.currentPiece.y, this.currentPiece.shape)) {
            this.gameOver = true;
            this.add.text(400, 350, 'GAME OVER', { fontSize: '48px', color: '#f00' }).setOrigin(0.5);
        }
    }

    spawnNextPiece() {
        const shapeIndex = Math.floor(Math.random() * TETROMINOS.length);
        this.nextPiece = {
            shape: TETROMINOS[shapeIndex],
            color: COLORS[shapeIndex]
        };
    }

    update(_time: number, delta: number) {
        if (this.gameOver) return;

        this.fallTime += delta;
        if (this.fallTime >= this.fallDelay) {
            this.fallTime = 0;
            this.movePiece(0, 1);
        }

        this.draw();
    }

    draw() {
        this.graphics.clear();
        this.createGrid();

        for (let y = 0; y < GRID_HEIGHT; y++) {
            for (let x = 0; x < GRID_WIDTH; x++) {
                if (this.grid[y][x]) {
                    this.graphics.fillStyle(this.grid[y][x]);
                    this.graphics.fillRect(x * CELL_SIZE + 50, y * CELL_SIZE + 50, CELL_SIZE, CELL_SIZE);
                    this.graphics.lineStyle(2, 0xffffff);
                    this.graphics.strokeRect(x * CELL_SIZE + 50, y * CELL_SIZE + 50, CELL_SIZE, CELL_SIZE);
                }
            }
        }

        if (this.currentPiece) {
            this.graphics.fillStyle(this.currentPiece.color);
            for (let y = 0; y < this.currentPiece.shape.length; y++) {
                for (let x = 0; x < this.currentPiece.shape[y].length; x++) {
                    if (this.currentPiece.shape[y][x]) {
                        this.graphics.fillRect(
                            (this.currentPiece.x + x) * CELL_SIZE + 50,
                            (this.currentPiece.y + y) * CELL_SIZE + 50,
                            CELL_SIZE,
                            CELL_SIZE
                        );
                        this.graphics.lineStyle(2, 0xffffff);
                        this.graphics.strokeRect(
                            (this.currentPiece.x + x) * CELL_SIZE + 50,
                            (this.currentPiece.y + y) * CELL_SIZE + 50,
                            CELL_SIZE,
                            CELL_SIZE
                        );
                    }
                }
            }
        }
    }

    movePiece(dx: number, dy: number): boolean {
        if (!this.currentPiece || this.gameOver) return false;

        if (!this.checkCollision(this.currentPiece.x + dx, this.currentPiece.y + dy, this.currentPiece.shape)) {
            this.currentPiece.x += dx;
            this.currentPiece.y += dy;
            return true;
        } else if (dy > 0) {
            this.lockPiece();
            this.clearLines();
            this.spawnNewPiece();
        }
        return false;
    }

    rotatePiece() {
        if (!this.currentPiece || this.gameOver) return;

        const rotated = this.currentPiece.shape[0].map((_, index) =>
            this.currentPiece!.shape.map(row => row[index]).reverse()
        );

        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y, rotated)) {
            this.currentPiece.shape = rotated;
        }
    }

    hardDrop() {
        if (!this.currentPiece || this.gameOver) return;

        while (this.movePiece(0, 1)) {}
    }

    checkCollision(x: number, y: number, shape: number[][]): boolean {
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const newX = x + col;
                    const newY = y + row;

                    if (newX < 0 || newX >= GRID_WIDTH || newY >= GRID_HEIGHT) {
                        return true;
                    }

                    if (newY >= 0 && this.grid[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    lockPiece() {
        if (!this.currentPiece) return;

        for (let y = 0; y < this.currentPiece.shape.length; y++) {
            for (let x = 0; x < this.currentPiece.shape[y].length; x++) {
                if (this.currentPiece.shape[y][x]) {
                    const gridY = this.currentPiece.y + y;
                    const gridX = this.currentPiece.x + x;

                    if (gridY >= 0) {
                        this.grid[gridY][gridX] = this.currentPiece.color;
                    }
                }
            }
        }
    }

    clearLines() {
        let linesCleared = 0;

        for (let y = GRID_HEIGHT - 1; y >= 0; y--) {
            if (this.grid[y].every(cell => cell !== 0)) {
                this.grid.splice(y, 1);
                this.grid.unshift(Array(GRID_WIDTH).fill(0));
                linesCleared++;
                y++;
            }
        }

        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += linesCleared * 100 * this.level;
            this.level = Math.floor(this.lines / 10) + 1;
            this.fallDelay = Math.max(100, 1000 - (this.level - 1) * 100);

            this.scoreText.setText('Score: ' + this.score);
            this.levelText.setText('Level: ' + this.level);
            this.linesText.setText('Lines: ' + this.lines);
        }
    }
}