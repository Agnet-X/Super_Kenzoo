import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { ParticleManager } from '../systems/ParticleManager';

export class BounceMushroom extends Phaser.Physics.Arcade.Sprite {
  private particles: ParticleManager;
  private cooldownMs = 0;

  constructor(scene: Phaser.Scene, x: number, bottomY: number, particles: ParticleManager) {
    super(scene, x + 32, bottomY - 24, TEXTURE_KEYS.BOUNCE_MUSHROOM, 0);
    this.particles = particles;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(6);
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(56, 30);
    body.setOffset(4, 10);
  }

  public updateCooldown(deltaMs: number): void {
    if (this.cooldownMs > 0) {
      this.cooldownMs = Math.max(0, this.cooldownMs - deltaMs);
    }
  }

  public triggerBounce(): boolean {
    if (this.cooldownMs > 0) return false;
    this.cooldownMs = 160;

    AudioManager.playBounce();
    this.particles.emitLandingDust(this.x, this.y - 12);

    this.setFrame(1);
    this.scene.tweens.killTweensOf(this);
    this.setScale(1.15, 0.8);
    this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration: 220,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (this.active) this.setFrame(0);
      },
    });

    return true;
  }
}
