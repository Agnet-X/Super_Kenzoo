import Phaser from 'phaser';
import { SCENE_KEYS } from '../game/Constants';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.BOOT });
  }

  public create(): void {
    this.scene.start(SCENE_KEYS.PRELOAD);
  }
}
