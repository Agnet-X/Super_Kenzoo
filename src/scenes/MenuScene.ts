import Phaser from 'phaser';
import {
  ANIM_KEYS,
  GAME_HEIGHT,
  GAME_WIDTH,
  SCENE_KEYS,
  TEXTURE_KEYS,
} from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { ProgressionManager } from '../systems/ProgressionManager';
import { createArcadeButton, createPanelBox } from '../ui/GameScreens';
import { openKenzyAllMessagesModal } from '../ui/KenzyCelebrations';

export class MenuScene extends Phaser.Scene {
  private clouds: { sprite: Phaser.GameObjects.Image; speed: number }[] = [];
  private hills!: Phaser.GameObjects.TileSprite;
  private mountains!: Phaser.GameObjects.TileSprite;
  private kenzooMascot!: Phaser.GameObjects.Sprite;
  private messagesModal: { destroy: () => void } | null = null;

  constructor() {
    super({ key: SCENE_KEYS.MENU });
  }

  public create(): void {
    this.clouds = [];
    this.messagesModal = null;

    const sky = this.add.graphics();
    sky.fillGradientStyle(0x38bdf8, 0x38bdf8, 0xbae6fd, 0xbae6fd, 1);
    sky.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.mountains = this.add.tileSprite(
      0,
      GAME_HEIGHT - 380,
      GAME_WIDTH,
      320,
      TEXTURE_KEYS.BG_MOUNTAINS_HILLS
    );
    this.mountains.setOrigin(0, 0);

    this.hills = this.add.tileSprite(
      0,
      GAME_HEIGHT - 270,
      GAME_WIDTH,
      220,
      TEXTURE_KEYS.BG_HILLS_HILLS
    );
    this.hills.setOrigin(0, 0);

    const cloudConfigs = [
      { x: 160, y: 110, tex: TEXTURE_KEYS.CLOUD_LG, speed: 18 },
      { x: 540, y: 80, tex: TEXTURE_KEYS.CLOUD_SM, speed: 24 },
      { x: 920, y: 135, tex: TEXTURE_KEYS.CLOUD_LG, speed: 15 },
      { x: 1180, y: 95, tex: TEXTURE_KEYS.CLOUD_SM, speed: 22 },
    ];
    for (const c of cloudConfigs) {
      const sprite = this.add.image(c.x, c.y, c.tex);
      this.clouds.push({ sprite, speed: c.speed });
    }

    const groundY = GAME_HEIGHT - 96;
    for (let x = 0; x < GAME_WIDTH; x += 48) {
      this.add.image(x + 24, groundY + 24, TEXTURE_KEYS.TERRAIN_HILLS, 1);
      this.add.image(x + 24, groundY + 72, TEXTURE_KEYS.TERRAIN_HILLS, 3);
    }

    this.add.image(135, groundY, TEXTURE_KEYS.TREE_ROUND).setOrigin(0.5, 1);
    this.add.image(250, groundY, TEXTURE_KEYS.FLOWER_PATCH).setOrigin(0.5, 1);
    this.add.image(1135, groundY, TEXTURE_KEYS.TREE_ROUND).setOrigin(0.5, 1);
    this.add.image(1020, groundY, TEXTURE_KEYS.BUSH).setOrigin(0.5, 1);

    this.kenzooMascot = this.add.sprite(330, groundY - 46, TEXTURE_KEYS.KENZOO_NORMAL, 0);
    this.kenzooMascot.setScale(1.7);
    this.kenzooMascot.play(ANIM_KEYS.KENZOO_NORMAL_IDLE);

    this.tweens.add({
      targets: this.kenzooMascot,
      y: groundY - 56,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const coinX = [910, 960, 1010];
    coinX.forEach((cx, i) => {
      const coin = this.add.sprite(cx, groundY - 68, TEXTURE_KEYS.COIN, 0);
      coin.setScale(1.15);
      coin.play(ANIM_KEYS.COIN_SPIN);
      this.tweens.add({
        targets: coin,
        y: groundY - 78,
        duration: 750,
        yoyo: true,
        repeat: -1,
        delay: i * 160,
        ease: 'Sine.easeInOut',
      });
    });

    // Eye-catching Top-Left Kenzy Message Card & Direct "See All 5 Messages" Button
    this.createTopLeftKenzyMessageCard();

    const titleShadow = this.add.text(GAME_WIDTH / 2 + 4, 134, 'SUPER KENZOO', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '74px',
      fontStyle: '800',
      color: '#0F172A',
    });
    titleShadow.setOrigin(0.5);

    const title = this.add.text(GAME_WIDTH / 2, 128, 'SUPER KENZOO', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '74px',
      fontStyle: '800',
      color: '#FACC15',
      stroke: '#0F172A',
      strokeThickness: 10,
    });
    title.setOrigin(0.5);

    const playLevel = ProgressionManager.getRecommendedPlayLevel();
    const subtitle = this.add.text(
      GAME_WIDTH / 2,
      190,
      'Five-World Platformer Adventure',
      {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '20px',
        fontStyle: '700',
        color: '#FFFFFF',
        stroke: '#0F172A',
        strokeThickness: 5,
      }
    );
    subtitle.setOrigin(0.5);

    // Primary Play Button
    createArcadeButton(this, {
      x: GAME_WIDTH / 2 - 145,
      y: 274,
      width: 260,
      height: 58,
      label: playLevel > 1 ? `Play (Level ${playLevel})` : 'Play Game',
      variant: 'primary',
      onClick: () => this.startGame(playLevel),
    });

    // Level Select Button (All 5 Levels Unlocked)
    createArcadeButton(this, {
      x: GAME_WIDTH / 2 + 145,
      y: 274,
      width: 260,
      height: 58,
      label: 'Level Select (All 5)',
      variant: 'secondary',
      onClick: () => this.scene.start(SCENE_KEYS.LEVEL_SELECT),
    });

    createPanelBox(this, GAME_WIDTH / 2, 466, 540, 218, 0x0f172a, 0.86);

    const controlsTitle = this.add.text(GAME_WIDTH / 2, 381, 'Controls', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '21px',
      fontStyle: '700',
      color: '#FACC15',
    });
    controlsTitle.setOrigin(0.5);

