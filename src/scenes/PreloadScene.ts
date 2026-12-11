import Phaser from 'phaser';
import { generateAllTextures, registerAnimations } from '../assets/TextureGenerator';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS } from '../game/Constants';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.PRELOAD });
  }

  public create(): void {
    const loadingText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Loading Super Kenzoo...', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '28px',
      fontStyle: '700',
      color: '#FFFFFF',
      stroke: '#0F172A',
      strokeThickness: 5,
    });
    loadingText.setOrigin(0.5);

    generateAllTextures(this);
    registerAnimations(this);

    this.scene.start(SCENE_KEYS.MENU);
  }
}
