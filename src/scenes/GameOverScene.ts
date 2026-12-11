import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS, TEXTURE_KEYS } from '../game/Constants';
import { getLevelById } from '../game/LevelDefinitions';
import { AudioManager } from '../systems/AudioManager';
import { createArcadeButton, createPanelBox } from '../ui/GameScreens';

export interface GameOverData {
  levelId: number;
  coinsCollected: number;
  totalPossibleCoins: number;
}

export class GameOverScene extends Phaser.Scene {
  private levelId = 1;

  constructor() {
    super({ key: SCENE_KEYS.GAME_OVER });
  }

  public create(data: GameOverData): void {
    this.levelId = data?.levelId ?? 1;
    const level = getLevelById(this.levelId);
    const coins = data?.coinsCollected ?? 0;
    const total = data?.totalPossibleCoins ?? 45;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0f172a, 0x0f172a, 0x1e293b, 0x1e293b, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    createPanelBox(this, GAME_WIDTH / 2, GAME_HEIGHT / 2, 480, 440, 0x1e293b, 0.96);

    const icon = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 150, TEXTURE_KEYS.KENZOO_NORMAL, 9);
    icon.setScale(1.4);

    const title = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 84, 'Game Over', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '46px',
      fontStyle: '800',
      color: '#F87171',
      stroke: '#0F172A',
      strokeThickness: 6,
    });
    title.setOrigin(0.5);

    const levelInfo = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 - 36,
      `Level ${level.id}: ${level.shortName}`,
      {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '16px',
        fontStyle: '700',
        color: '#CBD5E1',
      }
    );
    levelInfo.setOrigin(0.5);

    const coinSummary = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 - 6,
      `Coins Collected: ${coins} / ${total}`,
      {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '18px',
        fontStyle: '700',
        color: '#FACC15',
      }
    );
    coinSummary.setOrigin(0.5);

    createArcadeButton(this, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 56,
      width: 260,
      height: 52,
      label: 'Restart Level',
      variant: 'primary',
      onClick: () => this.restartLevel(),
    });

    createArcadeButton(this, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 122,
      width: 260,
      height: 50,
      label: 'Level Select',
      variant: 'secondary',
      onClick: () => this.scene.start(SCENE_KEYS.LEVEL_SELECT),
    });

    createArcadeButton(this, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 186,
      width: 260,
      height: 50,
      label: 'Main Menu',
      variant: 'secondary',
      onClick: () => this.scene.start(SCENE_KEYS.MENU),
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.code === 'KeyR' || event.code === 'Enter') {
        AudioManager.unlock();
        AudioManager.playMenuClick();
        this.restartLevel();
      }
    };
    this.input.keyboard?.on('keydown', onKey);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input?.keyboard?.off('keydown', onKey);
    });
  }

  private restartLevel(): void {
    this.scene.start(SCENE_KEYS.LEVEL, { levelId: this.levelId });
  }
}
