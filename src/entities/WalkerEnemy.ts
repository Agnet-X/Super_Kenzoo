import Phaser from 'phaser';
import { ANIM_KEYS, PLAYER_PHYSICS, TEXTURE_KEYS, WalkerDef } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { ParticleManager } from '../systems/ParticleManager';

export class WalkerEnemy extends Phaser.Physics.Arcade.Sprite {
  private readonly spawnDef: WalkerDef;
  private readonly platformBounds: Phaser.Geom.Rectangle[];
  private particles: ParticleManager;
  private dir: 1 | -1;
  private defeated = false;

  constructor(
    scene: Phaser.Scene,
    def: WalkerDef,
    platformBounds: Phaser.Geom.Rectangle[],
    particles: ParticleManager
  ) {
    super(scene, def.x, def.y, TEXTURE_KEYS.WALKER, 0);
    this.spawnDef = def;
    this.platformBounds = platformBounds;
    this.particles = particles;
    this.dir = def.initialDir;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(8);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y);
    body.setSize(32, 32, false);
    body.setOffset(8, 11);
    body.setCollideWorldBounds(true);

    this.play(ANIM_KEYS.WALKER_WALK);
    this.setFlipX(this.dir > 0);
    body.setVelocityX(this.dir * this.spawnDef.speed);
  }

  public isDefeated(): boolean {
    return this.defeated;
  }

  public update(): void {
    if (this.defeated || !this.active) return;

    const body = this.body as Phaser.Physics.Arcade.Body;

    // Reverse on wall collision
    if (body.blocked.left) {
      this.dir = 1;
    } else if (body.blocked.right) {
      this.dir = -1;
    }

    // Reverse at patrol boundaries
    if (this.x <= this.spawnDef.minX) {
      this.x = this.spawnDef.minX;
      this.dir = 1;
    } else if (this.x >= this.spawnDef.maxX) {
      this.x = this.spawnDef.maxX;
      this.dir = -1;
    }

    // Edge-detection: check if there is solid ground slightly ahead of feet
    if (body.blocked.down) {
      const probeX = this.x + this.dir * 18;
      const probeY = body.bottom + 8;
      const hasGroundAhead = this.platformBounds.some((rect) => rect.contains(probeX, probeY));
      if (!hasGroundAhead) {
        this.dir = this.dir === 1 ? -1 : 1;
      }
    }

    body.setVelocityX(this.dir * this.spawnDef.speed);
    this.setFlipX(this.dir > 0);
  }

  public defeat(): void {
    if (this.defeated) return;
    this.defeated = true;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.checkCollision.none = true;
    body.setAllowGravity(false);
    body.setGravityY(0);

    this.play(ANIM_KEYS.WALKER_SQUASH);
    AudioManager.playEnemyDefeat();
    this.particles.emitEnemyDefeat(this.x, this.y);

    this.scene.time.delayedCall(260, () => {
      if (this.scene && this.scene.sys.isActive()) {
        this.setActive(false);
        this.setVisible(false);
      }
    });
  }

  public resetForRespawn(): void {
    this.defeated = false;
    this.dir = this.spawnDef.initialDir;
    this.setPosition(this.spawnDef.x, this.spawnDef.y);
    this.setActive(true);
    this.setVisible(true);
    this.setFlipX(this.dir > 0);
    this.play(ANIM_KEYS.WALKER_WALK, true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.reset(this.spawnDef.x, this.spawnDef.y);
    body.checkCollision.none = false;
    body.setAllowGravity(true);
    body.setGravityY(PLAYER_PHYSICS.GRAVITY_Y);
    body.setVelocity(this.dir * this.spawnDef.speed, 0);
  }
}
