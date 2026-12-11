import Phaser from 'phaser';
import { PLAYER_PHYSICS } from '../game/Constants';
import { AudioManager } from './AudioManager';

export interface VirtualInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  superJump: boolean;
  throwRock: boolean;
}

export interface MovementStepResult {
  grounded: boolean;
  moveDir: -1 | 0 | 1;
  jumped: boolean;
  superJumped: boolean;
  isSuperJumping: boolean;
  throwPressed: boolean;
  superJumpCooldownMs: number;
}

export class PlayerController {
  private keys: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
  };

  private coyoteTimerMs = 0;
  private jumpBufferMs = 0;
  private superJumpBufferMs = 0;
  private superJumpCooldownMs = 0;

  private wasJumpHeld = false;
  private wasSuperJumpHeld = false;
  private wasThrowHeld = false;
  private wasGrounded = false;
  private isJumpingUp = false;
  private isSuperJumping = false;

  private virtualInput: VirtualInputState = {
    left: false,
    right: false,
    jump: false,
    superJump: false,
    throwRock: false,
  };

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard!;
    this.keys = {
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
    };
  }

  public setVirtualInput(input: VirtualInputState): void {
    this.virtualInput.left = input.left;
    this.virtualInput.right = input.right;
    this.virtualInput.jump = input.jump;
    this.virtualInput.superJump = input.superJump;
    this.virtualInput.throwRock = input.throwRock;
  }

  public resetInput(): void {
    this.coyoteTimerMs = 0;
    this.jumpBufferMs = 0;
    this.superJumpBufferMs = 0;
    this.wasJumpHeld = false;
    this.wasSuperJumpHeld = false;
    this.wasThrowHeld = false;
    this.isJumpingUp = false;
    this.virtualInput.left = false;
    this.virtualInput.right = false;
    this.virtualInput.jump = false;
    this.virtualInput.superJump = false;
    this.virtualInput.throwRock = false;

    Object.values(this.keys).forEach((key) => {
      key.reset();
    });
  }

  public resetAllCooldowns(): void {
    this.superJumpCooldownMs = 0;
    this.isSuperJumping = false;
    this.wasGrounded = false;
    this.resetInput();
  }

  public getSuperJumpCooldownMs(): number {
    return this.superJumpCooldownMs;
  }

  public isSuperJumpReady(): boolean {
    return this.superJumpCooldownMs <= 0;
  }

  public applyVerticalImpulse(
    body: Phaser.Physics.Arcade.Body,
    vy: number,
    isSuper = false
  ): void {
    body.setVelocityY(vy);
    this.jumpBufferMs = 0;
    this.superJumpBufferMs = 0;
    this.coyoteTimerMs = 0;
    this.isJumpingUp = false;
    this.isSuperJumping = isSuper;
    this.wasGrounded = false;
  }

  public applyKnockback(body: Phaser.Physics.Arcade.Body, vx: number, vy: number): void {
    body.setVelocity(vx, vy);
    this.jumpBufferMs = 0;
    this.superJumpBufferMs = 0;
    this.coyoteTimerMs = 0;
    this.isJumpingUp = false;
    this.isSuperJumping = false;
    this.wasGrounded = false;
  }

  public updatePhysics(
    body: Phaser.Physics.Arcade.Body,
    deltaMs: number,
    canControl: boolean,
    onIce: boolean,
    ridingMovingPlatform: boolean,
    onJump: () => void,
    onSuperJump: () => void,
    onLand: () => void
  ): MovementStepResult {
    const dt = Math.min(deltaMs, 50) / 1000;

    // Tick Super Jump cooldown consistently
    if (this.superJumpCooldownMs > 0) {
      this.superJumpCooldownMs = Math.max(0, this.superJumpCooldownMs - deltaMs);
    }

    // Read raw keyboard + virtual touch state every frame so edge detectors never go stale
    const leftDown = this.keys.left.isDown || this.keys.a.isDown || this.virtualInput.left;
    const rightDown = this.keys.right.isDown || this.keys.d.isDown || this.virtualInput.right;
    const jumpDown =
      this.keys.space.isDown ||
      this.keys.up.isDown ||
      this.keys.w.isDown ||
      this.virtualInput.jump;
    const superJumpDown = this.keys.q.isDown || this.virtualInput.superJump;
    const throwDown = this.keys.e.isDown || this.virtualInput.throwRock;

    const jumpPressed = jumpDown && !this.wasJumpHeld;
    const superJumpPressed = superJumpDown && !this.wasSuperJumpHeld;
    const throwPressed = throwDown && !this.wasThrowHeld;

    this.wasJumpHeld = jumpDown;
    this.wasSuperJumpHeld = superJumpDown;
    this.wasThrowHeld = throwDown;

    let moveDir: -1 | 0 | 1 = 0;
    if (canControl) {
      if (leftDown && !rightDown) moveDir = -1;
      else if (rightDown && !leftDown) moveDir = 1;
    }

    if (canControl && (moveDir !== 0 || jumpPressed || superJumpPressed || throwPressed)) {
      AudioManager.unlock();
    }

    // Authoritative grounded check: allow riding upward-moving lifts while preventing jump-frame grounding
    const prevVy = body.velocity.y;
    const rawGrounded = body.blocked.down || body.touching.down || ridingMovingPlatform;
    const grounded =
      rawGrounded && (prevVy >= -25 || (ridingMovingPlatform && prevVy >= -160));

    if (grounded && !this.wasGrounded && prevVy >= 110) {
      this.isJumpingUp = false;
      this.isSuperJumping = false;
      onLand();
    }
    if (grounded && !ridingMovingPlatform && body.velocity.y > 0) {
      body.setVelocityY(0);
    }
    this.wasGrounded = grounded;

    if (grounded) {
      this.coyoteTimerMs = PLAYER_PHYSICS.COYOTE_TIME_MS;
      this.isSuperJumping = false;
    } else {
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - deltaMs);
    }

    if (canControl && jumpPressed) {
      this.jumpBufferMs = PLAYER_PHYSICS.JUMP_BUFFER_MS;
    } else {
      this.jumpBufferMs = Math.max(0, this.jumpBufferMs - deltaMs);
    }

    if (canControl && superJumpPressed) {
      this.superJumpBufferMs = PLAYER_PHYSICS.JUMP_BUFFER_MS;
    } else {
      this.superJumpBufferMs = Math.max(0, this.superJumpBufferMs - deltaMs);
    }

    // Horizontal movement (smooth continuous acceleration, no sudden velocity teleports)
    if (canControl) {
      const accel = grounded
        ? onIce
          ? PLAYER_PHYSICS.ICE_ACCEL
          : PLAYER_PHYSICS.GROUND_ACCEL
        : PLAYER_PHYSICS.AIR_ACCEL;
      const decel = grounded
        ? onIce
          ? PLAYER_PHYSICS.ICE_DECEL
          : PLAYER_PHYSICS.GROUND_DECEL
        : PLAYER_PHYSICS.AIR_DECEL;

      let vx = body.velocity.x;

      if (moveDir !== 0) {
        const reversing = Math.sign(vx) !== 0 && Math.sign(vx) !== moveDir;
        const turnMult = reversing ? (grounded && !onIce ? 2.6 : 1.55) : 1;
        const apexControlMult = !grounded && Math.abs(body.velocity.y) < 100 ? 1.15 : 1;
        vx += moveDir * accel * turnMult * apexControlMult * dt;
        vx = Phaser.Math.Clamp(vx, -PLAYER_PHYSICS.MAX_SPEED_X, PLAYER_PHYSICS.MAX_SPEED_X);
      } else {
        const decelStep = decel * dt;
        if (Math.abs(vx) <= decelStep) {
          vx = 0;
        } else {
          vx -= Math.sign(vx) * decelStep;
        }
      }

      // Prevent pushing phantom velocity into solid walls
      if ((body.blocked.left && vx < 0) || (body.blocked.right && vx > 0)) {
        vx = 0;
      }

      body.setVelocityX(vx);
    }

    // Vertical Jump & Q Super Jump handling
    let jumped = false;
    let superJumped = false;

    // Super Jump: Q key when grounded (or coyote window) and off cooldown
    if (
      canControl &&
      this.superJumpBufferMs > 0 &&
      this.coyoteTimerMs > 0 &&
      this.superJumpCooldownMs <= 0
    ) {
      body.setVelocityY(PLAYER_PHYSICS.SUPER_JUMP_VELOCITY);
      this.superJumpCooldownMs = PLAYER_PHYSICS.SUPER_JUMP_COOLDOWN_MS;
      this.superJumpBufferMs = 0;
      this.jumpBufferMs = 0;
      this.coyoteTimerMs = 0;
      this.isJumpingUp = false; // Full Super Jump arc even on quick tap
      this.isSuperJumping = true;
      this.wasGrounded = false;
      superJumped = true;
      onSuperJump();
    } else if (canControl && this.jumpBufferMs > 0 && this.coyoteTimerMs > 0) {
      // Normal jump (Space / W / Up Arrow)
      body.setVelocityY(PLAYER_PHYSICS.JUMP_VELOCITY);
      this.jumpBufferMs = 0;
      this.superJumpBufferMs = 0;
      this.coyoteTimerMs = 0;
      this.isJumpingUp = true;
      this.isSuperJumping = false;
      this.wasGrounded = false;
      jumped = true;
      onJump();
    }

    // Variable jump height (applies only to normal jumps, never cuts Super Jump)
    if (this.isJumpingUp && !jumpDown && body.velocity.y < -130) {
      body.setVelocityY(body.velocity.y * PLAYER_PHYSICS.JUMP_CUT_MULTIPLIER);
      this.isJumpingUp = false;
    }

    if (body.velocity.y >= 0) {
      this.isJumpingUp = false;
      this.isSuperJumping = false;
    }

    // Asymmetric gravity: crisp upward jump arc, snappy non-floaty descent
    if (!grounded && body.velocity.y > 0) {
      body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y * PLAYER_PHYSICS.FALL_GRAVITY_MULTIPLIER);
    } else {
      body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y);
    }

    // Clamp max downward fall speed (never cap upward bounce/super-jump velocities)
    if (body.velocity.y > PLAYER_PHYSICS.MAX_FALL_SPEED) {
      body.setVelocityY(PLAYER_PHYSICS.MAX_FALL_SPEED);
    }

    return {
      grounded,
      moveDir,
      jumped,
      superJumped,
      isSuperJumping: this.isSuperJumping,
      throwPressed: canControl && throwPressed,
      superJumpCooldownMs: this.superJumpCooldownMs,
    };
  }

  public destroy(): void {
    this.resetInput();
  }
}
