import Phaser from 'phaser';
import { ANIM_KEYS, BossDef, PLAYER_PHYSICS, TEXTURE_KEYS } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { ParticleManager } from '../systems/ParticleManager';

type BossPhase = 'PATROL' | 'TELEGRAPH' | 'CHARGE' | 'VULNERABLE' | 'HURT' | 'DEFEATED';

export interface BossCallbacks {
  onHealthChanged: (hp: number, maxHp: number) => void;
  onDefeated: () => void;
}

export class BossEnemy extends Phaser.Physics.Arcade.Sprite {
  private readonly def: BossDef;
  private particles: ParticleManager;
  private callbacks: BossCallbacks;

  private hp: number;
  private phase: BossPhase = 'PATROL';
  private phaseTimerMs = 2000;
  private dir: -1 | 1 = -1;
  private engaged = false;
  private warningLabel: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    def: BossDef,
    particles: ParticleManager,
    callbacks: BossCallbacks
  ) {
    super(scene, def.x, def.y, TEXTURE_KEYS.BOSS_THORNBACK, 0);
    this.def = def;
    this.hp = def.maxHealth;
    this.particles = particles;
    this.callbacks = callbacks;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(9);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y);
    body.setSize(62, 66, false);
    body.setOffset(11, 13);
    body.setCollideWorldBounds(true);

    this.play(ANIM_KEYS.BOSS_PATROL);

    this.warningLabel = scene.add.text(def.x, def.y - 62, '!', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '28px',
      fontStyle: '800',
      color: '#FACC15',
      stroke: '#0F172A',
      strokeThickness: 5,
    });
    this.warningLabel.setOrigin(0.5);
    this.warningLabel.setDepth(12);
    this.warningLabel.setVisible(false);
  }

  public isEngaged(): boolean {
    return this.engaged;
  }

  public isDefeated(): boolean {
    return this.phase === 'DEFEATED';
  }

  public isInvulnerable(): boolean {
    return this.phase === 'HURT' || this.phase === 'DEFEATED';
  }

  public getHealth(): number {
    return this.hp;
  }

  public getMaxHealth(): number {
    return this.def.maxHealth;
  }

  public updateBoss(deltaMs: number, playerX: number): void {
    if (this.phase === 'DEFEATED' || !this.active) return;

    if (!this.engaged) {
      if (playerX >= this.def.arenaMinX - 80) {
        this.engaged = true;
        this.callbacks.onHealthChanged(this.hp, this.def.maxHealth);
      } else {
        return;
      }
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    this.warningLabel.setPosition(this.x, this.y - 58);

    // Clamp to boss arena boundaries
    if (this.x <= this.def.arenaMinX) {
      this.x = this.def.arenaMinX;
      this.dir = 1;
    } else if (this.x >= this.def.arenaMaxX) {
      this.x = this.def.arenaMaxX;
      this.dir = -1;
    }

    this.phaseTimerMs -= deltaMs;

    switch (this.phase) {
      case 'PATROL': {
        this.warningLabel.setVisible(false);
        const speed = 105 + (this.def.maxHealth - this.hp) * 12;
        body.setVelocityX(this.dir * speed);
        this.setFlipX(this.dir > 0);
        if (this.phaseTimerMs <= 0) {
          this.enterTelegraph(playerX);
        }
        break;
      }
      case 'TELEGRAPH': {
        body.setVelocityX(0);
        this.warningLabel.setText('CHARGING!');
        this.warningLabel.setColor('#FACC15');
        this.warningLabel.setVisible(true);
        if (this.phaseTimerMs <= 0) {
          this.phase = 'CHARGE';
          this.phaseTimerMs = 950;
          this.warningLabel.setVisible(false);
          this.play(ANIM_KEYS.BOSS_PATROL, true);
          // Slight hop when starting charge
          if (body.blocked.down) {
            body.setVelocityY(-240);
          }
        }
        break;
      }
      case 'CHARGE': {
        const chargeSpeed = 265 + (this.def.maxHealth - this.hp) * 16;
        body.setVelocityX(this.dir * chargeSpeed);
        this.setFlipX(this.dir > 0);
        if (this.phaseTimerMs <= 0) {
          this.phase = 'VULNERABLE';
          this.phaseTimerMs = 1550;
          body.setVelocityX(0);
          this.warningLabel.setText('STOMP NOW!');
          this.warningLabel.setColor('#4ADE80');
          this.warningLabel.setVisible(true);
        }
        break;
      }
      case 'VULNERABLE': {
        body.setVelocityX(0);
        if (this.phaseTimerMs <= 0) {
          this.phase = 'PATROL';
          this.phaseTimerMs = 1800;
          this.warningLabel.setVisible(false);
        }
        break;
      }
      case 'HURT': {
        body.setVelocityX(0);
        if (this.phaseTimerMs <= 0) {
          this.clearTint();
          this.phase = 'PATROL';
          this.phaseTimerMs = 1400;
          this.play(ANIM_KEYS.BOSS_PATROL, true);
        }
        break;
      }
    }
  }

  private enterTelegraph(playerX: number): void {
    this.phase = 'TELEGRAPH';
    this.phaseTimerMs = 700;
    this.dir = playerX >= this.x ? 1 : -1;
    this.setFlipX(this.dir > 0);
    this.play(ANIM_KEYS.BOSS_TELEGRAPH, true);
  }

  public takeStompDamage(): boolean {
    if (this.isInvulnerable()) return false;

    this.hp = Math.max(0, this.hp - 1);
    this.callbacks.onHealthChanged(this.hp, this.def.maxHealth);
    this.particles.emitEnemyDefeat(this.x, this.y - 16);

    if (this.hp <= 0) {
      this.triggerDefeat();
      return true;
    }

    AudioManager.playBossHit();
    this.phase = 'HURT';
    this.phaseTimerMs = 550;
    this.warningLabel.setVisible(false);
    this.play(ANIM_KEYS.BOSS_HURT, true);
    this.setTint(0xfca5a5);
    return true;
  }

  public takeProjectileDamage(): boolean {
    if (this.isInvulnerable()) return false;
    if (!this.engaged) {
      this.engaged = true;
    }
    return this.takeStompDamage();
  }

  private triggerDefeat(): void {
    this.phase = 'DEFEATED';
    this.warningLabel.setVisible(false);
    this.clearTint();

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.checkCollision.none = true;
    body.setAllowGravity(false);
    body.setGravityY(0);

    this.play(ANIM_KEYS.BOSS_DEAD, true);
    AudioManager.playBossDefeat();
    this.particles.emitVictoryConfetti(this.x, this.y - 20);

    this.scene.tweens.add({
      targets: this,
      alpha: 0.7,
      duration: 450,
      ease: 'Quad.easeOut',
    });

    this.callbacks.onDefeated();
  }

  public resetForRespawn(): void {
    this.hp = this.def.maxHealth;
    this.engaged = false;
    this.phase = 'PATROL';
    this.phaseTimerMs = 2000;
    this.dir = -1;
    this.clearTint();
    this.setAlpha(1);
    this.setPosition(this.def.x, this.def.y);
    this.warningLabel.setVisible(false);
    this.play(ANIM_KEYS.BOSS_PATROL, true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.reset(this.def.x, this.def.y);
    body.checkCollision.none = false;
    body.setAllowGravity(true);
    body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y);
    body.setVelocity(0, 0);
  }

  public destroy(fromScene?: boolean): void {
    if (this.warningLabel?.scene) {
      this.warningLabel.destroy();
    }
    super.destroy(fromScene);
  }
}
