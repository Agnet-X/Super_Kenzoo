import Phaser from 'phaser';
import {
  ANIM_KEYS,
  PLAYER_HITBOX,
  PLAYER_PHYSICS,
  PlayerState,
  PowerState,
  TEXTURE_KEYS,
} from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { ParticleManager } from '../systems/ParticleManager';
import { PlayerController } from '../systems/PlayerController';
import { PlayerStateMachine } from '../systems/PlayerStateMachine';

export interface PlayerCallbacks {
  onHealthChanged: (health: number, maxHealth: number, powerState: PowerState) => void;
  onSuperJumpStateChanged: (cooldownRemainingMs: number, justActivated: boolean) => void;
  onPowerRockChanged: (hasRock: boolean) => void;
  onThrowPowerRock: (spawnX: number, spawnY: number, dir: -1 | 1) => void;
  onSuperJumpFeedback: () => void;
  onDied: () => void;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  public readonly stateMachine: PlayerStateMachine;
  public readonly controller: PlayerController;

  private particles: ParticleManager;
  private callbacks: PlayerCallbacks;
  private readonly worldWidth: number;

  private powerState: PowerState = PowerState.NORMAL;
  private health = 1;
  private maxHealth = 1;
  private invulnerable = false;
  private hasRock = false;

  private carriedRockSprite: Phaser.GameObjects.Image;
  private throwPoseTimerMs = 0;