    const controlsRows = [
      ['Move Left / Right', 'A / D  or  Arrow Keys'],
      ['Normal Jump (Hold higher)', 'Space  /  W  /  Up Arrow'],
      ['Super Jump', 'Q'],
      ['Throw Power Rock', 'E'],
      ['Pause / Resume', 'ESC  or  P'],
      ['Quick Restart', 'R'],
    ];

    controlsRows.forEach(([action, keys], idx) => {
      const ry = 415 + idx * 27;
      this.add
        .text(GAME_WIDTH / 2 - 230, ry, action, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '15px',
          fontStyle: '600',
          color: '#CBD5E1',
        })
        .setOrigin(0, 0.5);

      this.add
        .text(GAME_WIDTH / 2 + 230, ry, keys, {
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '14px',
          fontStyle: '700',
          color: '#F8FAFC',
        })
        .setOrigin(1, 0.5);
    });

    const onEnterOrSpace = (event: KeyboardEvent) => {
      if (this.messagesModal) return;
      if (event.code === 'Enter' || event.code === 'Space') {
        AudioManager.unlock();
        AudioManager.playMenuClick();
        this.startGame(playLevel);
      }
    };
    this.input.keyboard?.on('keydown', onEnterOrSpace);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input?.keyboard?.off('keydown', onEnterOrSpace);
      this.messagesModal?.destroy();
      this.messagesModal = null;
    });
  }

  private createTopLeftKenzyMessageCard(): void {
    const cardW = 342;
    const cardH = 166;
    const cardX = 20 + cardW / 2;
    const cardY = 18 + cardH / 2;

    const card = this.add.container(cardX, cardY);
    card.setDepth(20);

    // Vivid pulsing outer halo so the message box immediately catches the eye
    const halo = this.add.graphics();
    halo.fillStyle(0xfacc15, 0.34);
    halo.fillRoundedRect(-cardW / 2 - 7, -cardH / 2 - 7, cardW + 14, cardH + 14, 22);
    halo.lineStyle(2.5, 0xf472b6, 0.75);
    halo.strokeRoundedRect(-cardW / 2 - 5, -cardH / 2 - 5, cardW + 10, cardH + 10, 20);

    const bg = this.add.graphics();
    bg.fillStyle(0x1e1038, 0.96);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
    bg.lineStyle(3, 0xfacc15, 1);
    bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
    bg.lineStyle(1.5, 0xf472b6, 0.65);
    bg.strokeRoundedRect(-cardW / 2 + 5, -cardH / 2 + 5, cardW - 10, cardH - 10, 12);

    // Top Envelope Icon + Notification Seal
    const envG = this.add.graphics();
    const envX = cardW / 2 - 36;
    const envY = -cardH / 2 + 30;
    envG.fillStyle(0xfacc15, 1);
    envG.fillRoundedRect(envX - 18, envY - 12, 36, 24, 5);
    envG.lineStyle(2.2, 0x0f172a, 1);
    envG.strokeRoundedRect(envX - 18, envY - 12, 36, 24, 5);
    envG.beginPath();
    envG.moveTo(envX - 16, envY - 10);
    envG.lineTo(envX, envY + 3);
    envG.lineTo(envX + 16, envY - 10);
    envG.strokePath();
    // Pink notification dot on envelope
    envG.fillStyle(0xec4899, 1);
    envG.fillCircle(envX + 16, envY - 12, 8);
    envG.lineStyle(1.5, 0xffffff, 1);
    envG.strokeCircle(envX + 16, envY - 12, 8);

    const countDot = this.add
      .text(envX + 16, envY - 12, '5', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '11px',
        fontStyle: '800',
        color: '#FFFFFF',
      })
      .setOrigin(0.5);

    const cardTitle = this.add
      .text(cardW / 2 - 66, -cardH / 2 + 30, 'رسالة ليكي يا كنزي', {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '19px',
        fontStyle: '900',
        color: '#FDE047',
        rtl: true,
      })
      .setOrigin(1, 0.5);

    const cardBody = this.add
      .text(0, -4, 'في رسالة ليكي بعد كل مستوى\nلو عايزة تشوفيهم كلهم من غير ما تلعبي', {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '15px',
        fontStyle: '800',
        color: '#FFFFFF',
        align: 'center',
        lineSpacing: 5,
        rtl: true,
      })
      .setOrigin(0.5);

    // Bright eye-catching "دوسي هنا" button inside the card
    const ctaW = cardW - 36;
    const ctaH = 40;
    const ctaContainer = this.add.container(0, cardH / 2 - 30);

    const ctaBg = this.add.graphics();
    const drawCta = (hover: boolean) => {
      ctaBg.clear();
      ctaBg.fillStyle(hover ? 0xfef08a : 0xfacc15, 1);
      ctaBg.fillRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 12);
      ctaBg.lineStyle(2.5, 0x0f172a, 1);
      ctaBg.strokeRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 12);
    };
    drawCta(false);

    const ctaLabel = this.add
      .text(0, 0, 'دوسي هنا لمشاهدة كل الرسايل', {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '17px',
        fontStyle: '900',
        color: '#0F172A',
        rtl: true,
      })
      .setOrigin(0.5);

    const sparkleL = this.add
      .image(-ctaW / 2 + 20, 0, TEXTURE_KEYS.PARTICLE_SPARKLE)
      .setScale(1.4)
      .setTint(0xec4899);
    const sparkleR = this.add
      .image(ctaW / 2 - 20, 0, TEXTURE_KEYS.PARTICLE_SPARKLE)
      .setScale(1.4)
      .setTint(0xec4899);

    ctaContainer.add([ctaBg, sparkleL, sparkleR, ctaLabel]);

    const hitZone = this.add.zone(0, 0, cardW, cardH).setInteractive({ useHandCursor: true });
    hitZone.on('pointerover', () => {
      drawCta(true);
      card.setScale(1.03);
    });
    hitZone.on('pointerout', () => {
      drawCta(false);
      card.setScale(1);
    });
    hitZone.on('pointerup', () => {
      AudioManager.unlock();
      if (this.messagesModal) return;
      this.messagesModal = openKenzyAllMessagesModal(this, () => {
        this.messagesModal = null;
      });
    });

    card.add([halo, bg, envG, countDot, cardTitle, cardBody, ctaContainer, hitZone]);

    // Gentle attention-grabbing pulse on the halo & CTA
    this.tweens.add({
      targets: halo,
      alpha: 0.4,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: ctaContainer,
      scaleX: 1.03,
      scaleY: 1.05,
      duration: 680,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.mountains.tilePositionX += 10 * dt;
    this.hills.tilePositionX += 24 * dt;

    for (const c of this.clouds) {
      c.sprite.x -= c.speed * dt;
      if (c.sprite.x < -100) {
        c.sprite.x = GAME_WIDTH + 100;
      }
    }
  }

  private startGame(levelId: number): void {
    this.scene.start(SCENE_KEYS.LEVEL, { levelId });
  }
}
