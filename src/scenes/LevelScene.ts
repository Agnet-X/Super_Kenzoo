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
import { SpikeTrap } from '../entities/SpikeTrap';
import { WalkerEnemy } from '../entities/WalkerEnemy';
import {
  ANIM_KEYS,
  GAME_HEIGHT,
  GAME_WIDTH,
  LEVEL_THEMES,
  LevelData,
  LevelThemeConfig,
  PlatformDef,
  SCENE_KEYS,
  TEXTURE_KEYS,
  TILE_SIZE,
  WORLD_HEIGHT,
} from '../game/Constants';
import { getLevelById, getTotalCoinsInLevel } from '../game/LevelDefinitions';
import { AudioManager } from '../systems/AudioManager';
import { CameraController } from '../systems/CameraController';
import { CheckpointManager } from '../systems/CheckpointManager';
import { CollisionSystem } from '../systems/CollisionSystem';
import { ParticleManager } from '../systems/ParticleManager';
import { ProgressionManager } from '../systems/ProgressionManager';
import { HUD } from '../ui/HUD';
import { showKenzyNotificationToast } from '../ui/KenzyCelebrations';
import { PauseMenu } from '../ui/PauseMenu';
import { TouchControls } from '../ui/TouchControls';

export interface LevelSceneData {
  levelId?: number;
}

export class LevelScene extends Phaser.Scene {
  private levelData!: LevelData;
  private themeConfig!: LevelThemeConfig;

  private player!: Player;
  private walkers: WalkerEnemy[] = [];
  private movingPlatforms: MovingPlatform[] = [];
  private fallingPlatforms: FallingPlatform[] = [];
  private bounceMushrooms: BounceMushroom[] = [];
  private powerRockPickups: PowerRockPickup[] = [];
  private projectiles: PowerRockProjectile[] = [];
  private boss: BossEnemy | null = null;

  private particleManager!: ParticleManager;
  private cameraController!: CameraController;
  private checkpointManager!: CheckpointManager;
  private collisionSystem!: CollisionSystem;
  private hud!: HUD;
  private pauseMenu!: PauseMenu;
  private touchControls!: TouchControls;

  private mountainsLayer!: Phaser.GameObjects.TileSprite;
  private hillsLayer!: Phaser.GameObjects.TileSprite;
  private clouds: { sprite: Phaser.GameObjects.Image; speed: number }[] = [];
  private weatherEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  private paused = false;
  private transitioning = false;
  private totalPossibleCoins = 0;

  private keyDownHandler?: (event: KeyboardEvent) => void;

  constructor() {
    super({ key: SCENE_KEYS.LEVEL });
  }