  private hurtTimer?: Phaser.Time.TimerEvent;
  private invulnTimer?: Phaser.Time.TimerEvent;
  private flashTween?: Phaser.Tweens.Tween;
  private squashTween?: Phaser.Tweens.Tween;
  private facingRight = true;
  private currentAnimKey = '';
  private onIce = false;
  private ridingMovingPlatform = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    worldWidth: number,
    particles: ParticleManager,
    callbacks: PlayerCallbacks
  ) {
    super(scene, x, y, TEXTURE_KEYS.KENZOO_NORMAL, 0);

    this.worldWidth = worldWidth;
    this.particles = particles;
    this.callbacks = callbacks;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(10);
    this.setCollideWorldBounds(true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y);
    body.setMaxVelocity(520, 1000);
    this.applyHitboxForPowerState(PowerState.NORMAL);

    this.carriedRockSprite = scene.add.image(x + 18, y - 4, TEXTURE_KEYS.POWER_ROCK);
    this.carriedRockSprite.setScale(0.75);
    this.carriedRockSprite.setDepth(11);
    this.carriedRockSprite.setVisible(false);

    this.controller = new PlayerController(scene);
    this.stateMachine = new PlayerStateMachine((_prev, next) => {
      this.playAnimationForState(next);
    });

    this.playAnimationForState(PlayerState.IDLE);
    this.callbacks.onHealthChanged(this.health, this.maxHealth, this.powerState);
    this.callbacks.onSuperJumpStateChanged(0, false);
    this.callbacks.onPowerRockChanged(false);
  }

  public setOnIce(isOnIce: boolean): void {
    this.onIce = isOnIce;
  }

  public setRidingMovingPlatform(riding: boolean): void {
    this.ridingMovingPlatform = riding;
  }

  public getPowerState(): PowerState {
    return this.powerState;
  }

  public getHealth(): number {
    return this.health;
  }

  public getMaxHealth(): number {
    return this.maxHealth;
  }

  public isFacingRight(): boolean {
    return this.facingRight;
  }

  public isInvulnerable(): boolean {
    return this.invulnerable;
  }

  public hasPowerRock(): boolean {
    return this.hasRock;
  }

  public collectPowerRock(): boolean {
    if (!this.stateMachine.isActive() || this.hasRock) return false;
    this.hasRock = true;
    this.carriedRockSprite.setVisible(true);
    AudioManager.playPowerRockPickup();
    this.particles.emitPowerRockPickup(this.x, this.y - 14);
    this.callbacks.onPowerRockChanged(true);
    return true;
  }

  private tryThrowPowerRock(): void {
    if (!this.hasRock || !this.stateMachine.isActive()) return;

    const dir: -1 | 1 = this.facingRight ? 1 : -1;
    this.hasRock = false;
    this.carriedRockSprite.setVisible(false);
    this.throwPoseTimerMs = 150;
    this.callbacks.onPowerRockChanged(false);

    AudioManager.playThrow();
    const spawnX = this.x + dir * 24;
    const spawnY = this.y - 6;
    this.callbacks.onThrowPowerRock(spawnX, spawnY, dir);
  }

  private applyHitboxForPowerState(state: PowerState): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (state === PowerState.POWERED) {
      body.setSize(PLAYER_HITBOX.POWERED.width, PLAYER_HITBOX.POWERED.height, false);
      body.setOffset(PLAYER_HITBOX.POWERED.offsetX, PLAYER_HITBOX.POWERED.offsetY);
    } else {
      body.setSize(PLAYER_HITBOX.NORMAL.width, PLAYER_HITBOX.NORMAL.height, false);
      body.setOffset(PLAYER_HITBOX.NORMAL.offsetX, PLAYER_HITBOX.NORMAL.offsetY);
    }
  }

  private getAnimKeyForState(state: PlayerState): string {
    const powered = this.powerState === PowerState.POWERED;
    switch (state) {
      case PlayerState.IDLE:
        return powered ? ANIM_KEYS.KENZOO_POWERED_IDLE : ANIM_KEYS.KENZOO_NORMAL_IDLE;
      case PlayerState.RUN:
        return powered ? ANIM_KEYS.KENZOO_POWERED_RUN : ANIM_KEYS.KENZOO_NORMAL_RUN;
      case PlayerState.JUMP:
        return powered ? ANIM_KEYS.KENZOO_POWERED_JUMP : ANIM_KEYS.KENZOO_NORMAL_JUMP;
      case PlayerState.SUPER_JUMP:
        return powered
          ? ANIM_KEYS.KENZOO_POWERED_SUPER_JUMP
          : ANIM_KEYS.KENZOO_NORMAL_SUPER_JUMP;
      case PlayerState.FALL:
        return powered ? ANIM_KEYS.KENZOO_POWERED_FALL : ANIM_KEYS.KENZOO_NORMAL_FALL;
      case PlayerState.HURT:
        return powered ? ANIM_KEYS.KENZOO_POWERED_HURT : ANIM_KEYS.KENZOO_NORMAL_HURT;
      case PlayerState.DEAD:
        return powered ? ANIM_KEYS.KENZOO_POWERED_DEAD : ANIM_KEYS.KENZOO_NORMAL_DEAD;
      case PlayerState.VICTORY:
        return powered ? ANIM_KEYS.KENZOO_POWERED_VICTORY : ANIM_KEYS.KENZOO_NORMAL_VICTORY;
    }
  }

  private playAnimationForState(state: PlayerState): void {
    const key = this.getAnimKeyForState(state);
    if (this.currentAnimKey === key && this.anims.isPlaying) return;
    this.currentAnimKey = key;
    this.play(key, true);
  }

  private playSquashStretch(scaleX: number, scaleY: number, duration = 120): void {
    this.squashTween?.stop();
    this.setScale(scaleX, scaleY);
    this.squashTween = this.scene.tweens.add({
      targets: this,
      scaleX: 1,
      scaleY: 1,
      duration,
      ease: 'Back.easeOut',
    });
  }

  public update(deltaMs: number): void {
    if (!this.active) return;

    const clampedDelta = Math.min(deltaMs, 50);
    const body = this.body as Phaser.Physics.Arcade.Body;
    const state = this.stateMachine.state;

    if (this.stateMachine.isActive() && this.y > PLAYER_PHYSICS.PIT_DEATH_Y) {
      this.dieImmediately();
      return;
    }

    if (this.x < 20) {
      this.x = 20;
      if (body.velocity.x < 0) body.setVelocityX(0);
    } else if (this.x > this.worldWidth - 20) {
      this.x = this.worldWidth - 20;
      if (body.velocity.x > 0) body.setVelocityX(0);
    }

    if (state === PlayerState.DEAD || state === PlayerState.VICTORY) {
      this.carriedRockSprite.setVisible(false);
      return;
    }

    const canControl = state !== PlayerState.HURT;

    const step = this.controller.updatePhysics(
      body,
      clampedDelta,
      canControl,
      this.onIce,
      this.ridingMovingPlatform,
      () => {
        AudioManager.playJump();
        this.particles.emitJumpDust(this.x, body.bottom);
        this.playSquashStretch(0.95, 1.05, 95);
      },
      () => {
        AudioManager.playSuperJump();
        this.particles.emitSuperJumpBurst(this.x, body.bottom);
        this.playSquashStretch(0.92, 1.08, 130);
        this.callbacks.onSuperJumpFeedback();
      },
      () => {
        if (state === PlayerState.FALL) {
          AudioManager.playLand();
          this.particles.emitLandingDust(this.x, body.bottom);
          this.playSquashStretch(1.06, 0.95, 85);
        }
      }
    );

    // Clear per-frame surface flags; CollisionSystem sets them on the next contact
    this.onIce = false;
    this.ridingMovingPlatform = false;

    this.callbacks.onSuperJumpStateChanged(step.superJumpCooldownMs, step.superJumped);

    if (canControl && step.moveDir !== 0) {
      this.facingRight = step.moveDir > 0;
      this.setFlipX(!this.facingRight);
    }

    // Throwing does NOT interrupt movement or jumping
    if (step.throwPressed) {
      this.tryThrowPowerRock();
    }

    if (this.throwPoseTimerMs > 0) {
      this.throwPoseTimerMs = Math.max(0, this.throwPoseTimerMs - clampedDelta);
    }

    // Update carried Power Rock visual next to Kenzoo
    if (this.hasRock) {
      const dir = this.facingRight ? 1 : -1;
      const bob = Math.sin(this.scene.time.now * 0.008) * 2.5;
      this.carriedRockSprite.setPosition(this.x + dir * 20, this.y - 4 + bob);
      this.carriedRockSprite.setVisible(true);
    }

    if (state !== PlayerState.HURT) {
      if (!step.grounded) {
        if (body.velocity.y < 0) {
          this.stateMachine.setState(
            step.isSuperJumping ? PlayerState.SUPER_JUMP : PlayerState.JUMP
          );
        } else {
          this.stateMachine.setState(PlayerState.FALL);
        }
      } else if (Math.abs(body.velocity.x) > 12) {
        this.stateMachine.setState(PlayerState.RUN);
      } else {
        this.stateMachine.setState(PlayerState.IDLE);
      }

      // Non-blocking throw pose overlay (does not mutate PlayerState or velocity)
      if (this.throwPoseTimerMs > 0) {
        const throwKey =
          this.powerState === PowerState.POWERED
            ? ANIM_KEYS.KENZOO_POWERED_THROW
            : ANIM_KEYS.KENZOO_NORMAL_THROW;
        if (this.currentAnimKey !== throwKey) {
          this.currentAnimKey = throwKey;
          this.play(throwKey, true);
        }
      } else {
        this.playAnimationForState(this.stateMachine.state);
      }
    }
  }

  public bounceFromStomp(): void {
    if (!this.stateMachine.isActive()) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    this.controller.applyVerticalImpulse(body, PLAYER_PHYSICS.STOMP_BOUNCE_VELOCITY, false);
    this.playSquashStretch(0.95, 1.05, 95);
    this.stateMachine.setState(PlayerState.JUMP);
  }

  public bounceFromBoss(): void {
    if (!this.stateMachine.isActive()) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    this.controller.applyVerticalImpulse(body, PLAYER_PHYSICS.BOSS_STOMP_BOUNCE_VELOCITY, false);
    this.playSquashStretch(0.93, 1.07, 110);
    this.stateMachine.setState(PlayerState.JUMP);
  }

  public bounceFromMushroom(): void {
    if (!this.stateMachine.isActive()) return;
    const body = this.body as Phaser.Physics.Arcade.Body;
    this.controller.applyVerticalImpulse(body, PLAYER_PHYSICS.MUSHROOM_BOUNCE_VELOCITY, true);
    this.playSquashStretch(0.92, 1.08, 130);
    this.stateMachine.setState(PlayerState.SUPER_JUMP);
  }

  public applyPowerUp(): void {
    if (!this.stateMachine.isActive()) return;

    const wasNormal = this.powerState === PowerState.NORMAL;
    this.powerState = PowerState.POWERED;
    this.maxHealth = 2;
    this.health = 2;

    if (wasNormal) {
      this.y -= 5;
      this.setTexture(TEXTURE_KEYS.KENZOO_POWERED, 0);
      this.applyHitboxForPowerState(PowerState.POWERED);
      this.currentAnimKey = '';
      this.playAnimationForState(this.stateMachine.state);
    }

    this.playSquashStretch(1.22, 1.22, 220);
    AudioManager.playPowerUp();
    this.particles.emitPowerUp(this.x, this.y - 16);
    this.callbacks.onHealthChanged(this.health, this.maxHealth, this.powerState);
  }

  public takeDamage(sourceX: number): boolean {
    if (!this.stateMachine.isActive() || this.invulnerable) {
      return false;
    }

    this.health = Math.max(0, this.health - 1);

    if (this.health > 0 && this.powerState === PowerState.POWERED) {
      this.powerState = PowerState.NORMAL;
      this.maxHealth = 1;
      this.setTexture(TEXTURE_KEYS.KENZOO_NORMAL, 0);
      this.applyHitboxForPowerState(PowerState.NORMAL);
      this.currentAnimKey = '';
    }

    this.callbacks.onHealthChanged(this.health, this.maxHealth, this.powerState);
    this.particles.emitDamageSparks(this.x, this.y);

    if (this.health <= 0) {
      this.triggerDeath();
      return true;
    }

    AudioManager.playHurt();
    this.stateMachine.setState(PlayerState.HURT);

    const body = this.body as Phaser.Physics.Arcade.Body;
    const knockDir = this.x < sourceX ? -1 : 1;
    this.controller.applyKnockback(
      body,
      knockDir * PLAYER_PHYSICS.HURT_KNOCKBACK_X,
      PLAYER_PHYSICS.HURT_KNOCKBACK_Y
    );

    this.startInvulnerability();

    this.hurtTimer?.remove();
    this.hurtTimer = this.scene.time.delayedCall(PLAYER_PHYSICS.HURT_STUN_MS, () => {
      if (!this.active || !this.stateMachine.isActive()) return;
      const grounded = body.blocked.down || body.touching.down;
      if (grounded) {
        this.stateMachine.setState(Math.abs(body.velocity.x) > 12 ? PlayerState.RUN : PlayerState.IDLE);
      } else {
        this.stateMachine.setState(body.velocity.y < 0 ? PlayerState.JUMP : PlayerState.FALL);
      }
    });

    return true;
  }

  private startInvulnerability(): void {
    this.invulnerable = true;
    this.flashTween?.stop();
    this.alpha = 1;

    this.flashTween = this.scene.tweens.add({
      targets: this,
      alpha: 0.28,
      duration: 85,
      yoyo: true,
      repeat: -1,
    });

    this.invulnTimer?.remove();
    this.invulnTimer = this.scene.time.delayedCall(PLAYER_PHYSICS.INVULN_DURATION_MS, () => {
      this.invulnerable = false;
      this.flashTween?.stop();
      if (this.active) {
        this.alpha = 1;
      }
    });
  }

  public dieImmediately(): void {
    if (this.stateMachine.state === PlayerState.DEAD || this.stateMachine.state === PlayerState.VICTORY) {
      return;
    }
    this.health = 0;
    this.callbacks.onHealthChanged(this.health, this.maxHealth, this.powerState);
    this.triggerDeath();
  }

  private triggerDeath(): void {
    if (!this.stateMachine.setState(PlayerState.DEAD)) return;

    this.clearTimers();
    this.controller.resetInput();
    this.hasRock = false;
    this.carriedRockSprite.setVisible(false);
    this.callbacks.onPowerRockChanged(false);
    AudioManager.playDeath();

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, -340);
    body.checkCollision.none = true;
    this.setCollideWorldBounds(false);

    this.scene.time.delayedCall(700, () => {
      if (this.scene.sys.isActive()) {
        this.callbacks.onDied();
      }
    });
  }

  public triggerVictory(): void {
    if (!this.stateMachine.setState(PlayerState.VICTORY)) return;

    this.clearTimers();
    this.controller.resetInput();
    this.invulnerable = true;
    this.alpha = 1;
    this.carriedRockSprite.setVisible(false);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setAllowGravity(false);
    body.setGravityY(0);

    this.scene.tweens.add({
      targets: this,
      y: this.y - 24,
      duration: 240,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeOut',
    });
  }

  public respawnAt(x: number, y: number): void {
    this.clearTimers();
    this.controller.resetAllCooldowns();

    this.powerState = PowerState.NORMAL;
    this.maxHealth = 1;
    this.health = 1;
    this.hasRock = false;
    this.throwPoseTimerMs = 0;
    this.carriedRockSprite.setVisible(false);
    this.setTexture(TEXTURE_KEYS.KENZOO_NORMAL, 0);
    this.applyHitboxForPowerState(PowerState.NORMAL);
    this.currentAnimKey = '';

    this.setPosition(x, y);
    this.setAlpha(1);
    this.setScale(1, 1);
    this.setCollideWorldBounds(true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.checkCollision.none = false;
    body.setAllowGravity(true);
    body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y);
    body.setVelocity(0, 0);

    this.stateMachine.forceReset(PlayerState.IDLE);
    this.startInvulnerability();
    this.callbacks.onHealthChanged(this.health, this.maxHealth, this.powerState);
    this.callbacks.onSuperJumpStateChanged(0, false);
    this.callbacks.onPowerRockChanged(false);
  }

  private clearTimers(): void {
    this.hurtTimer?.remove();
    this.invulnTimer?.remove();
    this.flashTween?.stop();
    this.squashTween?.stop();
  }

  public destroy(fromScene?: boolean): void {
    this.clearTimers();
    this.controller.destroy();
    if (this.carriedRockSprite?.scene) {
      this.carriedRockSprite.destroy();
    }
    super.destroy(fromScene);
  }
}
