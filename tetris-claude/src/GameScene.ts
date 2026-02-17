import Phaser from 'phaser';
import { Board } from './board';
import { Piece } from './piece';
import {
  COLS, ROWS, BLOCK_SIZE, BOARD_WIDTH, BOARD_HEIGHT, SIDEBAR_WIDTH, SHAPES,
  COLORS, DROP_INTERVAL_BASE, DROP_INTERVAL_MIN, DROP_SPEED_FACTOR,
  SOFT_DROP_INTERVAL, DAS_DELAY, ARR_DELAY, LOCK_DELAY,
  POINTS_SINGLE, POINTS_DOUBLE, POINTS_TRIPLE, POINTS_TETRIS,
} from './constants';

// Raw keyboard state tracked via DOM events
const keys: Record<string, boolean> = {};
const justPressed: Set<string> = new Set();

window.addEventListener('keydown', (e) => {
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
    e.preventDefault();
  }
  if (!keys[e.code]) {
    justPressed.add(e.code);
  }
  keys[e.code] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function isDown(code: string): boolean {
  return !!keys[code];
}

function wasJustPressed(code: string): boolean {
  return justPressed.has(code);
}

export class GameScene extends Phaser.Scene {
  private board!: Board;
  private currentPiece!: Piece;
  private nextPieceType!: string;
  private boardGraphics!: Phaser.GameObjects.Graphics;
  private sidebarGraphics!: Phaser.GameObjects.Graphics;
  private ghostGraphics!: Phaser.GameObjects.Graphics;

  private score = 0;
  private level = 1;
  private lines = 0;
  private gameOver = false;
  private paused = false;

  private pauseOverlay!: Phaser.GameObjects.Rectangle;
  private pauseText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private linesText!: Phaser.GameObjects.Text;
  private nextText!: Phaser.GameObjects.Text;
  private gameOverText!: Phaser.GameObjects.Text;
  private restartText!: Phaser.GameObjects.Text;

  private dropTimer = 0;
  private softDropping = false;
  private lockTimer = 0;
  private locking = false;

  // DAS/ARR
  private dasDirection: -1 | 0 | 1 = 0;
  private dasTimer = 0;
  private arrTimer = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.board = new Board();

    // Graphics layers
    this.boardGraphics = this.add.graphics();
    this.ghostGraphics = this.add.graphics();
    this.sidebarGraphics = this.add.graphics();

    // Draw board border
    const border = this.add.graphics();
    border.lineStyle(2, 0x444444);
    border.strokeRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    // Sidebar background
    const sidebarBg = this.add.graphics();
    sidebarBg.fillStyle(0x1a1a1a);
    sidebarBg.fillRect(BOARD_WIDTH, 0, SIDEBAR_WIDTH, BOARD_HEIGHT);
    sidebarBg.lineStyle(2, 0x444444);
    sidebarBg.strokeRect(BOARD_WIDTH, 0, SIDEBAR_WIDTH, BOARD_HEIGHT);
    sidebarBg.setDepth(0);
    this.sidebarGraphics.setDepth(1);

    // Grid lines
    const gridLines = this.add.graphics();
    gridLines.lineStyle(1, 0x222222, 0.5);
    for (let c = 1; c < COLS; c++) {
      gridLines.lineBetween(c * BLOCK_SIZE, 0, c * BLOCK_SIZE, BOARD_HEIGHT);
    }
    for (let r = 1; r < ROWS; r++) {
      gridLines.lineBetween(0, r * BLOCK_SIZE, BOARD_WIDTH, r * BLOCK_SIZE);
    }

    const sx = BOARD_WIDTH + 15;

    this.nextText = this.add.text(sx, 20, 'NEXT', {
      fontSize: '16px', color: '#aaa', fontFamily: 'monospace',
    });

    this.scoreText = this.add.text(sx, 160, 'Score: 0', {
      fontSize: '14px', color: '#fff', fontFamily: 'monospace',
    });
    this.levelText = this.add.text(sx, 190, 'Level: 1', {
      fontSize: '14px', color: '#fff', fontFamily: 'monospace',
    });
    this.linesText = this.add.text(sx, 220, 'Lines: 0', {
      fontSize: '14px', color: '#fff', fontFamily: 'monospace',
    });

    this.add.text(sx, 300, 'Controls:', {
      fontSize: '12px', color: '#888', fontFamily: 'monospace',
    });
    this.add.text(sx, 320, '<- -> Move', {
      fontSize: '11px', color: '#666', fontFamily: 'monospace',
    });
    this.add.text(sx, 338, 'Up   Rotate', {
      fontSize: '11px', color: '#666', fontFamily: 'monospace',
    });
    this.add.text(sx, 356, 'Down Soft drop', {
      fontSize: '11px', color: '#666', fontFamily: 'monospace',
    });
    this.add.text(sx, 374, 'Space Hard drop', {
      fontSize: '11px', color: '#666', fontFamily: 'monospace',
    });
    this.add.text(sx, 392, 'ESC  Pause', {
      fontSize: '11px', color: '#666', fontFamily: 'monospace',
    });
    this.add.text(sx, 410, 'R    Restart', {
      fontSize: '11px', color: '#666', fontFamily: 'monospace',
    });

    // Pause overlay
    this.pauseOverlay = this.add.rectangle(
      (BOARD_WIDTH + SIDEBAR_WIDTH) / 2, BOARD_HEIGHT / 2,
      BOARD_WIDTH + SIDEBAR_WIDTH, BOARD_HEIGHT,
      0x000000, 0.2
    );
    this.pauseOverlay.setVisible(false);
    this.pauseOverlay.setDepth(10);

    this.pauseText = this.add.text(
      BOARD_WIDTH / 2, BOARD_HEIGHT / 2,
      'PAUSE',
      { fontSize: '48px', color: '#fff', fontFamily: 'monospace', fontStyle: 'bold' }
    );
    this.pauseText.setOrigin(0.5);
    this.pauseText.setDepth(11);
    this.pauseText.setVisible(false);

    this.gameOverText = this.add.text(
      BOARD_WIDTH / 2, BOARD_HEIGHT / 2 - 30,
      'GAME OVER',
      { fontSize: '36px', color: '#f44', fontFamily: 'monospace', fontStyle: 'bold' }
    );
    this.gameOverText.setOrigin(0.5);
    this.gameOverText.setDepth(11);
    this.gameOverText.setVisible(false);

    this.restartText = this.add.text(
      BOARD_WIDTH / 2, BOARD_HEIGHT / 2 + 20,
      'Press R to restart',
      { fontSize: '18px', color: '#aaa', fontFamily: 'monospace' }
    );
    this.restartText.setOrigin(0.5);
    this.restartText.setDepth(11);
    this.restartText.setVisible(false);

    this.startGame();
  }

  private startGame(): void {
    this.board.reset();
    this.score = 0;
    this.level = 1;
    this.lines = 0;
    this.gameOver = false;
    this.paused = false;
    this.dropTimer = 0;
    this.locking = false;
    this.lockTimer = 0;
    this.dasDirection = 0;
    this.dasTimer = 0;
    this.arrTimer = 0;
    this.pauseOverlay.setVisible(false);
    this.pauseText.setVisible(false);
    this.gameOverText.setVisible(false);
    this.restartText.setVisible(false);
    this.nextPieceType = Piece.randomType();
    this.spawnPiece();
    this.updateUI();
  }

  private spawnPiece(): void {
    this.currentPiece = new Piece(this.nextPieceType);
    this.nextPieceType = Piece.randomType();
    this.locking = false;
    this.lockTimer = 0;
    this.dropTimer = 0;

    if (!this.currentPiece.canPlace(this.board, 0, 0)) {
      this.gameOver = true;
      this.pauseOverlay.setVisible(true);
      this.gameOverText.setVisible(true);
      this.restartText.setVisible(true);
    }
  }

  private getDropInterval(): number {
    return Math.max(DROP_INTERVAL_MIN, DROP_INTERVAL_BASE - (this.level - 1) * DROP_SPEED_FACTOR);
  }

  private hardDrop(): void {
    let dropped = 0;
    while (this.currentPiece.move(0, 1, this.board)) {
      dropped++;
    }
    this.score += dropped * 2;
    this.lockPiece();
  }

  private lockPiece(): void {
    this.currentPiece.lock(this.board);
    const cleared = this.board.clearLines();
    if (cleared > 0) {
      this.lines += cleared;
      this.level = Math.floor(this.lines / 10) + 1;
      switch (cleared) {
        case 1: this.score += POINTS_SINGLE * this.level; break;
        case 2: this.score += POINTS_DOUBLE * this.level; break;
        case 3: this.score += POINTS_TRIPLE * this.level; break;
        case 4: this.score += POINTS_TETRIS * this.level; break;
      }
    }
    this.updateUI();
    this.spawnPiece();
  }

  private togglePause(): void {
    if (this.gameOver) return;
    this.paused = !this.paused;
    this.pauseOverlay.setVisible(this.paused);
    this.pauseText.setVisible(this.paused);
  }

  private updateUI(): void {
    this.scoreText.setText(`Score: ${this.score}`);
    this.levelText.setText(`Level: ${this.level}`);
    this.linesText.setText(`Lines: ${this.lines}`);
  }

  update(_time: number, delta: number): void {
    // Process input then clear justPressed at end of frame
    if (wasJustPressed('Escape')) {
      this.togglePause();
    }

    if (wasJustPressed('KeyR')) {
      justPressed.clear();
      this.startGame();
      return;
    }

    if (this.paused || this.gameOver) {
      justPressed.clear();
      return;
    }

    // Rotation
    if (wasJustPressed('ArrowUp') || wasJustPressed('KeyX')) {
      this.currentPiece.rotate(this.board);
      if (this.locking) this.lockTimer = 0;
    }

    // Hard drop
    if (wasJustPressed('Space')) {
      this.hardDrop();
      this.draw();
      justPressed.clear();
      return;
    }

    // Soft drop
    this.softDropping = isDown('ArrowDown');
    if (wasJustPressed('ArrowDown')) {
      if (this.currentPiece.move(0, 1, this.board)) {
        this.score += 1;
        this.dropTimer = 0;
        if (this.locking) {
          if (!this.currentPiece.canPlace(this.board, 0, 1)) {
            this.lockTimer = 0;
          } else {
            this.locking = false;
            this.lockTimer = 0;
          }
        }
      }
    }

    // Horizontal movement with DAS/ARR
    this.handleHorizontalMovement(delta);

    // Drop logic
    this.dropTimer += delta;
    const interval = this.softDropping ? SOFT_DROP_INTERVAL : this.getDropInterval();

    if (this.dropTimer >= interval) {
      this.dropTimer = 0;
      if (this.currentPiece.move(0, 1, this.board)) {
        if (this.softDropping) this.score += 1;
        if (this.locking) {
          if (!this.currentPiece.canPlace(this.board, 0, 1)) {
            this.lockTimer = 0;
          } else {
            this.locking = false;
            this.lockTimer = 0;
          }
        }
      } else {
        if (!this.locking) {
          this.locking = true;
          this.lockTimer = 0;
        }
      }
    }

    // Lock delay
    if (this.locking) {
      this.lockTimer += delta;
      if (this.lockTimer >= LOCK_DELAY) {
        if (!this.currentPiece.canPlace(this.board, 0, 1)) {
          this.lockPiece();
        } else {
          this.locking = false;
          this.lockTimer = 0;
        }
      }
    }

    this.draw();
    justPressed.clear();
  }

  private handleHorizontalMovement(delta: number): void {
    const leftDown = isDown('ArrowLeft');
    const rightDown = isDown('ArrowRight');
    const leftJust = wasJustPressed('ArrowLeft');
    const rightJust = wasJustPressed('ArrowRight');

    if (leftJust) {
      this.dasDirection = -1;
      this.dasTimer = 0;
      this.arrTimer = 0;
      if (this.currentPiece.move(-1, 0, this.board) && this.locking) this.lockTimer = 0;
    } else if (rightJust) {
      this.dasDirection = 1;
      this.dasTimer = 0;
      this.arrTimer = 0;
      if (this.currentPiece.move(1, 0, this.board) && this.locking) this.lockTimer = 0;
    }

    if (this.dasDirection === -1 && leftDown) {
      this.dasTimer += delta;
      if (this.dasTimer >= DAS_DELAY) {
        this.arrTimer += delta;
        while (this.arrTimer >= ARR_DELAY) {
          this.arrTimer -= ARR_DELAY;
          if (this.currentPiece.move(-1, 0, this.board) && this.locking) this.lockTimer = 0;
        }
      }
    } else if (this.dasDirection === 1 && rightDown) {
      this.dasTimer += delta;
      if (this.dasTimer >= DAS_DELAY) {
        this.arrTimer += delta;
        while (this.arrTimer >= ARR_DELAY) {
          this.arrTimer -= ARR_DELAY;
          if (this.currentPiece.move(1, 0, this.board) && this.locking) this.lockTimer = 0;
        }
      }
    }

    if (this.dasDirection === -1 && !leftDown) {
      this.dasDirection = 0;
    }
    if (this.dasDirection === 1 && !rightDown) {
      this.dasDirection = 0;
    }
  }

  private draw(): void {
    this.boardGraphics.clear();
    this.ghostGraphics.clear();
    this.sidebarGraphics.clear();

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = this.board.grid[row][col];
        if (cell) {
          this.drawBlock(this.boardGraphics, col, row, COLORS[cell]);
        }
      }
    }

    if (!this.gameOver) {
      // Ghost piece
      let ghostY = 0;
      while (this.currentPiece.canPlace(this.board, 0, ghostY + 1)) {
        ghostY++;
      }
      for (const [bx, by] of this.currentPiece.blocks) {
        const gx = this.currentPiece.x + bx;
        const gy = this.currentPiece.y + by + ghostY;
        if (gy >= 0) {
          this.ghostGraphics.fillStyle(COLORS[this.currentPiece.type], 0.2);
          this.ghostGraphics.fillRect(
            gx * BLOCK_SIZE + 1, gy * BLOCK_SIZE + 1,
            BLOCK_SIZE - 2, BLOCK_SIZE - 2
          );
          this.ghostGraphics.lineStyle(1, COLORS[this.currentPiece.type], 0.4);
          this.ghostGraphics.strokeRect(
            gx * BLOCK_SIZE + 1, gy * BLOCK_SIZE + 1,
            BLOCK_SIZE - 2, BLOCK_SIZE - 2
          );
        }
      }

      // Current piece
      for (const [bx, by] of this.currentPiece.blocks) {
        const px = this.currentPiece.x + bx;
        const py = this.currentPiece.y + by;
        if (py >= 0) {
          this.drawBlock(this.boardGraphics, px, py, COLORS[this.currentPiece.type]);
        }
      }
    }

    this.drawNextPiece();
  }

  private drawBlock(graphics: Phaser.GameObjects.Graphics, col: number, row: number, color: number): void {
    const x = col * BLOCK_SIZE;
    const y = row * BLOCK_SIZE;

    graphics.fillStyle(color);
    graphics.fillRect(x + 1, y + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);

    const r = (color >> 16) & 0xff;
    const g = (color >> 8) & 0xff;
    const b = color & 0xff;
    const highlight = Phaser.Display.Color.GetColor(
      Math.min(255, r + 60), Math.min(255, g + 60), Math.min(255, b + 60)
    );
    graphics.fillStyle(highlight, 0.6);
    graphics.fillRect(x + 1, y + 1, BLOCK_SIZE - 2, 3);
    graphics.fillRect(x + 1, y + 1, 3, BLOCK_SIZE - 2);

    const shadow = Phaser.Display.Color.GetColor(
      Math.max(0, r - 60), Math.max(0, g - 60), Math.max(0, b - 60)
    );
    graphics.fillStyle(shadow, 0.6);
    graphics.fillRect(x + 1, y + BLOCK_SIZE - 4, BLOCK_SIZE - 2, 3);
    graphics.fillRect(x + BLOCK_SIZE - 4, y + 1, 3, BLOCK_SIZE - 2);
  }

  private drawNextPiece(): void {
    if (!this.nextPieceType) return;
    const blocks = SHAPES[this.nextPieceType][0];
    const color = COLORS[this.nextPieceType];
    const offsetX = BOARD_WIDTH + 30;
    const offsetY = 55;
    const sz = Math.floor(BLOCK_SIZE * 0.8);

    for (const [bx, by] of blocks) {
      const x = offsetX + bx * sz;
      const y = offsetY + by * sz;
      this.sidebarGraphics.fillStyle(color);
      this.sidebarGraphics.fillRect(x, y, sz - 2, sz - 2);
    }
  }
}
