import Phaser from 'phaser';

export class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene', active: true });
    }

    create() {
        this.add.text(20, 20, 'TETRIS', { fontSize: '32px', color: '#0f0' });
        
        this.add.text(20, 70, 'Next Piece:', { fontSize: '24px', color: '#fff' });
        
        this.add.text(20, 500, 'Press ESC to pause', { fontSize: '18px', color: '#ccc' });
        
        this.input.keyboard?.on('keydown-ESC', () => {
            const gameScene = this.scene.get('GameScene');
            if (gameScene.scene.isPaused()) {
                gameScene.scene.resume();
                this.add.text(400, 350, '').destroy();
            } else {
                gameScene.scene.pause();
                this.add.text(400, 350, 'PAUSED', { fontSize: '48px', color: '#ff0' }).setOrigin(0.5);
            }
        });
    }
}