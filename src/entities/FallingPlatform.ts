import Phaser from 'phaser';
import { FallingPlatformDef, TEXTURE_KEYS } from '../game/Constants';
import { ParticleManager } from '../systems/ParticleManager';

type FallState = 'IDLE' | 'WARNING' | 'FALLING' | 'GONE';

export class FallingPlatform extends Phaser.Physics.Arcade.Image {
  private readonly startX: number;
  private readonly startY: number;
  private particles: ParticleManager;
  private fallState: FallState = 'IDLE';
  private stateTimerMs = 0;

  constructor(scene: Phaser.Scene, def: FallingPlatformDef, particles: ParticleManager) {
    super(scene, def.x + def.width / 2, def.y + 14, TEXTURE_KEYS.FALLING_PLATFORM);
    this.startX = def.x + def.width / 2;
    this.startY = def.y + 14;
    this.particles = particles;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(5);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setImmovable(true);
    body.setAllowGravity(false);
    body.setSize(def.width, 28);
    body.setOffset(0, 0);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
  }

  public triggerStep(): void {
    if (this.fallState !== 'IDLE') return;
    this.fallState = 'WARNING';
    this.stateTimerMs = 650; // Generous 650ms warning before crumbling
    this.setTint(0xfbbf24);
    this.particles.emitLandingDust(this.x, this.y + 12);
  }

  public updatePlatform(deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.fallState === 'WARNING') {
      this.stateTimerMs -= deltaMs;
      // Clear visual jitter warning
      this.x = this.startX + (Math.sin(this.stateTimerMs * 0.08) * 3);
      if (this.stateTimerMs <= 0) {
        this.x = this.startX;
        this.fallState = 'FALLING';
        this.stateTimerMs = 450;
        this.setTint(0xf87171);
        body.checkCollision.none = true;
        body.setAllowGravity(true);
        body.setGravityY(950);
      }
    } else if (this.fallState === 'FALLING') {
      this.stateTimerMs -= deltaMs;
      this.alpha = Math.max(0, this.stateTimerMs / 450);
      if (this.stateTimerMs <= 0) {
        this.fallState = 'GONE';
        this.stateTimerMs = 2400; // Respawn after 2.4s
        this.setVisible(false);
        body.setAllowGravity(false);
        body.setVelocity(0, 0);
      }
    } else if (this.fallState === 'GONE') {
      this.stateTimerMs -= deltaMs;
      if (this.stateTimerMs <= 0) {
        this.resetPlatform();
      }
    }
  }

  public resetPlatform(): void {
    this.fallState = 'IDLE';
    this.stateTimerMs = 0;
    this.clearTint();
    this.setPosition(this.startX, this.startY);
    this.setVisible(true);
    this.setAlpha(0);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setVelocity(0, 0);
    body.checkCollision.none = false;
    body.updateFromGameObject();

    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 220,
    });
  }
}
