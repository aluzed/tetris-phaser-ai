import Phaser from 'phaser';

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const GAME_WIDTH = COLS * BLOCK_SIZE;
const GAME_HEIGHT = ROWS * BLOCK_SIZE;
const BOARD_X = 50;
const BOARD_Y = 0;

const TETROMINOES: { [key: string]: number[][][] } = {
  I: [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
  ],
  O: [
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
  ],
  T: [
    [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 1, 0], [0, 1, 0]],
  ],
  S: [
    [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
    [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
    [[1, 0, 0], [1, 1, 0], [0, 1, 0]],
  ],
  Z: [
    [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
    [[0, 1, 0], [1, 1, 0], [1, 0, 0]],
  ],
  J: [
    [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
    [[0, 1, 0], [0, 1, 0], [1, 1, 0]],
  ],
  L: [
    [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
    [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
    [[1, 1, 0], [0, 1, 0], [0, 1, 0]],
  ],
};

const COLORS: { [key: string]: number } = {
  I: 0x00f0f0,
  O: 0xf0f000,
  T: 0xa000f0,
  S: 0x00f000,
  Z: 0xf00000,
  J: 0x0000f0,
  L: 0xf0a000,
};

type PieceType = keyof typeof TETROMINOES;

interface Piece {
  type: PieceType;
  rotation: number;
  x: number;
  y: number;
}

const DAS_DELAY = 170;
const DAS_REPEAT = 50;
const SOFT_DROP_REPEAT = 50;

export class GameScene extends Phaser.Scene {
  private board: (number | null)[][] = [];
  private currentPiece: Piece | null = null;
  private nextPiece: PieceType | null = null;
  private graphics!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private linesText!: Phaser.GameObjects.Text;
  private nextPieceGraphics!: Phaser.GameObjects.Graphics;
  private score: number = 0;
  private level: number = 1;
  private lines: number = 0;
  private dropTimer!: Phaser.Time.TimerEvent;
  private dropInterval: number = 1000;
  private gameOver: boolean = false;
  private blockGraphics: Phaser.GameObjects.Rectangle[][] = [];

  private moveLeftKey!: Phaser.Input.Keyboard.Key;
  private moveRightKey!: Phaser.Input.Keyboard.Key;
  private softDropKey!: Phaser.Input.Keyboard.Key;
  private rotateKey!: Phaser.Input.Keyboard.Key;
  private hardDropKey!: Phaser.Input.Keyboard.Key;

  private dasLeftTimer: number = 0;
  private dasRightTimer: number = 0;
  private softDropTimer: number = 0;
  private dasLeftActive: boolean = false;
  private dasRightActive: boolean = false;
  private softDropActive: boolean = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.board = Array(ROWS)
      .fill(null)
      .map(() => Array(COLS).fill(null));

    this.graphics = this.add.graphics();
    this.nextPieceGraphics = this.add.graphics();
    this.nextPieceGraphics.setPosition(GAME_WIDTH + BOARD_X + 30, 100);

    this.scoreText = this.add.text(GAME_WIDTH + BOARD_X + 30, 220, 'Score: 0', {
      fontSize: '18px',
      color: '#ffffff',
    });

    this.levelText = this.add.text(GAME_WIDTH + BOARD_X + 30, 260, 'Level: 1', {
      fontSize: '18px',
      color: '#ffffff',
    });

    this.linesText = this.add.text(GAME_WIDTH + BOARD_X + 30, 300, 'Lines: 0', {
      fontSize: '18px',
      color: '#ffffff',
    });

    this.add.text(GAME_WIDTH + BOARD_X + 30, 70, 'Next:', {
      fontSize: '18px',
      color: '#ffffff',
    });

    this.setupInput();

    this.createBlockGraphics();
    this.nextPiece = this.randomPiece();
    this.spawnPiece();
    this.startDropTimer();
  }

  private setupInput(): void {
    const keyboard = this.input.keyboard!;

    this.moveLeftKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.moveRightKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
    this.softDropKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    this.rotateKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.hardDropKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z).on('down', () => this.rotatePiece());
    keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R).on('down', () => this.restartGame());

    this.hardDropKey.on('down', () => this.hardDrop());
    this.rotateKey.on('down', () => this.rotatePiece());

    this.moveLeftKey.on('down', () => {
      this.movePiece(-1, 0);
      this.dasLeftActive = true;
      this.dasLeftTimer = this.time.now + DAS_DELAY;
    });
    this.moveLeftKey.on('up', () => {
      this.dasLeftActive = false;
    });

    this.moveRightKey.on('down', () => {
      this.movePiece(1, 0);
      this.dasRightActive = true;
      this.dasRightTimer = this.time.now + DAS_DELAY;
    });
    this.moveRightKey.on('up', () => {
      this.dasRightActive = false;
    });

    this.softDropKey.on('down', () => {
      this.doSoftDrop();
      this.softDropActive = true;
      this.softDropTimer = this.time.now + DAS_DELAY;
    });
    this.softDropKey.on('up', () => {
      this.softDropActive = false;
    });
  }

  private createBlockGraphics(): void {
    this.blockGraphics = [];
    for (let row = 0; row < ROWS; row++) {
      this.blockGraphics[row] = [];
      for (let col = 0; col < COLS; col++) {
        const rect = this.add.rectangle(
          BOARD_X + col * BLOCK_SIZE + BLOCK_SIZE / 2,
          BOARD_Y + row * BLOCK_SIZE + BLOCK_SIZE / 2,
          BLOCK_SIZE - 2,
          BLOCK_SIZE - 2,
          0x000000,
          0
        );
        rect.setStrokeStyle(1, 0x333333);
        this.blockGraphics[row][col] = rect;
      }
    }
  }

  private randomPiece(): PieceType {
    const pieces: PieceType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
    return pieces[Math.floor(Math.random() * pieces.length)];
  }

  private spawnPiece(): void {
    const type = this.nextPiece!;
    this.nextPiece = this.randomPiece();

    this.currentPiece = {
      type,
      rotation: 0,
      x: Math.floor(COLS / 2) - Math.floor(TETROMINOES[type][0][0].length / 2),
      y: 0,
    };

    if (this.checkCollision(this.currentPiece)) {
      this.gameOver = true;
      this.dropTimer.destroy();
      this.showGameOver();
    }

    this.drawNextPiece();
  }

  private showGameOver(): void {
    this.add.text(
      BOARD_X + GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      'GAME OVER\n\nPress R to restart',
      {
        fontSize: '24px',
        color: '#ffffff',
        align: 'center',
      }
    ).setOrigin(0.5);
  }

  private restartGame(): void {
    this.scene.restart();
  }

  private startDropTimer(): void {
    this.dropTimer = this.time.addEvent({
      delay: this.dropInterval,
      callback: this.dropPiece,
      callbackScope: this,
      loop: true,
    });
  }

  private dropPiece(): void {
    if (this.gameOver) return;

    if (!this.movePiece(0, 1)) {
      this.lockPiece();
      this.clearLines();
      this.spawnPiece();
    }
  }

  private hardDrop(): void {
    if (this.gameOver) return;

    while (this.movePiece(0, 1)) {
      this.score += 2;
    }
    this.lockPiece();
    this.clearLines();
    this.spawnPiece();
    this.updateScore();
  }

  private movePiece(dx: number, dy: number): boolean {
    if (!this.currentPiece) return false;

    const newPiece = { ...this.currentPiece, x: this.currentPiece.x + dx, y: this.currentPiece.y + dy };

    if (!this.checkCollision(newPiece)) {
      this.currentPiece = newPiece;
      this.draw();
      return true;
    }
    return false;
  }

  private rotatePiece(): void {
    if (this.gameOver || !this.currentPiece) return;

    const newRotation = (this.currentPiece.rotation + 1) % 4;
    const newPiece = { ...this.currentPiece, rotation: newRotation };

    if (!this.checkCollision(newPiece)) {
      this.currentPiece = newPiece;
    } else {
      const kicks = [1, -1, 2, -2];
      for (const kick of kicks) {
        newPiece.x = this.currentPiece.x + kick;
        if (!this.checkCollision(newPiece)) {
          this.currentPiece = newPiece;
          break;
        }
      }
    }

    this.draw();
  }

  private checkCollision(piece: Piece): boolean {
    const shape = TETROMINOES[piece.type][piece.rotation];

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const newX = piece.x + col;
          const newY = piece.y + row;

          if (newX < 0 || newX >= COLS || newY >= ROWS) {
            return true;
          }

          if (newY >= 0 && this.board[newY][newX] !== null) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private lockPiece(): void {
    if (!this.currentPiece) return;

    const shape = TETROMINOES[this.currentPiece.type][this.currentPiece.rotation];
    const color = COLORS[this.currentPiece.type];

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const boardY = this.currentPiece.y + row;
          const boardX = this.currentPiece.x + col;
          if (boardY >= 0) {
            this.board[boardY][boardX] = color;
          }
        }
      }
    }
  }

  private clearLines(): void {
    let linesCleared = 0;

    for (let row = ROWS - 1; row >= 0; row--) {
      if (this.board[row].every((cell) => cell !== null)) {
        this.board.splice(row, 1);
        this.board.unshift(Array(COLS).fill(null));
        linesCleared++;
        row++;
      }
    }

    if (linesCleared > 0) {
      const points = [0, 100, 300, 500, 800];
      this.score += points[linesCleared] * this.level;
      this.lines += linesCleared;
      this.level = Math.floor(this.lines / 10) + 1;
      this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);

      this.dropTimer.destroy();
      this.startDropTimer();
      this.updateScore();
    }
  }

  private updateScore(): void {
    this.scoreText.setText(`Score: ${this.score}`);
    this.levelText.setText(`Level: ${this.level}`);
    this.linesText.setText(`Lines: ${this.lines}`);
  }

  private draw(): void {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = this.board[row][col];
        if (cell !== null) {
          this.blockGraphics[row][col].setFillStyle(cell);
        } else {
          this.blockGraphics[row][col].setFillStyle(0x000000, 0);
        }
      }
    }

    if (this.currentPiece) {
      const shape = TETROMINOES[this.currentPiece.type][this.currentPiece.rotation];
      const color = COLORS[this.currentPiece.type];
      const ghostY = this.getGhostY();

      for (let row = 0; row < shape.length; row++) {
        for (let col = 0; col < shape[row].length; col++) {
          if (shape[row][col]) {
            const boardY = this.currentPiece.y + row;
            const boardX = this.currentPiece.x + col;
            if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
              this.blockGraphics[boardY][boardX].setFillStyle(color);
            }

            const ghostBoardY = ghostY + row;
            if (ghostBoardY >= 0 && ghostBoardY < ROWS && boardX >= 0 && boardX < COLS && ghostBoardY !== boardY) {
              this.blockGraphics[ghostBoardY][boardX].setFillStyle(color, 0.3);
            }
          }
        }
      }
    }
  }

  private getGhostY(): number {
    if (!this.currentPiece) return 0;

    let ghostY = this.currentPiece.y;
    while (!this.checkCollision({ ...this.currentPiece, y: ghostY + 1 })) {
      ghostY++;
    }
    return ghostY;
  }

  private drawNextPiece(): void {
    this.nextPieceGraphics.clear();

    if (!this.nextPiece) return;

    const shape = TETROMINOES[this.nextPiece][0];
    const color = COLORS[this.nextPiece];
    const blockSize = 20;
    const offsetX = (4 - shape[0].length) * blockSize / 2;
    const offsetY = (4 - shape.length) * blockSize / 2;

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          this.nextPieceGraphics.fillStyle(color);
          this.nextPieceGraphics.fillRect(
            offsetX + col * blockSize + 1,
            offsetY + row * blockSize + 1,
            blockSize - 2,
            blockSize - 2
          );
        }
      }
    }
  }

  update(time: number, delta: number): void {
    if (this.gameOver) return;

    if (this.dasLeftActive) {
      if (time >= this.dasLeftTimer) {
        if (this.movePiece(-1, 0)) {
          this.dasLeftTimer = time + DAS_REPEAT;
        } else {
          this.dasLeftTimer = time + DAS_DELAY;
        }
      }
    }

    if (this.dasRightActive) {
      if (time >= this.dasRightTimer) {
        if (this.movePiece(1, 0)) {
          this.dasRightTimer = time + DAS_REPEAT;
        } else {
          this.dasRightTimer = time + DAS_DELAY;
        }
      }
    }

    if (this.softDropActive) {
      if (time >= this.softDropTimer) {
        this.doSoftDrop();
        this.softDropTimer = time + SOFT_DROP_REPEAT;
      }
    }
  }

  private doSoftDrop(): void {
    if (this.movePiece(0, 1)) {
      this.score += 1;
      this.updateScore();
    }
  }
}
