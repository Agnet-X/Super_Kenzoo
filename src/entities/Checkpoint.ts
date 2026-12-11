import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../game/Constants';

export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  private activated = false;

  constructor(scene: Phaser.Scene, x: number, bottomY: number, alreadyActivated: boolean) {
    super(scene, x, bottomY - 42, TEXTURE_KEYS.CHECKPOINT, alreadyActivated ? 1 : 0);
    this.activated = alreadyActivated;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(6);
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(36, 76);
    body.setOffset(10, 8);
  }

  public activate(): boolean {
    if (this.activated) return false;
    this.activated = true;
    this.setFrame(1);

    this.scene.tweens.add({
      targets: this,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 140,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    return true;
  }

  public isActivated(): boolean {
    return this.activated;
  }
}
