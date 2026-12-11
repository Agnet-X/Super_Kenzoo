import Phaser from 'phaser';
import { BossEnemy } from '../entities/BossEnemy';
import { BounceMushroom } from '../entities/BounceMushroom';
import { Checkpoint } from '../entities/Checkpoint';
import { Coin } from '../entities/Coin';
import { FallingPlatform } from '../entities/FallingPlatform';
import { GoalFlag } from '../entities/GoalFlag';
import { InteractiveBox } from '../entities/InteractiveBox';
import { MovingPlatform } from '../entities/MovingPlatform';
import { Player } from '../entities/Player';
import { PowerRockPickup } from '../entities/PowerRockPickup';
import { PowerRockProjectile } from '../entities/PowerRockProjectile';
import { PowerUp } from '../entities/PowerUp';
import { WalkerEnemy } from '../entities/WalkerEnemy';
import { CameraController } from './CameraController';

export interface CollisionCallbacks {
  onCollectCoin: (coin: Coin) => void;
  onActivateCheckpoint: (checkpoint: Checkpoint) => void;
  onReachGoal: () => void;
}

export class CollisionSystem {
  private standingMovingPlatform: MovingPlatform | null = null;

  constructor(
    scene: Phaser.Scene,
    player: Player,
    platforms: Phaser.Physics.Arcade.StaticGroup,
    iceZones: Phaser.GameObjects.Zone[],
    movingPlatforms: Phaser.GameObjects.Group,
    fallingPlatforms: Phaser.GameObjects.Group,
    bounceMushrooms: Phaser.Physics.Arcade.StaticGroup,
    boxes: Phaser.Physics.Arcade.StaticGroup,
    walkers: Phaser.GameObjects.Group,
    spikes: Phaser.Physics.Arcade.StaticGroup,
    lavaPools: Phaser.Physics.Arcade.StaticGroup,
    coins: Phaser.Physics.Arcade.StaticGroup,
    powerUps: Phaser.GameObjects.Group,
    powerRockPickups: Phaser.Physics.Arcade.StaticGroup,
    projectiles: Phaser.GameObjects.Group,
    checkpoint: Checkpoint,
    goalFlag: GoalFlag | null,
    boss: BossEnemy | null,
    cameraController: CameraController,
    callbacks: CollisionCallbacks
  ) {
    // Solid static platform collisions
    scene.physics.add.collider(player, platforms);
    scene.physics.add.collider(walkers, platforms);
    scene.physics.add.collider(walkers, boxes);
    if (boss) {
      scene.physics.add.collider(boss, platforms);
    }

    // Ice surface detection (non-blocking overlap check on top of ice zones)
    for (const ice of iceZones) {
      scene.physics.add.overlap(player, ice, () => {
        const pBody = player.body as Phaser.Physics.Arcade.Body;
        if (pBody.blocked.down || pBody.touching.down) {
          player.setOnIce(true);
        }
      });
    }

    // Moving Platforms (one-way top landing + smooth horizontal walking)
    scene.physics.add.collider(
      player,
      movingPlatforms,
      (pObj, mpObj) => {
        const p = pObj as Player;
        const mp = mpObj as MovingPlatform;
        const pBody = p.body as Phaser.Physics.Arcade.Body;
        const mpBody = mp.body as Phaser.Physics.Arcade.Body;
        if (
          pBody.velocity.y >= mpBody.velocity.y - 45 &&
          (pBody.blocked.down || pBody.touching.down)
        ) {
          this.standingMovingPlatform = mp;
          p.setRidingMovingPlatform(true);
        }
      },
      (pObj, mpObj) => {
        const pBody = (pObj as Player).body as Phaser.Physics.Arcade.Body;
        const mpBody = (mpObj as MovingPlatform).body as Phaser.Physics.Arcade.Body;
        const prevFeet = pBody.prev.y + pBody.height;
        const mpPrevTop = mpBody.prev.y;
        return (
          pBody.velocity.y >= mpBody.velocity.y - 45 &&
          (prevFeet <= mpPrevTop + 20 || pBody.bottom <= mpBody.top + 22)
        );
      }
    );

    // Falling Platforms
    scene.physics.add.collider(player, fallingPlatforms, (pObj, fpObj) => {
      const fp = fpObj as FallingPlatform;
      const p = pObj as Player;
      const pBody = p.body as Phaser.Physics.Arcade.Body;
      const fpBody = fp.body as Phaser.Physics.Arcade.Body;
      if ((pBody.blocked.down || pBody.touching.down) && pBody.bottom <= fpBody.top + 18) {
        fp.triggerStep();
      }
    });

    // Bounce Mushrooms
    scene.physics.add.overlap(player, bounceMushrooms, (pObj, bmObj) => {
      const p = pObj as Player;
      const bm = bmObj as BounceMushroom;
      if (!p.stateMachine.isActive()) return;

      const pBody = p.body as Phaser.Physics.Arcade.Body;
      if (pBody.velocity.y >= -90 && bm.triggerBounce()) {
        p.bounceFromMushroom();
        cameraController.shakeLight();
      }
    });

    // Interactive Box collision + underside hit detection
    scene.physics.add.collider(player, boxes, (pObj, bObj) => {
      const p = pObj as Player;
      const box = bObj as InteractiveBox;
      if (!p.stateMachine.isActive()) return;

      const pBody = p.body as Phaser.Physics.Arcade.Body;
      const bBody = box.body as Phaser.Physics.Arcade.StaticBody;

      const hitFromBelow =
        pBody.blocked.up || (bBody.touching.down && pBody.top >= bBody.bottom - 12);
      if (hitFromBelow && box.hitFromBelow()) {
        cameraController.shakeLight();
      }
    });

    // Player vs Walker Enemy
    scene.physics.add.overlap(player, walkers, (pObj, wObj) => {
      const p = pObj as Player;
      const walker = wObj as WalkerEnemy;
      if (!p.stateMachine.isActive() || walker.isDefeated()) return;

      const pBody = p.body as Phaser.Physics.Arcade.Body;
      const wBody = walker.body as Phaser.Physics.Arcade.Body;

      const isStomping = pBody.velocity.y > 0 && pBody.bottom <= wBody.top + 20;
      if (isStomping) {
        walker.defeat();
        p.bounceFromStomp();
        cameraController.shakeLight();
      } else if (!p.isInvulnerable()) {
        if (p.takeDamage(walker.x)) {
          cameraController.shakeDamage();
        }
      }
    });

    // Player vs Level 5 Boss (King Thornback)
    if (boss) {
      scene.physics.add.overlap(player, boss, (pObj, bossObj) => {
        const p = pObj as Player;
        const b = bossObj as BossEnemy;
        if (!p.stateMachine.isActive() || b.isDefeated()) return;

        const pBody = p.body as Phaser.Physics.Arcade.Body;
        const bBody = b.body as Phaser.Physics.Arcade.Body;

        const isStomping = pBody.velocity.y > 0 && pBody.bottom <= bBody.top + 24;
        if (isStomping && !b.isInvulnerable()) {
          if (b.takeStompDamage()) {
            p.bounceFromBoss();
            cameraController.shakeDamage();
          }
        } else if (!b.isInvulnerable() && !p.isInvulnerable()) {
          if (p.takeDamage(b.x)) {
            cameraController.shakeDamage();
          }
        }
      });
    }

    // Power Rock Projectiles (never collide with Player or Spike Traps!)
    scene.physics.add.collider(projectiles, platforms, (projObj) => {
      const proj = projObj as PowerRockProjectile;
      proj.hitSolid();
    });

    scene.physics.add.collider(projectiles, boxes, (projObj) => {
      const proj = projObj as PowerRockProjectile;
      proj.hitSolid();
    });

    scene.physics.add.overlap(projectiles, walkers, (projObj, wObj) => {
      const proj = projObj as PowerRockProjectile;
      const walker = wObj as WalkerEnemy;
      if (proj.isConsumed() || walker.isDefeated()) return;

      if (proj.hitEnemy()) {
        walker.defeat();
        cameraController.shakeLight();
      }
    });

    if (boss) {
      scene.physics.add.overlap(projectiles, boss, (projObj, bObj) => {
        const proj = projObj as PowerRockProjectile;
        const b = bObj as BossEnemy;
        if (proj.isConsumed() || b.isDefeated()) return;

        if (proj.hitEnemy()) {
          if (!b.isInvulnerable() && b.takeProjectileDamage()) {
            cameraController.shakeDamage();
          }
        }
      });
    }

    // Player vs Spike Trap
    scene.physics.add.overlap(player, spikes, (pObj, sObj) => {
      const p = pObj as Player;
      const spike = sObj as Phaser.Physics.Arcade.Sprite;
      if (!p.stateMachine.isActive() || p.isInvulnerable()) return;

      if (p.takeDamage(spike.x)) {
        cameraController.shakeDamage();
      }
    });

    // Player vs Lava Pools (Level 5)
    scene.physics.add.overlap(player, lavaPools, (pObj) => {
      const p = pObj as Player;
      if (!p.stateMachine.isActive()) return;
      cameraController.shakeDamage();
      p.dieImmediately();
    });

    // Player vs Coins
    scene.physics.add.overlap(player, coins, (pObj, cObj) => {
      const p = pObj as Player;
      const coin = cObj as Coin;
      if (!p.stateMachine.isActive()) return;
      if (coin.collect()) {
        callbacks.onCollectCoin(coin);
      }
    });

    // Player vs Power Rock Pickups (Carry max 1 at a time)
    scene.physics.add.overlap(player, powerRockPickups, (pObj, rockObj) => {
      const p = pObj as Player;
      const pickup = rockObj as PowerRockPickup;
      if (!p.stateMachine.isActive() || p.hasPowerRock()) return;
      if (pickup.collect()) {
        p.collectPowerRock();
      }
    });

    // Player vs Super Orb
    scene.physics.add.overlap(player, powerUps, (pObj, orbObj) => {
      const p = pObj as Player;
      const orb = orbObj as PowerUp;
      if (!p.stateMachine.isActive()) return;
      if (orb.collect()) {
        p.applyPowerUp();
      }
    });

    // Player vs Checkpoint
    scene.physics.add.overlap(player, checkpoint, (pObj, cpObj) => {
      const p = pObj as Player;
      const cp = cpObj as Checkpoint;
      if (!p.stateMachine.isActive()) return;
      if (cp.activate()) {
        callbacks.onActivateCheckpoint(cp);
      }
    });

    // Player vs Goal Flag
    if (goalFlag) {
      scene.physics.add.overlap(player, goalFlag, (pObj, gfObj) => {
        const p = pObj as Player;
        const gf = gfObj as GoalFlag;
        if (!p.stateMachine.isActive()) return;
        if (gf.trigger()) {
          callbacks.onReachGoal();
        }
      });
    }
  }

  public applyMovingPlatformCarry(player: Player, dtMs: number): void {
    if (!this.standingMovingPlatform) return;
    const mp = this.standingMovingPlatform;
    const pBody = player.body as Phaser.Physics.Arcade.Body;
    const mpBody = mp.body as Phaser.Physics.Arcade.Body;

    // Horizontal carry is handled natively by directControl + ProcessY friction without double-stepping.
    // For descending vertical platforms, gently match downward velocity so feet stay planted.
    if (pBody.velocity.y >= -150 && Math.abs(pBody.bottom - mpBody.top) <= 14) {
      if (mp.deltaY > 0) {
        const dtSec = Math.max(0.008, Math.min(dtMs, 50) / 1000);
        pBody.setVelocityY(Math.max(pBody.velocity.y, mp.deltaY / dtSec + 25));
      }
      player.setRidingMovingPlatform(true);
    }

    this.standingMovingPlatform = null;
  }
}
