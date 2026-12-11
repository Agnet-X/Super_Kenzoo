import Phaser from 'phaser';
import { ANIM_KEYS, TEXTURE_KEYS } from '../game/Constants';

export class PowerUp extends Phaser.Physics.Arcade.Sprite {
  private collected = false;
  private hoverTween?: Phaser.Tweens.Tween;
  private readyForPickup = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, TEXTURE_KEYS.SUPER_ORB, 0);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(9);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(26, 26, false);
    body.setOffset(5, 5);

    this.play(ANIM_KEYS.SUPER_ORB_PULSE);

    // Emerge smoothly above the box
    scene.tweens.add({
      targets: this,
      y: y - 42,
      duration: 320,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (!this.active) return;
        this.readyForPickup = true;
        this.hoverTween = scene.tweens.add({
          targets: this,
          y: this.y - 6,
          duration: 700,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      },
    });
  }

  public isReady(): boolean {
    return this.readyForPickup && !this.collected;
  }

  public collect(): boolean {
    if (!this.isReady()) return false;
    this.collected = true;
    this.hoverTween?.stop();
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.enable = false;
    this.destroy();
    return true;
  }

  public destroy(fromScene?: boolean): void {
    this.hoverTween?.stop();
    super.destroy(fromScene);
  }
}