  public create(data?: LevelSceneData): void {
    this.paused = false;
    this.transitioning = false;
    this.walkers = [];
    this.movingPlatforms = [];
    this.fallingPlatforms = [];
    this.bounceMushrooms = [];
    this.powerRockPickups = [];
    this.projectiles = [];
    this.boss = null;
    this.clouds = [];
    this.weatherEmitter = undefined;

    this.levelData = getLevelById(data?.levelId ?? 1);
    this.themeConfig = LEVEL_THEMES[this.levelData.theme];
    this.totalPossibleCoins = getTotalCoinsInLevel(this.levelData);

    // Ensure physics and animations are unpaused on fresh scene start
    this.physics.world.resume();
    this.anims.resumeAll();
    this.physics.world.setBounds(0, 0, this.levelData.worldWidth, WORLD_HEIGHT + 160);
    // Prevent fast-falling objects from tunneling through 28px static, moving, and falling platforms
    this.physics.world.TILE_BIAS = 40;
    this.physics.world.OVERLAP_BIAS = 10;

    this.particleManager = new ParticleManager(this);
    this.checkpointManager = new CheckpointManager(this.levelData.playerStart);
    this.cameraController = new CameraController(this, this.levelData.worldWidth);

    this.createParallaxBackdrop();
    this.createSceneryProps();

    const {
      staticGroup: platforms,
      bounds: platformBounds,
      iceZones,
    } = this.buildPlatforms();

    // Moving Platforms
    const movingPlatformsGroup = this.add.group();
    for (const mpDef of this.levelData.movingPlatforms) {
      const mp = new MovingPlatform(this, mpDef);
      this.movingPlatforms.push(mp);
      movingPlatformsGroup.add(mp);
    }

    // Falling Platforms
    const fallingPlatformsGroup = this.add.group();
    for (const fpDef of this.levelData.fallingPlatforms) {
      const fp = new FallingPlatform(this, fpDef, this.particleManager);
      this.fallingPlatforms.push(fp);
      fallingPlatformsGroup.add(fp);
    }

    // Bounce Mushrooms
    const bounceMushroomsGroup = this.physics.add.staticGroup();
    for (const bmDef of this.levelData.bounceMushrooms) {
      const bm = new BounceMushroom(this, bmDef.x, bmDef.y, this.particleManager);
      this.bounceMushrooms.push(bm);
      bounceMushroomsGroup.add(bm);
    }

    // Lava Pools (Level 5)
    const lavaPoolsGroup = this.physics.add.staticGroup();
    for (const lv of this.levelData.lavaPools) {
      const cols = Math.max(1, Math.ceil(lv.width / TILE_SIZE));
      for (let i = 0; i < cols; i++) {
        const tile = this.add.sprite(lv.x + i * TILE_SIZE, lv.y, TEXTURE_KEYS.LAVA_POOL, 0);
        tile.setOrigin(0, 0);
        tile.setDepth(3);
        tile.play(ANIM_KEYS.LAVA_WAVE);
      }
      const hazard = this.add.zone(lv.x + lv.width / 2, lv.y + 20, lv.width - 8, 24);
      this.physics.add.existing(hazard, true);
      lavaPoolsGroup.add(hazard);
    }

    // Collectibles & Interactive groups
    const coinsGroup = this.physics.add.staticGroup();
    for (const c of this.levelData.coins) {
      const coin = new Coin(this, c.id, c.x, c.y);
      coinsGroup.add(coin);
    }

    const powerUpsGroup = this.add.group();

    const powerRockPickupsGroup = this.physics.add.staticGroup();
    for (const prDef of this.levelData.powerRocks ?? []) {
      const rockPickup = new PowerRockPickup(this, prDef.x, prDef.y);
      this.powerRockPickups.push(rockPickup);
      powerRockPickupsGroup.add(rockPickup);
    }

    const projectilesGroup = this.add.group();

    const boxesGroup = this.physics.add.staticGroup();
    for (const b of this.levelData.boxes) {
      const box = new InteractiveBox(this, b, false, this.particleManager, {
        onCoinsAwarded: (count, boxId) => {
          this.checkpointManager.recordActivatedBox(boxId);
          for (let i = 0; i < count; i++) {
            this.checkpointManager.recordBonusCoin();
          }
          this.hud.updateCoins(this.checkpointManager.getTotalCoins(), this.totalPossibleCoins);
        },
        onSpawnPowerUp: (bx, by, boxId) => {
          this.checkpointManager.recordActivatedBox(boxId);
          const orb = new PowerUp(this, bx, by);
          powerUpsGroup.add(orb);
        },
      });
      boxesGroup.add(box);
    }

    const spikesGroup = this.physics.add.staticGroup();
    for (const s of this.levelData.spikes) {
      const spike = new SpikeTrap(this, s.x, s.y);
      spikesGroup.add(spike);
    }

    const walkersGroup = this.add.group();
    for (const w of this.levelData.walkers) {
      const walker = new WalkerEnemy(this, w, platformBounds, this.particleManager);
      this.walkers.push(walker);
      walkersGroup.add(walker);
    }

    const checkpoint = new Checkpoint(
      this,
      this.levelData.checkpoint.x,
      this.levelData.checkpoint.y,
      false
    );

    const goalFlag = this.levelData.goal
      ? new GoalFlag(this, this.levelData.goal.x, this.levelData.goal.y)
      : null;

    // HUD & Pause UI
    this.hud = new HUD(
      this,
      this.levelData.shortName,
      this.levelData.id,
      this.totalPossibleCoins,
      () => this.togglePause()
    );
    this.pauseMenu = new PauseMenu(this, {
      onResume: () => this.setPaused(false),
      onRestart: () => this.restartLevel(),
      onLevelSelect: () => this.goToLevelSelect(),
      onMainMenu: () => this.goToMainMenu(),
    });
    this.touchControls = new TouchControls(this);

    // Level 5 Boss (King Thornback)
    if (this.levelData.boss) {
      this.boss = new BossEnemy(this, this.levelData.boss, this.particleManager, {
        onHealthChanged: (hp, maxHp) => {
          this.hud.updateBossHealth(hp, maxHp, true);
        },
        onDefeated: () => this.handleBossVictory(),
      });
    }

    // Spawn Kenzoo
    this.player = new Player(
      this,
      this.levelData.playerStart.x,
      this.levelData.playerStart.y,
      this.levelData.worldWidth,
      this.particleManager,
      {
        onHealthChanged: (hp, maxHp, power) => {
          this.hud.updateHealth(hp, maxHp, power);
        },
        onSuperJumpStateChanged: (cooldownRemainingMs, justActivated) => {
          this.hud.updateSuperJump(cooldownRemainingMs, justActivated);
          this.touchControls?.updateSuperJumpCooldown(cooldownRemainingMs);
        },
        onPowerRockChanged: (hasRock) => {
          this.hud.updatePowerRock(hasRock);
          this.touchControls?.updatePowerRock(hasRock);
        },
        onThrowPowerRock: (spawnX, spawnY, dir) => {
          const projectile = new PowerRockProjectile(
            this,
            spawnX,
            spawnY,
            dir,
            this.particleManager
          );
          this.projectiles.push(projectile);
          projectilesGroup.add(projectile);
        },
        onSuperJumpFeedback: () => {
          this.cameraController.shakeSuperJump();
        },
        onDied: () => this.handlePlayerDeath(),
      }
    );

    this.cameraController.follow(this.player);
    this.cameraController.snapToTarget();

    // Non-blocking Level Intro Banner & subtle Level 1 ability hints
    this.showLevelIntroBanner();
    if (this.levelData.id === 1) {
      this.createWorldHintSign(1868, 540, 'POWER ROCK', 'Press E to Throw');
      this.createWorldHintSign(3312, 556, 'SUPER JUMP', 'Press Q');
    }

    // Wire collisions
    this.collisionSystem = new CollisionSystem(
      this,
      this.player,
      platforms,
      iceZones,
      movingPlatformsGroup,
      fallingPlatformsGroup,
      bounceMushroomsGroup,
      boxesGroup,
      walkersGroup,
      spikesGroup,
      lavaPoolsGroup,
      coinsGroup,
      powerUpsGroup,
      powerRockPickupsGroup,
      projectilesGroup,
      checkpoint,
      goalFlag,
      this.boss,
      this.cameraController,
      {
        onCollectCoin: (coin) => {
          AudioManager.playCoin();
          this.particleManager.emitCoinBurst(coin.x, coin.y);
          this.checkpointManager.recordPermanentCoin(coin.coinId);
          this.hud.updateCoins(this.checkpointManager.getTotalCoins(), this.totalPossibleCoins);
        },
        onActivateCheckpoint: (cp) => {
          if (this.checkpointManager.activateCheckpoint(cp.x, this.levelData.checkpoint.y)) {
            AudioManager.playCheckpoint();
            this.particleManager.emitCheckpoint(cp.x, this.levelData.checkpoint.y);
            this.hud.updateCheckpoint(true, this.checkpointManager.getRespawnsRemaining());
          }
        },
        onReachGoal: () => {
          if (goalFlag) {
            this.handleVictory(goalFlag);
          }
        },
      }
    );

    // Keyboard shortcuts for Pause & Restart
    this.keyDownHandler = (event: KeyboardEvent) => {
      if (this.transitioning) return;

      if (event.code === 'Escape' || event.code === 'KeyP') {
        AudioManager.unlock();
        this.togglePause();
      } else if (event.code === 'KeyR') {
        AudioManager.unlock();
        this.restartLevel();
      }
    };
    this.input.keyboard?.on('keydown', this.keyDownHandler);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cleanupScene();
    });
  }

  private showLevelIntroBanner(): void {
    const banner = this.add.container(GAME_WIDTH / 2, 134);
    banner.setScrollFactor(0);
    banner.setDepth(90);

    const pill = this.add.graphics();
    pill.fillStyle(0x0f172a, 0.84);
    pill.fillRoundedRect(-290, -34, 580, 68, 14);
    pill.lineStyle(2, this.themeConfig.accentNum, 0.75);
    pill.strokeRoundedRect(-290, -34, 580, 68, 14);

    const title = this.add.text(0, -10, `${this.levelData.name}  ·  ${this.levelData.difficulty}`, {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '20px',
      fontStyle: '800',
      color: this.themeConfig.accentHex,
    });
    title.setOrigin(0.5);

    const sub = this.add.text(0, 15, this.levelData.subtitle, {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '13px',
      fontStyle: '600',
      color: '#E2E8F0',
    });
    sub.setOrigin(0.5);

    banner.add([pill, title, sub]);
    banner.setAlpha(0);

    this.tweens.add({
      targets: banner,
      alpha: 1,
      duration: 240,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: banner,
          alpha: 0,
          delay: 2400,
          duration: 600,
          onComplete: () => {
            if (banner.scene) banner.destroy(true);
          },
        });
      },
    });
  }

  private createWorldHintSign(x: number, y: number, title: string, detail: string): void {
    const sign = this.add.container(x, y);
    sign.setDepth(3);

    const card = this.add.graphics();
    card.fillStyle(0x0f172a, 0.78);
    card.fillRoundedRect(-92, -22, 184, 44, 8);
    card.lineStyle(1.5, 0x38bdf8, 0.55);
    card.strokeRoundedRect(-92, -22, 184, 44, 8);

    const titleText = this.add
      .text(0, -8, title, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '12px',
        fontStyle: '800',
        color: '#38BDF8',
      })
      .setOrigin(0.5);

    const detailText = this.add
      .text(0, 9, detail, {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12px',
        fontStyle: '700',
        color: '#F8FAFC',
      })
      .setOrigin(0.5);

    sign.add([card, titleText, detailText]);
  }

  private createParallaxBackdrop(): void {
    const sky = this.add.graphics();
    sky.fillGradientStyle(
      this.themeConfig.skyTop,
      this.themeConfig.skyTop,
      this.themeConfig.skyBottom,
      this.themeConfig.skyBottom,
      1
    );
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    sky.setScrollFactor(0);
    sky.setDepth(0);

    this.mountainsLayer = this.add.tileSprite(
      0,
      GAME_HEIGHT - 360,
      GAME_WIDTH,
      320,
      this.themeConfig.mountainsKey
    );
    this.mountainsLayer.setOrigin(0, 0);
    this.mountainsLayer.setScrollFactor(0);
    this.mountainsLayer.setDepth(1);

    this.hillsLayer = this.add.tileSprite(
      0,
      GAME_HEIGHT - 250,
      GAME_WIDTH,
      220,
      this.themeConfig.hillsKey
    );
    this.hillsLayer.setOrigin(0, 0);
    this.hillsLayer.setScrollFactor(0);
    this.hillsLayer.setDepth(2);

    if (this.themeConfig.hasClouds) {
      const cloudCount = 14;
      for (let i = 0; i < cloudCount; i++) {
        const cx = i * 240 + (i % 2) * 80;
        const cy = 78 + (i % 3) * 46;
        const tex = i % 2 === 0 ? TEXTURE_KEYS.CLOUD_LG : TEXTURE_KEYS.CLOUD_SM;
        const cloud = this.add.image(cx, cy, tex);
        cloud.setScrollFactor(0.25);
        cloud.setDepth(2);
        if (this.levelData.theme === 'forest') cloud.setAlpha(0.55);
        else if (this.levelData.theme === 'desert') cloud.setAlpha(0.7);
        this.clouds.push({ sprite: cloud, speed: 10 + (i % 3) * 5 });
      }
    }

    if (this.themeConfig.weatherParticle === 'snow') {
      this.weatherEmitter = this.add.particles(0, -12, TEXTURE_KEYS.PARTICLE_SNOW, {
        x: { min: 0, max: GAME_WIDTH },
        speedY: { min: 55, max: 115 },
        speedX: { min: -28, max: -8 },
        scale: { min: 0.65, max: 1.15 },
        alpha: { start: 0.85, end: 0.2 },
        lifespan: 7000,
        frequency: 110,
      });
      this.weatherEmitter.setScrollFactor(0);
      this.weatherEmitter.setDepth(25);
    } else if (this.themeConfig.weatherParticle === 'ember') {
      this.weatherEmitter = this.add.particles(0, GAME_HEIGHT + 12, TEXTURE_KEYS.PARTICLE_EMBER, {
        x: { min: 0, max: GAME_WIDTH },
        speedY: { min: -120, max: -55 },
        speedX: { min: -20, max: 20 },
        scale: { start: 1.0, end: 0.2 },
        alpha: { start: 0.9, end: 0 },
        lifespan: 5200,
        frequency: 130,
      });
      this.weatherEmitter.setScrollFactor(0);
      this.weatherEmitter.setDepth(25);
    }
  }

  private createSceneryProps(): void {
    for (const item of this.levelData.scenery) {
      if (item.type === 'torch') {
        const torch = this.add.sprite(item.x, item.y, TEXTURE_KEYS.TORCH, 0);
        torch.setOrigin(0.5, 1);
        if (item.scale) torch.setScale(item.scale);
        torch.setDepth(3);
        torch.play(ANIM_KEYS.TORCH_FLICKER);
        continue;
      }

      let key: string = TEXTURE_KEYS.FLOWER_PATCH;
      switch (item.type) {
        case 'tree':
          key = TEXTURE_KEYS.TREE_ROUND;
          break;
        case 'bush':
          key = TEXTURE_KEYS.BUSH;
          break;
        case 'flower':
          key = TEXTURE_KEYS.FLOWER_PATCH;
          break;
        case 'mushroom_lg':
          key = TEXTURE_KEYS.MUSHROOM_PROP_LG;
          break;
        case 'mushroom_sm':
          key = TEXTURE_KEYS.MUSHROOM_PROP_SM;
          break;
        case 'pillar':
          key = TEXTURE_KEYS.DESERT_PILLAR;
          break;
        case 'ruin':
          key = TEXTURE_KEYS.DESERT_RUIN;
          break;
        case 'snow_pine':
          key = TEXTURE_KEYS.SNOW_PINE;
          break;
        case 'ice_crystal':
          key = TEXTURE_KEYS.ICE_CRYSTAL;
          break;
        case 'castle_arch':
          key = TEXTURE_KEYS.CASTLE_ARCH;
          break;
      }

      const prop = this.add.image(item.x, item.y, key);
      prop.setOrigin(0.5, 1);
      if (item.scale) prop.setScale(item.scale);
      if (item.type === 'mushroom_lg' || item.type === 'mushroom_sm') {
        prop.setAlpha(0.75);
        prop.setDepth(2);
      } else {
        prop.setDepth(3);
      }
    }
  }

  private buildPlatforms(): {
    staticGroup: Phaser.Physics.Arcade.StaticGroup;
    bounds: Phaser.Geom.Rectangle[];
    iceZones: Phaser.GameObjects.Zone[];
  } {
    const staticGroup = this.physics.add.staticGroup();
    const bounds: Phaser.Geom.Rectangle[] = [];
    const iceZones: Phaser.GameObjects.Zone[] = [];

    for (const plat of this.levelData.platforms) {
      this.renderPlatformVisuals(plat);

      // Single solid physics collider per platform span prevents seam snagging
      const collider = this.add.zone(
        plat.x + plat.width / 2,
        plat.y + plat.height / 2,
        plat.width,
        plat.height
      );
      this.physics.add.existing(collider, true);
      staticGroup.add(collider);

      bounds.push(new Phaser.Geom.Rectangle(plat.x, plat.y, plat.width, plat.height));

      if (plat.surface === 'ice') {
        const iceZone = this.add.zone(plat.x + plat.width / 2, plat.y - 2, plat.width, 8);
        this.physics.add.existing(iceZone, true);
        iceZones.push(iceZone);
      }
    }

    return { staticGroup, bounds, iceZones };
  }

  private renderPlatformVisuals(plat: PlatformDef): void {
    const cols = Math.round(plat.width / TILE_SIZE);
    const rows = Math.max(1, Math.ceil(plat.height / TILE_SIZE));
    const terrainKey = this.themeConfig.terrainKey;
    const isIce = plat.surface === 'ice';

    if (plat.kind === 'floating') {
      for (let c = 0; c < cols; c++) {
        let frame = 5;
        if (cols === 1) frame = 5;
        else if (c === 0) frame = 4;
        else if (c === cols - 1) frame = 6;
        const tile = this.add.image(plat.x + c * TILE_SIZE, plat.y, terrainKey, frame);
        tile.setOrigin(0, 0);
        tile.setDepth(4);
      }
      return;
    }

    if (plat.kind === 'dais') {
      for (let c = 0; c < cols; c++) {
        const tile = this.add.image(plat.x + c * TILE_SIZE, plat.y, terrainKey, 7);
        tile.setOrigin(0, 0);
        tile.setDepth(4);
      }
      return;
    }

    // Ground or curb platform
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let frame = 3; // soil/body
        if (r === 0) {
          if (isIce) frame = 8;
          else if (cols === 1) frame = 1;
          else if (c === 0) frame = 0;
          else if (c === cols - 1) frame = 2;
          else frame = 1;
        }
        const tile = this.add.image(
          plat.x + c * TILE_SIZE,
          plat.y + r * TILE_SIZE,
          terrainKey,
          frame
        );
        tile.setOrigin(0, 0);
        tile.setDepth(4);
      }
    }
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;

    const dtMs = Math.min(delta, 50);

    // Update moving platforms first, then apply downward carry before player movement
    for (const mp of this.movingPlatforms) {
      mp.updatePlatform(dtMs);
    }
    this.collisionSystem.applyMovingPlatformCarry(this.player, dtMs);

    for (const fp of this.fallingPlatforms) {
      fp.updatePlatform(dtMs);
    }

    for (const bm of this.bounceMushrooms) {
      bm.updateCooldown(dtMs);
    }

    this.player.controller.setVirtualInput(this.touchControls.getInputState());
    this.player.update(dtMs);

    this.projectiles = this.projectiles.filter((p) => p.active && !p.isConsumed());
    for (const proj of this.projectiles) {
      proj.updateProjectile(dtMs);
    }

    for (const walker of this.walkers) {
      walker.update();
    }

    if (this.boss) {
      this.boss.updateBoss(dtMs, this.player.x);
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    this.cameraController.update(dtMs, this.player.isFacingRight(), body.velocity.x);

    // Update HUD progress bar toward goal or boss throne
    const targetX =
      this.levelData.goal?.x ?? this.levelData.boss?.x ?? this.levelData.worldWidth;
    this.hud.updateProgress(this.player.x / Math.max(1, targetX));

    // Parallax scrolling
    const camX = this.cameras.main.scrollX;
    this.mountainsLayer.tilePositionX = camX * 0.15;
    this.hillsLayer.tilePositionX = camX * 0.35;

    const dt = dtMs / 1000;
    for (const c of this.clouds) {
      c.sprite.x -= c.speed * dt;
      if (c.sprite.x < -120) {
        c.sprite.x = this.levelData.worldWidth * 0.35 + 240;
      }
    }
  }

  private handlePlayerDeath(): void {
    if (this.transitioning) return;

    if (this.checkpointManager.canRespawnAtCheckpoint()) {
      const respawnPos = this.checkpointManager.consumeCheckpointRespawn();
      this.hud.updateCheckpoint(true, this.checkpointManager.getRespawnsRemaining());

      this.cameras.main.fadeOut(180, 15, 23, 42);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        if (!this.sys.isActive()) return;

        for (const walker of this.walkers) {
          walker.resetForRespawn();
        }
        for (const fp of this.fallingPlatforms) {
          fp.resetPlatform();
        }
        for (const rock of this.powerRockPickups) {
          rock.resetForRespawn();
        }
        for (const proj of this.projectiles) {
          if (proj.scene) proj.destroy();
        }
        this.projectiles = [];
        if (this.boss) {
          this.boss.resetForRespawn();
          this.hud.updateBossHealth(this.boss.getMaxHealth(), this.boss.getMaxHealth(), false);
        }

        this.player.respawnAt(respawnPos.x, respawnPos.y);
        this.cameraController.snapToTarget();
        this.cameras.main.fadeIn(220, 15, 23, 42);
      });
      return;
    }

    this.transitioning = true;
    this.touchControls.setGameplayActive(false);
    this.scene.start(SCENE_KEYS.GAME_OVER, {
      levelId: this.levelData.id,
      coinsCollected: this.checkpointManager.getTotalCoins(),
      totalPossibleCoins: this.totalPossibleCoins,
    });
  }

  private handleVictory(goalFlag: GoalFlag): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.touchControls.setGameplayActive(false);

    const collected = this.checkpointManager.getTotalCoins();
    ProgressionManager.completeLevel(this.levelData.id, collected);

    this.player.triggerVictory();
    AudioManager.playVictory();
    this.particleManager.emitVictoryConfetti(goalFlag.x, goalFlag.y);
    showKenzyNotificationToast(this, this.levelData.id, 98);

    this.time.delayedCall(1550, () => {
      if (!this.sys.isActive()) return;
      this.scene.start(SCENE_KEYS.VICTORY, {
        levelId: this.levelData.id,
        coinsCollected: collected,
        totalPossibleCoins: this.totalPossibleCoins,
      });
    });
  }

  private handleBossVictory(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.touchControls.setGameplayActive(false);

    const collected = this.checkpointManager.getTotalCoins();
    ProgressionManager.completeLevel(this.levelData.id, collected);

    this.player.triggerVictory();
    AudioManager.playVictory();
    showKenzyNotificationToast(this, this.levelData.id, 98);

    this.time.delayedCall(1850, () => {
      if (!this.sys.isActive()) return;
      this.scene.start(SCENE_KEYS.VICTORY, {
        levelId: this.levelData.id,
        coinsCollected: collected,
        totalPossibleCoins: this.totalPossibleCoins,
      });
    });
  }

  private togglePause(): void {
    if (this.transitioning || !this.player.stateMachine.isActive()) return;
    this.setPaused(!this.paused);
  }

  private setPaused(shouldPause: boolean): void {
    if (this.paused === shouldPause) return;
    this.paused = shouldPause;

    this.player.controller.resetInput();
    this.touchControls.setGameplayActive(!this.paused);

    if (this.paused) {
      this.physics.world.pause();
      this.anims.pauseAll();
      this.pauseMenu.show();
    } else {
      this.physics.world.resume();
      this.anims.resumeAll();
      this.pauseMenu.hide();
    }
  }

  private restartLevel(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.physics?.world?.resume();
    this.anims?.resumeAll();
    this.scene.restart({ levelId: this.levelData.id });
  }

  private goToLevelSelect(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.physics?.world?.resume();
    this.anims?.resumeAll();
    this.scene.start(SCENE_KEYS.LEVEL_SELECT);
  }

  private goToMainMenu(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.physics?.world?.resume();
    this.anims?.resumeAll();
    this.scene.start(SCENE_KEYS.MENU);
  }

  private cleanupScene(): void {
    if (this.keyDownHandler) {
      this.input?.keyboard?.off('keydown', this.keyDownHandler);
      this.keyDownHandler = undefined;
    }
    if (this.weatherEmitter?.scene) {
      this.weatherEmitter.destroy();
    }
    this.projectiles = [];
    this.powerRockPickups = [];
    this.physics?.world?.resume();
    this.anims?.resumeAll();
    this.particleManager?.destroy();
    this.hud?.destroy();
    this.pauseMenu?.destroy();
    this.touchControls?.destroy();
  }
}
