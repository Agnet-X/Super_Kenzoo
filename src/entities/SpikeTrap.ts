import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../game/Constants';

export class SpikeTrap extends Phaser.Physics.Arcade.Image {
  constructor(scene: Phaser.Scene, x: number, bottomY: number) {
    // Texture is 48x36, center at x + 24, bottomY - 18
    super(scene, x + 24, bottomY - 18, TEXTURE_KEYS.SPIKE_TRAP);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(7);

    // Slightly forgiving danger hitbox inside the spike tips
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(34, 22);
    body.setOffset(7, 13);
  }
}
