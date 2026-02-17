import "./style.css";
import Phaser from "phaser";
import { GameScene } from "./scenes/GameScene.js";

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <div id="game-container">
    <div class="controls">
      <h2>Contrôles</h2>
      <div class="controls-grid">
        <div class="control-item"><strong>← →</strong> Déplacer</div>
        <div class="control-item"><strong>↑</strong> Tourner</div>
        <div class="control-item"><strong>↓</strong> Descendre</div>
        <div class="control-item"><strong>ESPACE</strong> Pause</div>
        <div class="control-item"><strong>R</strong> Redémarrer</div>
        <div class="control-item"><strong>Hard Drop</strong> Utiliser ↓</div>
      </div>
    </div>
  </div>
`;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 720,
  parent: "game-container",
  backgroundColor: "#111111",
  scene: [GameScene],
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 },
    },
  },
};

const game = new Phaser.Game(config);

export default game;