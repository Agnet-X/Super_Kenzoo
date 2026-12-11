import Phaser from 'phaser';
import { PLAYER_PHYSICS, POWER_ROCK_PHYSICS, TEXTURE_KEYS } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { ParticleManager } from '../systems/ParticleManager';

export class PowerRockProjectile extends Phaser.Physics.Arcade.Sprite {
  private readonly dir: -1 | 1;
  private readonly particles: ParticleManager;
  private remainingMs: number = POWER_ROCK_PHYSICS.LIFETIME_MS;
  private trailTimerMs = 0;
  private consumed = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    dir: -1 | 1,
    particles: ParticleManager
  ) {
    super(scene, x, y, TEXTURE_KEYS.POWER_ROCK);
    this.dir = dir;
    this.particles = particles;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(11);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(true);
    body.setGravityY(POWER_ROCK_PHYSICS.GRAVITY_Y);
    body.setVelocity(dir * POWER_ROCK_PHYSICS.SPEED_X, POWER_ROCK_PHYSICS.INITIAL_VY);
    body.setCircle(10, 4, 4);
    body.setBounce(0);
  }

  public isConsumed(): boolean {
    return this.consumed;
  }

  public updateProjectile(deltaMs: number): void {
    if (this.consumed || !this.active) return;

    const dt = Math.min(deltaMs, 50) / 1000;
    this.remainingMs -= deltaMs;
    this.trailTimerMs += deltaMs;

    this.angle += this.dir * POWER_ROCK_PHYSICS.SPIN_DEG_PER_SEC * dt;

    if (this.trailTimerMs >= 38) {
      this.trailTimerMs = 0;
      this.particles.emitRockTrail(this.x, this.y);
    }

    if (this.remainingMs <= 0 || this.y > PLAYER_PHYSICS.PIT_DEATH_Y) {
      this.expire();
    }
  }

  public hitEnemy(): boolean {
    if (this.consumed) return false;
    this.consumed = true;
    AudioManager.playRockImpact();
    this.particles.emitRockImpact(this.x, this.y);
    this.safeDestroy();
    return true;
  }

  public hitSolid(): void {
    if (this.consumed) return;
    this.consumed = true;
    AudioManager.playRockImpact();
    this.particles.emitRockImpact(this.x, this.y);
    this.safeDestroy();
  }

  private expire(): void {
    if (this.consumed) return;
    this.consumed = true;
    this.particles.emitLandingDust(this.x, this.y);
    this.safeDestroy();
  }

  private safeDestroy(): void {
    if (this.scene) {
      this.destroy();
    }
  }
}
