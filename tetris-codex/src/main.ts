import Phaser from 'phaser';
import { TetrisScene } from './scenes/TetrisScene';
import './style.css';

const gameWidth = 600;
const gameHeight = 700;

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  width: gameWidth,
  height: gameHeight,
  backgroundColor: '#0f111a',
  scene: [TetrisScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
});
