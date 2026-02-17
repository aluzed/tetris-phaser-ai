import Phaser from 'phaser';
import { TetrisEngine } from '../game/TetrisEngine';
import {
  BLOCK_SIZE,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  BOARD_X,
  BOARD_Y,
  DROP_INTERVAL_MIN,
  DROP_INTERVAL_START,
  PREVIEW_X,
  PREVIEW_Y
} from '../game/constants';
import { COLORS_BY_ID } from '../game/tetrominoes';

export class TetrisScene extends Phaser.Scene {
  private engine!: TetrisEngine;
  private boardGraphics!: Phaser.GameObjects.Graphics;
  private previewGraphics!: Phaser.GameObjects.Graphics;

  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private linesText!: Phaser.GameObjects.Text;
  private gameOverText!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Rectangle;
  private pausedText!: Phaser.GameObjects.Text;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyQ!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyR!: Phaser.Input.Keyboard.Key;
  private keyEsc!: Phaser.Input.Keyboard.Key;

  private dropElapsed = 0;
  private isPaused = false;
  private horizontalHoldDir: -1 | 0 | 1 = 0;
  private horizontalHoldElapsed = 0;
  private horizontalHoldStarted = false;

  constructor() {
    super('tetris-scene');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0f111a');
    this.engine = new TetrisEngine();

    this.add
      .rectangle(
        BOARD_X + (BOARD_WIDTH * BLOCK_SIZE) / 2,
        BOARD_Y + (BOARD_HEIGHT * BLOCK_SIZE) / 2,
        BOARD_WIDTH * BLOCK_SIZE + 6,
        BOARD_HEIGHT * BLOCK_SIZE + 6,
        0x1d2230
      )
      .setStrokeStyle(2, 0x2c3448);

    this.add
      .rectangle(PREVIEW_X + 64, PREVIEW_Y + 56, 130, 112, 0x1d2230)
      .setStrokeStyle(2, 0x2c3448);

    this.boardGraphics = this.add.graphics().setDepth(5);
    this.previewGraphics = this.add.graphics().setDepth(5);

    const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Trebuchet MS", sans-serif',
      fontSize: '20px',
      color: '#e6ecff'
    };

    this.add.text(PREVIEW_X, BOARD_Y + 16, 'Next', { ...textStyle, fontSize: '24px' }).setDepth(8);
    this.scoreText = this.add.text(PREVIEW_X, PREVIEW_Y + 130, '', textStyle).setDepth(8);
    this.levelText = this.add.text(PREVIEW_X, PREVIEW_Y + 165, '', textStyle).setDepth(8);
    this.linesText = this.add.text(PREVIEW_X, PREVIEW_Y + 200, '', textStyle).setDepth(8);

    this.add.text(PREVIEW_X, PREVIEW_Y + 255, 'Controls', { ...textStyle, fontSize: '22px' }).setDepth(8);
    this.add.text(PREVIEW_X, PREVIEW_Y + 286, '← →: Move\n↑: Rotate\nQ: Rotate CCW\n↓: Soft drop\nSpace: Hard drop\nEsc: Pause\nR: Restart', {
      ...textStyle,
      fontSize: '16px',
      lineSpacing: 4,
      color: '#bcc8e6'
    }).setDepth(8);

    this.gameOverText = this.add
      .text(
        BOARD_X + (BOARD_WIDTH * BLOCK_SIZE) / 2,
        BOARD_Y + (BOARD_HEIGHT * BLOCK_SIZE) / 2,
        'GAME OVER\nPress R to restart',
        {
          fontFamily: '"Trebuchet MS", sans-serif',
          fontSize: '34px',
          color: '#ffffff',
          align: 'center',
          stroke: '#000000',
          strokeThickness: 5
        }
      )
      .setOrigin(0.5)
      .setDepth(12)
      .setVisible(false);

    this.pauseOverlay = this.add
      .rectangle(300, 350, 600, 700, 0x000000, 0.2)
      .setDepth(10)
      .setVisible(false);

