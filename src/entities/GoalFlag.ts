import Phaser from 'phaser';
import { ANIM_KEYS, TEXTURE_KEYS } from '../game/Constants';

export class GoalFlag extends Phaser.Physics.Arcade.Sprite {
  private triggered = false;

  constructor(scene: Phaser.Scene, x: number, bottomY: number) {
    super(scene, x, bottomY - 96, TEXTURE_KEYS.GOAL_FLAG, 0);

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(6);
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(40, 176);
    body.setOffset(12, 16);

    this.play(ANIM_KEYS.GOAL_FLAG_WAVE);
  }

  public trigger(): boolean {
    if (this.triggered) return false;
    this.triggered = true;
    return true;
  }
}
