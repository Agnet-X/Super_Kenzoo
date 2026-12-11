import Phaser from 'phaser';
import {
  ANIM_KEYS,
  GAME_HEIGHT,
  GAME_WIDTH,
  SCENE_KEYS,
  TEXTURE_KEYS,
} from '../game/Constants';
import { getLevelById } from '../game/LevelDefinitions';
import { AudioManager } from '../systems/AudioManager';
import { ProgressionManager } from '../systems/ProgressionManager';
import { createArcadeButton, createPanelBox } from '../ui/GameScreens';
import {
  KenzyCelebrationConfig,
  getKenzyCelebration,
  showKenzyNotificationToast,
} from '../ui/KenzyCelebrations';

export interface VictoryData {
  levelId: number;
  coinsCollected: number;
  totalPossibleCoins: number;
}

export class VictoryScene extends Phaser.Scene {
  private levelId = 1;
  private fireworkTimer?: Phaser.Time.TimerEvent;
  private confettiEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private burstEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private ambientEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super({ key: SCENE_KEYS.VICTORY });
  }

  public create(data: VictoryData): void {
    this.levelId = data?.levelId ?? 1;
    const coins = data?.coinsCollected ?? 0;
    const total = data?.totalPossibleCoins ?? 45;
    const level = getLevelById(this.levelId);
    const cfg = getKenzyCelebration(this.levelId);
    const isFinalBossVictory = this.levelId === 5;
    const hasNextLevel = this.levelId < 5;

    // 1. Level-specific celebratory sky gradient
    const sky = this.add.graphics();
    sky.fillGradientStyle(cfg.skyTop, cfg.skyTop, cfg.skyBottom, cfg.skyBottom, 1);
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // 2. Unique living celebration background per level
    this.createLevelCelebrationBackdrop(cfg);

    // 3. Confetti & reusable burst particle emitter
    this.confettiEmitter = this.add.particles(GAME_WIDTH / 2, -20, TEXTURE_KEYS.PARTICLE_CONFETTI, {
      x: { min: -GAME_WIDTH / 2, max: GAME_WIDTH / 2 },
      speedY: { min: 85, max: 195 },
      speedX: { min: -45, max: 45 },
      rotate: { min: 0, max: 360 },
      lifespan: 4400,
      frequency: isFinalBossVictory ? 55 : 95,
      tint: cfg.particleTints,
    });
    this.confettiEmitter.setDepth(2);

    this.burstEmitter = this.add.particles(0, 0, TEXTURE_KEYS.PARTICLE_SPARKLE, {
      speed: { min: 90, max: 260 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.5, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 700,
      tint: cfg.particleTints,
      emitting: false,
    });
    this.burstEmitter.setDepth(12);

    // 4. Animated top Kenzy Notification Toast + unique level chime
    showKenzyNotificationToast(this, this.levelId, 52);
    this.time.delayedCall(120, () => {
      AudioManager.playKenzyChime(this.levelId);
    });

    // 5. Left Card — Creative Personalized Celebration for Kenzy
    this.buildKenzyCelebrationCard(cfg, 385, 398);

    // 6. Right Panel — Level Stats & Navigation
    this.buildScoreAndActionsPanel(
      935,
      398,
      level.shortName,
      coins,
      total,
      hasNextLevel,
      isFinalBossVictory,
      cfg
    );

    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'Enter') {
        AudioManager.unlock();
        AudioManager.playMenuClick();
        this.goToLevel(hasNextLevel ? this.levelId + 1 : 1);
      } else if (event.code === 'KeyR') {
        AudioManager.unlock();
        AudioManager.playMenuClick();
        this.goToLevel(this.levelId);
      }
    };
    this.input.keyboard?.on('keydown', onKey);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input?.keyboard?.off('keydown', onKey);
      this.fireworkTimer?.remove();
      if (this.confettiEmitter?.scene) this.confettiEmitter.destroy();
      if (this.burstEmitter?.scene) this.burstEmitter.destroy();
      if (this.ambientEmitter?.scene) this.ambientEmitter.destroy();
    });
  }

  private createLevelCelebrationBackdrop(cfg: KenzyCelebrationConfig): void {
    switch (cfg.levelId) {
      case 1: {
        // Rotating warm golden sunbeams behind Kenzy's card
        const beams = this.add.graphics({ x: 385, y: 340 });
        beams.setDepth(1);
        for (let i = 0; i < 12; i++) {
          const angle = (i * Math.PI * 2) / 12;
          const spread = 0.12;
          beams.fillStyle(0xfef08a, 0.11);
          beams.beginPath();
          beams.moveTo(0, 0);
          beams.lineTo(Math.cos(angle - spread) * 520, Math.sin(angle - spread) * 520);
          beams.lineTo(Math.cos(angle + spread) * 520, Math.sin(angle + spread) * 520);
          beams.closePath();
          beams.fillPath();
        }
        this.tweens.add({
          targets: beams,
          angle: 360,
          duration: 28000,
          repeat: -1,
          ease: 'Linear',
        });
        break;
      }
      case 2: {
        // Bioluminescent glowing forest fireflies
        for (let i = 0; i < 24; i++) {
          const fx = Phaser.Math.Between(50, GAME_WIDTH - 50);
          const fy = Phaser.Math.Between(90, GAME_HEIGHT - 40);
          const orb = this.add.circle(
            fx,
            fy,
            Phaser.Math.Between(3, 7),
            i % 2 === 0 ? 0xfde047 : 0xc084fc,
            0.65
          );
          orb.setDepth(1);
          this.tweens.add({
            targets: orb,
            y: fy - Phaser.Math.Between(18, 42),
            x: fx + Phaser.Math.Between(-24, 24),
            alpha: 0.15,
            duration: Phaser.Math.Between(1600, 3200),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });
        }
        break;
      }
      case 3: {
        // Golden Sun Halo & rising desert shimmer motes
        const halo = this.add.graphics({ x: 385, y: 310 });
        halo.setDepth(1);
        halo.fillStyle(0xfef08a, 0.14);
        halo.fillCircle(0, 0, 220);
        halo.lineStyle(3, 0xfbbf24, 0.28);
        halo.strokeCircle(0, 0, 260);
        halo.strokeCircle(0, 0, 320);
        this.tweens.add({
          targets: halo,
          scale: 1.08,
          alpha: 0.75,
          duration: 2200,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        break;
      }
      case 4: {
        // Flowing Aurora Borealis ribbons + drifting snow crystals
        const aurora = this.add.graphics();
        aurora.setDepth(1);
        aurora.fillStyle(0x67e8f9, 0.16);
        aurora.fillEllipse(340, 170, 740, 120);
        aurora.fillStyle(0x4ade80, 0.12);
        aurora.fillEllipse(840, 210, 780, 110);
        this.tweens.add({
          targets: aurora,
          x: 45,
          alpha: 0.65,
          duration: 3600,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });

        this.ambientEmitter = this.add.particles(0, -10, TEXTURE_KEYS.PARTICLE_SNOW, {
          x: { min: 0, max: GAME_WIDTH },
          speedY: { min: 50, max: 110 },
          speedX: { min: -20, max: 15 },
          scale: { min: 0.7, max: 1.3 },
          alpha: { start: 0.85, end: 0.15 },
          lifespan: 6500,
          frequency: 90,
        });
        this.ambientEmitter.setDepth(1);
        break;
      }
      case 5: {
        // Royal spotlights + live multi-color fireworks bursts!
        const spotlights = this.add.graphics();
        spotlights.setDepth(1);
        spotlights.fillStyle(0xfacc15, 0.09);
        spotlights.fillTriangle(180, GAME_HEIGHT, 320, 0, 480, 0);
        spotlights.fillTriangle(1100, GAME_HEIGHT, 800, 0, 960, 0);

        this.fireworkTimer = this.time.addEvent({
          delay: 820,
          loop: true,
          callback: () => {
            if (!this.sys.isActive() || !this.burstEmitter) return;
            const bx = Phaser.Math.Between(120, GAME_WIDTH - 120);
            const by = Phaser.Math.Between(100, 320);
            this.burstEmitter.explode(24, bx, by);
          },
        });
        break;
      }
    }
  }

  private buildKenzyCelebrationCard(
    cfg: KenzyCelebrationConfig,
    cx: number,
    cy: number
  ): void {
    const cardW = 564;
    const cardH = 512;
    const card = this.add.container(cx, cy);
    card.setDepth(6);

    // Card background & themed glowing border
    const panel = this.add.graphics();
    panel.fillStyle(cfg.cardBg, 0.95);
    panel.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 22);
    panel.lineStyle(3.5, cfg.accentNum, 0.95);
    panel.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 22);
    panel.lineStyle(1.5, 0xfacc15, 0.32);
    panel.strokeRoundedRect(-cardW / 2 + 8, -cardH / 2 + 8, cardW - 16, cardH - 16, 16);

    // Top Ribbon Header
    const ribbon = this.add.graphics();
    ribbon.fillStyle(cfg.accentNum, 0.18);
    ribbon.fillRoundedRect(-175, -cardH / 2 + 20, 350, 32, 16);
    ribbon.lineStyle(1.5, cfg.accentNum, 0.75);
    ribbon.strokeRoundedRect(-175, -cardH / 2 + 20, 350, 32, 16);

    const headerTxt = this.add
      .text(0, -cardH / 2 + 36, cfg.cardHeader, {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '15px',
        fontStyle: '800',
        color: cfg.accentHex,
        rtl: true,
      })
      .setOrigin(0.5);

    // Cheering Kenzoo centered cleanly at top of the message card
    const kenzoo = this.add.sprite(
      0,
      -134,
      cfg.levelId === 5 ? TEXTURE_KEYS.KENZOO_POWERED : TEXTURE_KEYS.KENZOO_NORMAL,
      10
    );
    kenzoo.setScale(1.3);
    kenzoo.play(
      cfg.levelId === 5 ? ANIM_KEYS.KENZOO_POWERED_VICTORY : ANIM_KEYS.KENZOO_NORMAL_VICTORY
    );

    const starLeft = this.add
      .image(-74, -138, TEXTURE_KEYS.PARTICLE_SPARKLE)
      .setScale(1.9)
      .setTint(0xfacc15);
    const starRight = this.add
      .image(74, -138, TEXTURE_KEYS.PARTICLE_SPARKLE)
      .setScale(1.9)
      .setTint(cfg.accentNum);
    this.tweens.add({
      targets: [starLeft, starRight],
      scale: 2.5,
      alpha: 0.45,
      duration: 780,
      yoyo: true,
      repeat: -1,
    });

    // Main Arabic Congrats Headline
    const mainHeadline = this.add
      .text(0, -68, cfg.toastHeadline, {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '28px',
        fontStyle: '900',
        color: '#FFFFFF',
        stroke: '#0F172A',
        strokeThickness: 5,
        rtl: true,
      })
      .setOrigin(0.5);

    // Framed Letter Box for the 5 heartfelt messages
    const letterBox = this.add.graphics();
    letterBox.fillStyle(0x0f172a, 0.78);
    letterBox.fillRoundedRect(-cardW / 2 + 24, -34, cardW - 48, 192, 16);
    letterBox.lineStyle(1.5, cfg.accentNum, 0.45);
    letterBox.strokeRoundedRect(-cardW / 2 + 24, -34, cardW - 48, 192, 16);

    const bodyText = this.add
      .text(0, 62, cfg.messageBody, {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: cfg.levelId === 5 ? '16px' : '19px',
        fontStyle: '700',
        color: '#F8FAFC',
        align: 'center',
        lineSpacing: cfg.levelId === 5 ? 6 : 9,
        wordWrap: { width: cardW - 84, useAdvancedWrap: true },
        rtl: true,
      })
      .setOrigin(0.5);

    // Eye-catching glowing Next-Level Message Banner
    const teaserContainer = this.add.container(0, 193);
    const teaserW = cardW - 48;
    const teaserH = 48;

    const teaserGlow = this.add.graphics();
    teaserGlow.fillStyle(0xfacc15, 0.28);
    teaserGlow.fillRoundedRect(-teaserW / 2 - 5, -teaserH / 2 - 5, teaserW + 10, teaserH + 10, 18);

    const teaserBg = this.add.graphics();
    teaserBg.fillStyle(0xfacc15, 1);
    teaserBg.fillRoundedRect(-teaserW / 2, -teaserH / 2, teaserW, teaserH, 14);
    teaserBg.fillStyle(0xfef08a, 0.55);
    teaserBg.fillRoundedRect(-teaserW / 2 + 4, -teaserH / 2 + 3, teaserW - 8, 12, 8);
    teaserBg.lineStyle(2.5, 0x0f172a, 1);
    teaserBg.strokeRoundedRect(-teaserW / 2, -teaserH / 2, teaserW, teaserH, 14);

    // Drawn envelope icon inside the banner
    const envIcon = this.add.graphics();
    const envX = -teaserW / 2 + 28;
    envIcon.fillStyle(0x0f172a, 1);
    envIcon.fillRoundedRect(envX - 12, -8, 24, 16, 4);
    envIcon.fillStyle(0xfef08a, 1);
    envIcon.fillRoundedRect(envX - 10, -6, 20, 12, 2);
    envIcon.lineStyle(2, 0x0f172a, 1);
    envIcon.beginPath();
    envIcon.moveTo(envX - 10, -6);
    envIcon.lineTo(envX, 2);
    envIcon.lineTo(envX + 10, -6);
    envIcon.strokePath();

    const teaserStarR = this.add
      .image(teaserW / 2 - 24, 0, TEXTURE_KEYS.PARTICLE_SPARKLE)
      .setScale(1.7)
      .setTint(0x0f172a);

    const teaserTxt = this.add
      .text(4, 0, cfg.nextHint, {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '18px',
        fontStyle: '900',
        color: '#0F172A',
        rtl: true,
      })
      .setOrigin(0.5);

    teaserContainer.add([teaserGlow, teaserBg, envIcon, teaserStarR, teaserTxt]);

    this.tweens.add({
      targets: teaserContainer,
      scaleX: 1.03,
      scaleY: 1.04,
      duration: 720,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: teaserGlow,
      alpha: 0.35,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    if (cfg.levelId < 5) {
      teaserContainer.setSize(teaserW, teaserH);
      teaserContainer.setInteractive({ useHandCursor: true });
      teaserContainer.on('pointerdown', () => {
        AudioManager.unlock();
        AudioManager.playMenuClick();
        this.goToLevel(cfg.levelId + 1);
      });
    }

    card.add([
      panel,
      ribbon,
      headerTxt,
      kenzoo,
      starLeft,
      starRight,
      mainHeadline,
      letterBox,
      bodyText,
      teaserContainer,
    ]);

    // Entrance pop animation
    card.setScale(0.86);
    card.setAlpha(0);
    this.tweens.add({
      targets: card,
      scale: 1,
      alpha: 1,
      duration: 460,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.burstEmitter?.explode(22, cx, cy - 134);
      },
    });
  }

  private buildScoreAndActionsPanel(
    cx: number,
    cy: number,
    levelShortName: string,
    coins: number,
    total: number,
    hasNextLevel: boolean,
    isFinalBossVictory: boolean,
    cfg: KenzyCelebrationConfig
  ): void {
    createPanelBox(this, cx, cy, 468, 512, 0x0f172a, 0.92).setDepth(5);

    const titleText = isFinalBossVictory ? 'Adventure Complete!' : 'Level Completed!';
    this.add
      .text(cx, cy - 196, titleText, {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '36px',
        fontStyle: '800',
        color: isFinalBossVictory ? '#FACC15' : '#4ADE80',
        stroke: '#0F172A',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(6);

    const subText = isFinalBossVictory
      ? 'King Thornback Defeated! All 5 Worlds Cleared'
      : `Level ${this.levelId}: ${levelShortName} Cleared`;
    this.add
      .text(cx, cy - 152, subText, {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '16px',
        fontStyle: '700',
        color: '#E2E8F0',
      })
      .setOrigin(0.5)
      .setDepth(6);

    // Drawn Star Rating based on coin collection ratio
    const ratio = total > 0 ? coins / total : 1;
    const starsEarned = ratio >= 0.8 ? 3 : ratio >= 0.45 ? 2 : 1;
    const starsG = this.add.graphics({ x: cx, y: cy - 104 });
    starsG.setDepth(6);
    for (let i = 0; i < 3; i++) {
      const sx = (i - 1) * 52;
      const lit = i < starsEarned;
      this.drawStarShape(starsG, sx, 0, 17, 8, lit ? 0xfacc15 : 0x334155, lit ? 0x92400e : 0x1e293b);
    }

    const totalAdventureCoins = ProgressionManager.getTotalBestCoins();
    const coinLabel = isFinalBossVictory
      ? `Level Coins: ${coins}/${total}  ·  Total: ${totalAdventureCoins}`
      : `Coins Collected: ${coins} / ${total}`;

    this.add
      .text(cx, cy - 58, coinLabel, {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '17px',
        fontStyle: '700',
        color: cfg.goldHex,
      })
      .setOrigin(0.5)
      .setDepth(6);

    if (hasNextLevel) {
      const nextMsgCallout = this.add
        .text(cx, cy - 22, 'رسالة جديدة مستنياكي في المستوى الجاي', {
          fontFamily: 'Cairo, Outfit, sans-serif',
          fontSize: '15px',
          fontStyle: '800',
          color: '#FDE047',
          rtl: true,
        })
        .setOrigin(0.5)
        .setDepth(6);

      this.tweens.add({
        targets: nextMsgCallout,
        alpha: 0.55,
        duration: 700,
        yoyo: true,
        repeat: -1,
      });

      createArcadeButton(this, {
        x: cx,
        y: cy + 22,
        width: 300,
        height: 54,
        label: `Next Level (${this.levelId + 1})`,
        variant: 'primary',
        onClick: () => this.goToLevel(this.levelId + 1),
      }).setDepth(6);

      createArcadeButton(this, {
        x: cx,
        y: cy + 88,
        width: 300,
        height: 46,
        label: 'Replay Level',
        variant: 'danger',
        onClick: () => this.goToLevel(this.levelId),
      }).setDepth(6);

      createArcadeButton(this, {
        x: cx,
        y: cy + 146,
        width: 300,
        height: 48,
        label: 'Level Select',
        variant: 'secondary',
        onClick: () => this.scene.start(SCENE_KEYS.LEVEL_SELECT),
      }).setDepth(6);

      createArcadeButton(this, {
        x: cx,
        y: cy + 206,
        width: 300,
        height: 44,
        label: 'Main Menu',
        variant: 'secondary',
        onClick: () => this.scene.start(SCENE_KEYS.MENU),
      }).setDepth(6);
    } else {
      createArcadeButton(this, {
        x: cx,
        y: cy + 18,
        width: 300,
        height: 54,
        label: 'Play Again (Level 1)',
        variant: 'primary',
        onClick: () => this.goToLevel(1),
      }).setDepth(6);

      createArcadeButton(this, {
        x: cx,
        y: cy + 92,
        width: 300,
        height: 50,
        label: 'Level Select',
        variant: 'secondary',
        onClick: () => this.scene.start(SCENE_KEYS.LEVEL_SELECT),
      }).setDepth(6);

      createArcadeButton(this, {
        x: cx,
        y: cy + 160,
        width: 300,
        height: 50,
        label: 'Main Menu',
        variant: 'secondary',
        onClick: () => this.scene.start(SCENE_KEYS.MENU),
      }).setDepth(6);
    }
  }

  private drawStarShape(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    fillColor: number,
    strokeColor: number
  ): void {
    const points: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      points.push(new Phaser.Math.Vector2(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r));
    }
    g.fillStyle(fillColor, 1);
    g.fillPoints(points, true);
    g.lineStyle(2, strokeColor, 1);
    g.strokePoints(points, true);
  }

  private goToLevel(levelId: number): void {
    this.scene.start(SCENE_KEYS.LEVEL, { levelId });
  }
}
