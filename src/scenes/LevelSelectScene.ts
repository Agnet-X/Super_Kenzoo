import Phaser from 'phaser';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  LEVEL_THEMES,
  SCENE_KEYS,
} from '../game/Constants';
import { ALL_LEVELS, getTotalCoinsInLevel } from '../game/LevelDefinitions';
import { AudioManager } from '../systems/AudioManager';
import { ProgressionManager } from '../systems/ProgressionManager';
import { createArcadeButton, createPanelBox } from '../ui/GameScreens';

export class LevelSelectScene extends Phaser.Scene {
  private resetConfirmPending = false;

  constructor() {
    super({ key: SCENE_KEYS.LEVEL_SELECT });
  }

  public create(): void {
    this.resetConfirmPending = false;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0f172a, 0x0f172a, 0x1e293b, 0x1e293b, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    const title = this.add.text(GAME_WIDTH / 2, 58, 'Select Level', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '46px',
      fontStyle: '800',
      color: '#FACC15',
      stroke: '#020617',
      strokeThickness: 6,
    });
    title.setOrigin(0.5);

    const totalBest = ProgressionManager.getTotalBestCoins();
    const totalPossibleAll = ALL_LEVELS.reduce((sum, l) => sum + getTotalCoinsInLevel(l), 0);

    const summary = this.add.text(
      GAME_WIDTH / 2,
      104,
      `Best Coins Across Adventure: ${totalBest} / ${totalPossibleAll}`,
      {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '16px',
        fontStyle: '700',
        color: '#CBD5E1',
      }
    );
    summary.setOrigin(0.5);

    // 5 Level Cards: Top row 3 cards, bottom row 2 cards centered
    const cardW = 340;
    const cardH = 195;
    const positions = [
      { x: GAME_WIDTH / 2 - 375, y: 245 },
      { x: GAME_WIDTH / 2, y: 245 },
      { x: GAME_WIDTH / 2 + 375, y: 245 },
      { x: GAME_WIDTH / 2 - 190, y: 472 },
      { x: GAME_WIDTH / 2 + 190, y: 472 },
    ];

    ALL_LEVELS.forEach((level, idx) => {
      const pos = positions[idx];
      const unlocked = ProgressionManager.isLevelUnlocked(level.id);
      const completed = ProgressionManager.isLevelCompleted(level.id);
      const bestCoins = ProgressionManager.getBestCoins(level.id);
      const maxCoins = getTotalCoinsInLevel(level);
      const theme = LEVEL_THEMES[level.theme];

      const card = this.add.container(pos.x, pos.y);

      const cardBg = this.add.graphics();
      const drawCard = (hover: boolean) => {
        cardBg.clear();
        cardBg.fillStyle(unlocked ? (hover ? 0x26354d : 0x1e293b) : 0x0f172a, 0.96);
        cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
        cardBg.lineStyle(
          2.5,
          completed ? 0x4ade80 : unlocked ? (hover ? theme.accentNum : 0x64748b) : 0x334155,
          1
        );
        cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      };
      drawCard(false);

      // Representative sky/terrain preview banner inside card
      const preview = this.add.graphics();
      preview.fillGradientStyle(theme.skyTop, theme.skyTop, theme.skyBottom, theme.skyBottom, unlocked ? 1 : 0.35);
      preview.fillRoundedRect(-cardW / 2 + 12, -cardH / 2 + 12, cardW - 24, 62, 10);
      preview.fillStyle(theme.accentNum, unlocked ? 0.95 : 0.35);
      preview.fillRect(-cardW / 2 + 12, -cardH / 2 + 58, cardW - 24, 16);

      const levelNum = this.add
        .text(-cardW / 2 + 24, -cardH / 2 + 34, `Level ${level.id}`, {
          fontFamily: 'Outfit, sans-serif',
          fontSize: '18px',
          fontStyle: '800',
          color: '#FFFFFF',
          stroke: '#0F172A',
          strokeThickness: 4,
        })
        .setOrigin(0, 0.5);

      const statusLabel = completed ? 'Completed' : unlocked ? 'Unlocked' : 'Locked';
      const statusColor = completed ? '#4ADE80' : unlocked ? '#FACC15' : '#94A3B8';
      const statusText = this.add
        .text(cardW / 2 - 24, -cardH / 2 + 34, statusLabel, {
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '13px',
          fontStyle: '700',
          color: statusColor,
          stroke: '#0F172A',
          strokeThickness: 3,
        })
        .setOrigin(1, 0.5);

      const nameText = this.add
        .text(-cardW / 2 + 18, -cardH / 2 + 98, level.shortName, {
          fontFamily: 'Outfit, sans-serif',
          fontSize: '23px',
          fontStyle: '700',
          color: unlocked ? '#F8FAFC' : '#64748B',
        })
        .setOrigin(0, 0.5);

      const metaText = this.add
        .text(
          -cardW / 2 + 18,
          -cardH / 2 + 128,
          `${level.difficulty}  ·  Best Coins: ${bestCoins} / ${maxCoins}`,
          {
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: '13px',
            fontStyle: '600',
            color: unlocked ? '#CBD5E1' : '#475569',
          }
        )
        .setOrigin(0, 0.5);

      const actionLabel = this.add
        .text(0, cardH / 2 - 26, unlocked ? 'Click to Play' : 'Complete Previous Level to Unlock', {
          fontFamily: 'Outfit, sans-serif',
          fontSize: '15px',
          fontStyle: '700',
          color: unlocked ? theme.accentHex : '#64748B',
        })
        .setOrigin(0.5);

      card.add([cardBg, preview, levelNum, statusText, nameText, metaText, actionLabel]);

      if (unlocked) {
        const hitZone = this.add.zone(0, 0, cardW, cardH);
        hitZone.setInteractive({ useHandCursor: true });
        hitZone.on('pointerover', () => {
          drawCard(true);
          card.setScale(1.02);
        });
        hitZone.on('pointerout', () => {
          drawCard(false);
          card.setScale(1);
        });
        hitZone.on('pointerup', () => {
          AudioManager.unlock();
          AudioManager.playMenuClick();
          this.scene.start(SCENE_KEYS.LEVEL, { levelId: level.id });
        });
        card.add(hitZone);
      }
    });

