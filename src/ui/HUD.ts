import Phaser from 'phaser';
import { GAME_WIDTH, PLAYER_PHYSICS, PowerState, TEXTURE_KEYS } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';

export class HUD {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private levelNameText: Phaser.GameObjects.Text;
  private coinText: Phaser.GameObjects.Text;
  private coinIcon: Phaser.GameObjects.Image;
  private healthText: Phaser.GameObjects.Text;
  private heartIcons: Phaser.GameObjects.Graphics[] = [];
  private powerText: Phaser.GameObjects.Text;

  // V3 Ability Indicators
  private superJumpBarFill: Phaser.GameObjects.Graphics;
  private superJumpStatusText: Phaser.GameObjects.Text;
  private superJumpFrame: Phaser.GameObjects.Graphics;
  private lastSuperJumpReady = true;

  private rockSlotBg: Phaser.GameObjects.Graphics;
  private rockSlotIcon: Phaser.GameObjects.Image;
  private rockSlotText: Phaser.GameObjects.Text;

  private checkpointBadge: Phaser.GameObjects.Text;
  private muteLabel: Phaser.GameObjects.Text;
  private progressFill: Phaser.GameObjects.Graphics;
  private readonly progressBarWidth = 86;

  // Boss HP Bar (Level 5)
  private bossContainer: Phaser.GameObjects.Container;
  private bossBarFill: Phaser.GameObjects.Graphics;
  private bossHpText: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    levelShortName: string,
    levelNumber: number,
    totalLevelCoins: number,
    onPauseClick: () => void
  ) {
    this.scene = scene;
    this.container = scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(100);

    // Top HUD bar backdrop
    const bar = scene.add.graphics();
    bar.fillStyle(0x0f172a, 0.86);
    bar.fillRoundedRect(16, 12, GAME_WIDTH - 32, 58, 14);
    bar.lineStyle(2, 0xf8fafc, 0.16);
    bar.strokeRoundedRect(16, 12, GAME_WIDTH - 32, 58, 14);
    this.container.add(bar);

    // Level badge (x: 32..196)
    this.levelNameText = scene.add.text(32, 41, `L${levelNumber} · ${levelShortName}`, {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '16px',
      fontStyle: '700',
      color: '#F8FAFC',
    });
    this.levelNameText.setOrigin(0, 0.5);
    this.container.add(this.levelNameText);

    // Coin counter (x: 212..300)
    this.coinIcon = scene.add.image(222, 41, TEXTURE_KEYS.COIN, 0);
    this.coinIcon.setScale(0.82);
    this.coinText = scene.add.text(242, 41, `0/${totalLevelCoins}`, {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '16px',
      fontStyle: '700',
      color: '#FACC15',
    });
    this.coinText.setOrigin(0, 0.5);
    this.container.add([this.coinIcon, this.coinText]);

    // Health Hearts & Numeric label (x: 328..490)
    for (let i = 0; i < 2; i++) {
      const heart = scene.add.graphics();
      heart.setPosition(336 + i * 24, 41);
      this.heartIcons.push(heart);
      this.container.add(heart);
    }

    this.healthText = scene.add.text(384, 41, '1/1', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '14px',
      fontStyle: '700',
      color: '#F8FAFC',
    });
    this.healthText.setOrigin(0, 0.5);

    this.powerText = scene.add.text(426, 41, 'Normal', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '14px',
      fontStyle: '700',
      color: '#CBD5E1',
    });
    this.powerText.setOrigin(0, 0.5);
    this.container.add([this.healthText, this.powerText]);

    // Super Jump Ability Indicator (x: 506..636)
    this.superJumpFrame = scene.add.graphics();
    const sjTitle = scene.add.text(516, 30, 'S.JUMP [Q]', {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '10px',
      fontStyle: '800',
      color: '#94A3B8',
    });
    sjTitle.setOrigin(0, 0.5);

    const sjBarBg = scene.add.graphics();
    sjBarBg.fillStyle(0x334155, 1);
    sjBarBg.fillRoundedRect(516, 44, 68, 8, 4);

    this.superJumpBarFill = scene.add.graphics();
    this.superJumpStatusText = scene.add.text(592, 46, 'READY', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '12px',
      fontStyle: '800',
      color: '#38BDF8',
    });
    this.superJumpStatusText.setOrigin(0, 0.5);
    this.container.add([
      this.superJumpFrame,
      sjTitle,
      sjBarBg,
      this.superJumpBarFill,
      this.superJumpStatusText,
    ]);

    // Power Rock Weapon Slot (x: 656..776)
    this.rockSlotBg = scene.add.graphics();
    this.rockSlotIcon = scene.add.image(677, 41, TEXTURE_KEYS.POWER_ROCK);
    this.rockSlotIcon.setScale(0.95);
    this.rockSlotIcon.setVisible(false);

    const rockTitle = scene.add.text(696, 31, 'ROCK [E]', {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '10px',
      fontStyle: '800',
      color: '#94A3B8',
    });
    rockTitle.setOrigin(0, 0.5);

    this.rockSlotText = scene.add.text(696, 47, 'EMPTY', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '12px',
      fontStyle: '800',
      color: '#64748B',
    });
    this.rockSlotText.setOrigin(0, 0.5);
    this.container.add([this.rockSlotBg, this.rockSlotIcon, rockTitle, this.rockSlotText]);

    // Goal Progress Bar (x: 794..892)
    const progLabel = scene.add.text(794, 30, 'GOAL', {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '10px',
      fontStyle: '800',
      color: '#94A3B8',
    });
    progLabel.setOrigin(0, 0.5);

    const progBg = scene.add.graphics();
    progBg.fillStyle(0x334155, 1);
    progBg.fillRoundedRect(794, 44, this.progressBarWidth, 8, 4);

    this.progressFill = scene.add.graphics();
    this.container.add([progLabel, progBg, this.progressFill]);

    // Checkpoint indicator (x: 894..1040)
    this.checkpointBadge = scene.add.text(896, 41, 'CP Saved', {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '13px',
      fontStyle: '700',
      color: '#4ADE80',
    });
    this.checkpointBadge.setOrigin(0, 0.5);
    this.checkpointBadge.setVisible(false);
    this.container.add(this.checkpointBadge);

    // Mute button
    const muteBtnBg = scene.add.graphics();
    const drawMuteBg = (hover: boolean) => {
      muteBtnBg.clear();
      muteBtnBg.fillStyle(hover ? 0x334155 : 0x1e293b, 1);
      muteBtnBg.fillRoundedRect(GAME_WIDTH - 216, 23, 86, 36, 9);
      muteBtnBg.lineStyle(1.5, 0xf8fafc, 0.25);
      muteBtnBg.strokeRoundedRect(GAME_WIDTH - 216, 23, 86, 36, 9);
    };
    drawMuteBg(false);

    this.muteLabel = scene.add.text(
      GAME_WIDTH - 173,
      41,
      AudioManager.isMuted() ? 'Sound Off' : 'Sound On',
      {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '13px',
        fontStyle: '700',
        color: '#F8FAFC',
      }
    );
    this.muteLabel.setOrigin(0.5);

    const muteZone = scene.add.zone(GAME_WIDTH - 173, 41, 86, 36);
    muteZone.setInteractive({ useHandCursor: true });
    muteZone.on('pointerover', () => drawMuteBg(true));
    muteZone.on('pointerout', () => drawMuteBg(false));
    muteZone.on('pointerup', () => {
      const muted = AudioManager.toggleMute();
      this.muteLabel.setText(muted ? 'Sound Off' : 'Sound On');
      if (!muted) AudioManager.playMenuClick();
    });
    this.container.add([muteBtnBg, this.muteLabel, muteZone]);

    // Pause button
    const pauseBtnBg = scene.add.graphics();
    const drawPauseBg = (hover: boolean) => {
      pauseBtnBg.clear();
      pauseBtnBg.fillStyle(hover ? 0x475569 : 0x334155, 1);
      pauseBtnBg.fillRoundedRect(GAME_WIDTH - 120, 23, 86, 36, 9);
      pauseBtnBg.lineStyle(1.5, 0xf8fafc, 0.25);
      pauseBtnBg.strokeRoundedRect(GAME_WIDTH - 120, 23, 86, 36, 9);
    };
    drawPauseBg(false);

    const pauseLabel = scene.add.text(GAME_WIDTH - 77, 41, 'Pause', {
      fontFamily: 'Plus Jakarta Sans, sans-serif',
      fontSize: '14px',
      fontStyle: '700',
      color: '#F8FAFC',
    });
    pauseLabel.setOrigin(0.5);

    const pauseZone = scene.add.zone(GAME_WIDTH - 77, 41, 86, 36);
    pauseZone.setInteractive({ useHandCursor: true });
    pauseZone.on('pointerover', () => drawPauseBg(true));
    pauseZone.on('pointerout', () => drawPauseBg(false));
    pauseZone.on('pointerup', () => {
      AudioManager.playMenuClick();
      onPauseClick();
    });

    this.container.add([pauseBtnBg, pauseLabel, pauseZone]);

    // Boss Health Bar (Level 5)
    this.bossContainer = scene.add.container(GAME_WIDTH / 2, 96);
    this.bossContainer.setVisible(false);

    const bossPanel = scene.add.graphics();
    bossPanel.fillStyle(0x0f172a, 0.88);
    bossPanel.fillRoundedRect(-210, -18, 420, 42, 10);
    bossPanel.lineStyle(2, 0xef4444, 0.7);
    bossPanel.strokeRoundedRect(-210, -18, 420, 42, 10);

    const bossTitle = scene.add.text(-192, 3, 'King Thornback', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '15px',
      fontStyle: '700',
      color: '#FCA5A5',
    });
    bossTitle.setOrigin(0, 0.5);

    const bossBarBg = scene.add.graphics();
    bossBarBg.fillStyle(0x334155, 1);
    bossBarBg.fillRoundedRect(-45, -5, 200, 14, 5);

    this.bossBarFill = scene.add.graphics();

    this.bossHpText = scene.add.text(168, 3, '5/5', {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '13px',
      fontStyle: '700',
      color: '#F8FAFC',
    });
    this.bossHpText.setOrigin(0, 0.5);

    this.bossContainer.add([bossPanel, bossTitle, bossBarBg, this.bossBarFill, this.bossHpText]);
    this.container.add(this.bossContainer);

    this.updateHealth(1, 1, PowerState.NORMAL);
    this.updateSuperJump(0, false);
    this.updatePowerRock(false);
    this.updateProgress(0);
  }

  public updateCoins(collected: number, total: number): void {
    this.coinText.setText(`${collected}/${total}`);
    this.scene.tweens.killTweensOf(this.coinIcon);
    this.coinIcon.setScale(1.22);
    this.scene.tweens.add({
      targets: this.coinIcon,
      scale: 0.82,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  public updateHealth(health: number, maxHealth: number, powerState: PowerState): void {
    this.healthText.setText(`${health}/${maxHealth}`);

    this.heartIcons.forEach((g, idx) => {
      g.clear();
      const visible = idx < maxHealth;
      g.setVisible(visible);
      if (!visible) return;

      const filled = idx < health;
      const color = filled ? 0xef4444 : 0x475569;
      g.fillStyle(color, 1);
      g.fillCircle(-4.5, -3, 5);
      g.fillCircle(4.5, -3, 5);
      g.fillTriangle(-9, -1, 9, -1, 0, 8);
    });

    if (powerState === PowerState.POWERED) {
      this.powerText.setText('Powered');
      this.powerText.setColor('#4ADE80');
    } else {
      this.powerText.setText('Normal');
      this.powerText.setColor('#CBD5E1');
    }
  }

  public updateSuperJump(cooldownRemainingMs: number, justActivated: boolean): void {
    const ready = cooldownRemainingMs <= 0;
    const ratio = Phaser.Math.Clamp(
      1 - cooldownRemainingMs / PLAYER_PHYSICS.SUPER_JUMP_COOLDOWN_MS,
      0,
      1
    );

    this.superJumpFrame.clear();
    this.superJumpFrame.fillStyle(0x1e293b, 0.9);
    this.superJumpFrame.fillRoundedRect(506, 19, 136, 44, 9);
    this.superJumpFrame.lineStyle(1.5, ready ? 0x38bdf8 : 0x475569, ready ? 0.9 : 0.6);
    this.superJumpFrame.strokeRoundedRect(506, 19, 136, 44, 9);

    this.superJumpBarFill.clear();
    this.superJumpBarFill.fillStyle(ready ? 0x38bdf8 : 0xf59e0b, 1);
    if (ratio > 0) {
      this.superJumpBarFill.fillRoundedRect(516, 44, Math.max(6, Math.round(68 * ratio)), 8, 4);
    }

    if (ready) {
      this.superJumpStatusText.setText('READY');
      this.superJumpStatusText.setColor('#38BDF8');
    } else {
      this.superJumpStatusText.setText(`${(cooldownRemainingMs / 1000).toFixed(1)}s`);
      this.superJumpStatusText.setColor('#FBBF24');
    }

    if (justActivated || (ready && !this.lastSuperJumpReady)) {
      this.scene.tweens.killTweensOf(this.superJumpStatusText);
      this.superJumpStatusText.setScale(1.22);
      this.scene.tweens.add({
        targets: this.superJumpStatusText,
        scale: 1,
        duration: 180,
        ease: 'Back.easeOut',
      });
    }
    this.lastSuperJumpReady = ready;
  }

  public updatePowerRock(hasRock: boolean): void {
    this.rockSlotBg.clear();
    this.rockSlotBg.fillStyle(0x1e293b, 0.9);
    this.rockSlotBg.fillRoundedRect(654, 19, 126, 44, 9);
    this.rockSlotBg.lineStyle(1.5, hasRock ? 0xfb923c : 0x475569, hasRock ? 0.95 : 0.55);
    this.rockSlotBg.strokeRoundedRect(654, 19, 126, 44, 9);

    // Inner weapon socket box
    this.rockSlotBg.fillStyle(0x0f172a, 0.9);
    this.rockSlotBg.fillRoundedRect(662, 26, 30, 30, 6);
    this.rockSlotBg.lineStyle(1, hasRock ? 0xfb923c : 0x334155, 0.8);
    this.rockSlotBg.strokeRoundedRect(662, 26, 30, 30, 6);

    this.rockSlotIcon.setVisible(hasRock);
    if (hasRock) {
      this.rockSlotText.setText('READY');
      this.rockSlotText.setColor('#FB923C');
      this.scene.tweens.killTweensOf(this.rockSlotIcon);
      this.rockSlotIcon.setScale(1.25);
      this.scene.tweens.add({
        targets: this.rockSlotIcon,
        scale: 0.95,
        duration: 200,
        ease: 'Back.easeOut',
      });
    } else {
      this.rockSlotText.setText('EMPTY');
      this.rockSlotText.setColor('#64748B');
    }
  }

  public updateProgress(ratio: number): void {
    const clamped = Phaser.Math.Clamp(ratio, 0, 1);
    this.progressFill.clear();
    this.progressFill.fillStyle(0x22c55e, 1);
    const w = Math.max(6, Math.round(this.progressBarWidth * clamped));
    this.progressFill.fillRoundedRect(794, 44, w, 8, 4);
  }

  public updateCheckpoint(activated: boolean, respawnsRemaining: number): void {
    if (!activated) {
      this.checkpointBadge.setVisible(false);
      return;
    }
    this.checkpointBadge.setVisible(true);
    this.checkpointBadge.setText(
      respawnsRemaining > 0
        ? `CP Saved (${respawnsRemaining})`
        : 'Respawns Used'
    );
    this.checkpointBadge.setColor(respawnsRemaining > 0 ? '#4ADE80' : '#FBBF24');
  }

  public updateBossHealth(hp: number, maxHp: number, visible = true): void {
    this.bossContainer.setVisible(visible);
    if (!visible) return;
    const ratio = Phaser.Math.Clamp(hp / Math.max(1, maxHp), 0, 1);
    this.bossBarFill.clear();
    this.bossBarFill.fillStyle(0xef4444, 1);
    if (ratio > 0) {
      this.bossBarFill.fillRoundedRect(-45, -5, Math.max(8, Math.round(200 * ratio)), 14, 5);
    }
    this.bossHpText.setText(`${hp}/${maxHp}`);
  }

  public destroy(): void {
    if (this.container?.scene) {
      this.container.destroy(true);
    }
  }
}
