import Phaser from 'phaser';
import { ANIM_KEYS, TEXTURE_KEYS } from '../game/Constants';

export class Coin extends Phaser.Physics.Arcade.Sprite {
  public readonly coinId: string;
  private collected = false;
  private bobTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, id: string, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.COIN, 0);
    this.coinId = id;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(6);
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(22, 24);
    body.setOffset(5, 4);

    this.play(ANIM_KEYS.COIN_SPIN);

    // Subtle idle vertical bob
    this.bobTween = scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: (x % 300) * 1.2,
    });
  }

  public collect(): boolean {
    if (this.collected) return false;
    this.collected = true;
    this.bobTween?.stop();
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.enable = false;
    this.destroy();
    return true;
  }

  public destroy(fromScene?: boolean): void {
    this.bobTween?.stop();
    super.destroy(fromScene);
  }
}