    this.pausedText = this.add
      .text(300, 350, 'PAUSE', {
        fontFamily: '"Trebuchet MS", sans-serif',
        fontSize: '44px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6
      })
      .setOrigin(0.5)
      .setDepth(11)
      .setVisible(false);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keyQ = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.keySpace = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyR = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    this.keyEsc = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.render();
  }

  update(_: number, delta: number): void {
    // Some runtimes can provide delta in seconds instead of milliseconds.
    // Normalize to ms so gravity timing remains consistent.
    const deltaMs = delta < 5 ? delta * 1000 : delta;
    const snapshot = this.engine.getSnapshot();

    if (Phaser.Input.Keyboard.JustDown(this.keyEsc) && !snapshot.isGameOver) {
      this.isPaused = !this.isPaused;
      this.pauseOverlay.setVisible(this.isPaused);
      this.pausedText.setVisible(this.isPaused);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.engine.restart();
      this.dropElapsed = 0;
      this.isPaused = false;
      this.pauseOverlay.setVisible(false);
      this.pausedText.setVisible(false);
      this.resetHorizontalHold();
      this.render();
      return;
    }

    if (this.isPaused) {
      this.render();
      return;
    }

    if (snapshot.isGameOver) {
      this.gameOverText.setVisible(true);
      this.render();
      return;
    }

    this.gameOverText.setVisible(false);

    this.handleHorizontalMovement(deltaMs);
    if (Phaser.Input.Keyboard.JustDown(this.cursors.up!)) {
      this.engine.rotateCW();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keyQ)) {
      this.engine.rotateCCW();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keySpace)) {
      this.engine.hardDrop();
      this.dropElapsed = 0;
    }

    if (this.cursors.down?.isDown) {
      this.engine.softDrop();
    }

    this.dropElapsed += deltaMs;
    const interval = Math.max(DROP_INTERVAL_MIN, DROP_INTERVAL_START - (snapshot.level - 1) * 60);

    if (this.dropElapsed >= interval) {
      this.engine.tick();
      this.dropElapsed = 0;
    }

    this.render();
  }

  private render(): void {
    const snapshot = this.engine.getSnapshot();

    this.boardGraphics.clear();
    this.previewGraphics.clear();

    for (let y = 0; y < BOARD_HEIGHT; y += 1) {
      for (let x = 0; x < BOARD_WIDTH; x += 1) {
        const id = snapshot.board[y][x];
        if (id !== 0) {
          this.drawBlock(this.boardGraphics, x, y, COLORS_BY_ID.get(id) ?? 0xffffff);
        } else {
          this.drawEmptyCell(x, y);
        }
      }
    }

    const pieceColor = COLORS_BY_ID.get(snapshot.activePiece.id) ?? 0xffffff;
    for (let y = 0; y < snapshot.activePiece.shape.length; y += 1) {
      for (let x = 0; x < snapshot.activePiece.shape[y].length; x += 1) {
        if (snapshot.activePiece.shape[y][x] === 0) {
          continue;
        }

        const drawX = snapshot.activePiece.x + x;
        const drawY = snapshot.activePiece.y + y;

        if (drawY >= 0) {
          this.drawBlock(this.boardGraphics, drawX, drawY, pieceColor);
        }
      }
    }

    const nextColor = COLORS_BY_ID.get(snapshot.nextPiece.id) ?? 0xffffff;
    const previewShape = snapshot.nextPiece.shape;
    for (let y = 0; y < previewShape.length; y += 1) {
      for (let x = 0; x < previewShape[y].length; x += 1) {
        if (previewShape[y][x] === 0) {
          continue;
        }

        const px = PREVIEW_X + 20 + x * BLOCK_SIZE;
        const py = PREVIEW_Y + 20 + y * BLOCK_SIZE;
        this.previewGraphics.fillStyle(nextColor, 1);
        this.previewGraphics.fillRect(px, py, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
        this.previewGraphics.lineStyle(1, 0xffffff, 0.25);
        this.previewGraphics.strokeRect(px, py, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
      }
    }

    this.scoreText.setText(`Score: ${snapshot.score}`);
    this.levelText.setText(`Level: ${snapshot.level}`);
    this.linesText.setText(`Lines: ${snapshot.lines}`);
  }

  private handleHorizontalMovement(deltaMs: number): void {
    const leftJustDown = Phaser.Input.Keyboard.JustDown(this.cursors.left!);
    const rightJustDown = Phaser.Input.Keyboard.JustDown(this.cursors.right!);
    const leftDown = this.cursors.left?.isDown ?? false;
    const rightDown = this.cursors.right?.isDown ?? false;

    if (leftJustDown && !rightDown) {
      this.engine.moveLeft();
      this.horizontalHoldDir = -1;
      this.horizontalHoldElapsed = 0;
      this.horizontalHoldStarted = false;
      return;
    }

    if (rightJustDown && !leftDown) {
      this.engine.moveRight();
      this.horizontalHoldDir = 1;
      this.horizontalHoldElapsed = 0;
      this.horizontalHoldStarted = false;
      return;
    }

    let desiredDir: -1 | 0 | 1 = 0;
    if (leftDown && !rightDown) {
      desiredDir = -1;
    } else if (rightDown && !leftDown) {
      desiredDir = 1;
    }

    if (desiredDir === 0) {
      this.resetHorizontalHold();
      return;
    }

    if (desiredDir !== this.horizontalHoldDir) {
      if (desiredDir === -1) {
        this.engine.moveLeft();
      } else {
        this.engine.moveRight();
      }
      this.horizontalHoldDir = desiredDir;
      this.horizontalHoldElapsed = 0;
      this.horizontalHoldStarted = false;
      return;
    }

    this.horizontalHoldElapsed += deltaMs;

    const repeatDelayMs = 150;
    const repeatIntervalMs = 45;
    const threshold = this.horizontalHoldStarted ? repeatIntervalMs : repeatDelayMs;

    if (this.horizontalHoldElapsed >= threshold) {
      if (desiredDir === -1) {
        this.engine.moveLeft();
      } else {
        this.engine.moveRight();
      }
      this.horizontalHoldElapsed = 0;
      this.horizontalHoldStarted = true;
    }
  }

  private resetHorizontalHold(): void {
    this.horizontalHoldDir = 0;
    this.horizontalHoldElapsed = 0;
    this.horizontalHoldStarted = false;
  }

  private drawBlock(graphics: Phaser.GameObjects.Graphics, x: number, y: number, color: number): void {
    const px = BOARD_X + x * BLOCK_SIZE + 1;
    const py = BOARD_Y + y * BLOCK_SIZE + 1;

    graphics.fillStyle(color, 1);
    graphics.fillRect(px, py, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
    graphics.lineStyle(1, 0xffffff, 0.2);
    graphics.strokeRect(px, py, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
  }

  private drawEmptyCell(x: number, y: number): void {
    this.boardGraphics.fillStyle(0x101522, 1);
    this.boardGraphics.fillRect(
      BOARD_X + x * BLOCK_SIZE + 1,
      BOARD_Y + y * BLOCK_SIZE + 1,
      BLOCK_SIZE - 2,
      BLOCK_SIZE - 2
    );
  }
}
