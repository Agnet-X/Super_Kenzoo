import Phaser from 'phaser';
import { TEXTURE_KEYS } from '../game/Constants';

export class ParticleManager {
  private scene: Phaser.Scene;
  private dustEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkleEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private confettiEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private superJumpEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private rockTrailEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.dustEmitter = scene.add.particles(0, 0, TEXTURE_KEYS.PARTICLE_DUST, {
      speed: { min: 25, max: 90 },
      angle: { min: 200, max: 340 },
      scale: { start: 1.0, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: { min: 220, max: 360 },
      gravityY: 160,
      emitting: false,
    });
    this.dustEmitter.setDepth(15);

    this.sparkleEmitter = scene.add.particles(0, 0, TEXTURE_KEYS.PARTICLE_SPARKLE, {
      speed: { min: 45, max: 140 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 260, max: 420 },
      gravityY: 120,
      emitting: false,
    });
    this.sparkleEmitter.setDepth(20);

    this.confettiEmitter = scene.add.particles(0, 0, TEXTURE_KEYS.PARTICLE_CONFETTI, {
      speed: { min: 90, max: 260 },
      angle: { min: 210, max: 330 },
      scale: { start: 1.1, end: 0.6 },
      rotate: { min: 0, max: 360 },
      lifespan: { min: 900, max: 1600 },
      gravityY: 280,
      tint: [0x22c55e, 0xf97316, 0xfacc15, 0x38bdf8, 0xf472b6],
      emitting: false,
    });
    this.confettiEmitter.setDepth(30);

    this.superJumpEmitter = scene.add.particles(0, 0, TEXTURE_KEYS.PARTICLE_SUPER_JUMP, {
      speed: { min: 80, max: 220 },
      angle: { min: 185, max: 355 },
      scale: { start: 1.25, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 300, max: 520 },
      gravityY: 180,
      tint: [0x38bdf8, 0xfacc15, 0xffffff],
      emitting: false,
    });
    this.superJumpEmitter.setDepth(18);

    this.rockTrailEmitter = scene.add.particles(0, 0, TEXTURE_KEYS.PARTICLE_ROCK_TRAIL, {
      speed: { min: 15, max: 65 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: { min: 160, max: 280 },
      gravityY: 80,
      emitting: false,
    });
    this.rockTrailEmitter.setDepth(16);
  }

  public emitLandingDust(x: number, y: number): void {
    this.dustEmitter.explode(6, x, y);
  }

  public emitJumpDust(x: number, y: number): void {
    this.dustEmitter.explode(4, x, y);
  }

  public emitSuperJumpBurst(x: number, y: number): void {
    this.superJumpEmitter.explode(16, x, y);
    this.dustEmitter.explode(8, x, y);
  }

  public emitPowerRockPickup(x: number, y: number): void {
    this.sparkleEmitter.explode(10, x, y);
    this.spawnFloatingText(x, y - 20, 'POWER ROCK!', '#FB923C');
  }

  public emitRockTrail(x: number, y: number): void {
    this.rockTrailEmitter.explode(1, x, y);
  }

  public emitRockImpact(x: number, y: number): void {
    this.rockTrailEmitter.explode(8, x, y);
    this.sparkleEmitter.explode(6, x, y);
    this.dustEmitter.explode(6, x, y);
  }

  public emitCoinBurst(x: number, y: number): void {
    this.sparkleEmitter.explode(8, x, y);
    this.spawnFloatingText(x, y - 16, '+1', '#FACC15');
  }

  public emitBoxHit(x: number, y: number, label?: string): void {
    this.sparkleEmitter.explode(6, x, y - 10);
    if (label) {
      this.spawnFloatingText(x, y - 28, label, '#FEF08A');
    }
  }

  public emitPowerUp(x: number, y: number): void {
    this.sparkleEmitter.explode(14, x, y);
    this.spawnFloatingText(x, y - 24, 'SUPER KENZOO!', '#4ADE80');
  }

  public emitEnemyDefeat(x: number, y: number): void {
    this.dustEmitter.explode(8, x, y);
    this.sparkleEmitter.explode(5, x, y - 8);
  }

  public emitDamageSparks(x: number, y: number): void {
    this.sparkleEmitter.explode(8, x, y);
  }

  public emitCheckpoint(x: number, y: number): void {
    this.sparkleEmitter.explode(12, x, y - 32);
    this.spawnFloatingText(x, y - 76, 'CHECKPOINT!', '#4ADE80');
  }

  public emitVictoryConfetti(x: number, y: number): void {
    this.confettiEmitter.explode(45, x, y - 60);
    this.scene.time.delayedCall(350, () => {
      if (this.scene.sys.isActive()) {
        this.confettiEmitter.explode(35, x - 60, y - 90);
        this.confettiEmitter.explode(35, x + 60, y - 90);
      }
    });
  }

  public spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const label = this.scene.add.text(x, y, message, {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '20px',
      fontStyle: '800',
      color,
      stroke: '#0F172A',
      strokeThickness: 4,
    });
    label.setOrigin(0.5);
    label.setDepth(35);

    this.scene.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 650,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (label.scene) label.destroy();
      },
    });
  }

  public destroy(): void {
    if (this.dustEmitter?.scene) this.dustEmitter.destroy();
    if (this.sparkleEmitter?.scene) this.sparkleEmitter.destroy();
    if (this.confettiEmitter?.scene) this.confettiEmitter.destroy();
    if (this.superJumpEmitter?.scene) this.superJumpEmitter.destroy();
    if (this.rockTrailEmitter?.scene) this.rockTrailEmitter.destroy();
  }
}