    // Bottom Navigation & Reset Progression
    createArcadeButton(this, {
      x: GAME_WIDTH / 2 - 170,
      y: 642,
      width: 240,
      height: 50,
      label: 'Back to Menu',
      variant: 'secondary',
      onClick: () => this.scene.start(SCENE_KEYS.MENU),
    });

    // Two-step Reset Progression button to prevent accidental data loss
    const resetBtnContainer = this.add.container(GAME_WIDTH / 2 + 170, 642);
    const resetBg = this.add.graphics();
    const drawResetBg = (confirming: boolean, hover: boolean) => {
      resetBg.clear();
      const fill = confirming ? (hover ? 0xef4444 : 0xdc2626) : hover ? 0x475569 : 0x334155;
      resetBg.fillStyle(fill, 1);
      resetBg.fillRoundedRect(-130, -25, 260, 50, 12);
      resetBg.lineStyle(2, 0x0f172a, 1);
      resetBg.strokeRoundedRect(-130, -25, 260, 50, 12);
    };
    drawResetBg(false, false);

    const resetLabel = this.add
      .text(0, 0, 'Reset Progress', {
        fontFamily: 'Outfit, sans-serif',
        fontSize: '18px',
        fontStyle: '700',
        color: '#F8FAFC',
      })
      .setOrigin(0.5);

    const resetZone = this.add.zone(0, 0, 260, 50).setInteractive({ useHandCursor: true });
    resetZone.on('pointerover', () => drawResetBg(this.resetConfirmPending, true));
    resetZone.on('pointerout', () => drawResetBg(this.resetConfirmPending, false));
    resetZone.on('pointerup', () => {
      AudioManager.unlock();
      AudioManager.playMenuClick();
      if (!this.resetConfirmPending) {
        this.resetConfirmPending = true;
        resetLabel.setText('Confirm Reset?');
        drawResetBg(true, true);
      } else {
        ProgressionManager.resetProgression();
        this.scene.restart();
      }
    });
    resetBtnContainer.add([resetBg, resetLabel, resetZone]);

    // Silence unused createPanelBox lint if needed by using subtle backdrop panel
    void createPanelBox;
  }
}
