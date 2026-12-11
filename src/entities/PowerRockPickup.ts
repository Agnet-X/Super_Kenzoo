import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../game/Constants';

export class PowerRockPickup extends Phaser.Physics.Arcade.Sprite {
  private readonly baseY: number;
  private collected = false;
  private floatTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.POWER_ROCK);
    this.baseY = y;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(7);
    this.setScale(1.1);

    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setCircle(13, 1, 1);

    this.floatTween = scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 850,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  public isCollected(): boolean {
    return this.collected;
  }

  public collect(): boolean {
    if (this.collected || !this.active) return false;
    this.collected = true;

    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.enable = false;
    this.setVisible(false);
    this.setActive(false);
    return true;
  }

  public resetForRespawn(): void {
    if (!this.collected) return;
    this.collected = false;
    this.setPosition(this.x, this.baseY);
    this.setVisible(true);
    this.setActive(true);
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.enable = true;
    body.updateFromGameObject();
  }

  public destroy(fromScene?: boolean): void {
    this.floatTween?.stop();
    super.destroy(fromScene);
  }
}
