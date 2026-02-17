import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 400,
  height: 600,
  backgroundColor: '#1a1a2e',
  parent: undefined,
  scene: [GameScene],
};

new Phaser.Game(config);
