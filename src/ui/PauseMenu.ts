import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../game/Constants';
import { createArcadeButton, createPanelBox } from './GameScreens';

export interface PauseMenuCallbacks {
  onResume: () => void;
  onRestart: () => void;
  onLevelSelect: () => void;
  onMainMenu: () => void;
}

export class PauseMenu {
  private container: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, callbacks: PauseMenuCallbacks) {
    this.container = scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(200);
    this.container.setVisible(false);

    const backdrop = scene.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x020617,
      0.66
    );
    backdrop.setInteractive(); // Block clicks from passing through

    const panel = createPanelBox(scene, GAME_WIDTH / 2, GAME_HEIGHT / 2, 420, 440);

    const title = scene.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 158, 'Game Paused', {
      fontFamily: 'Outfit, sans-serif',
      fontSize: '38px',
      fontStyle: '800',
      color: '#F8FAFC',
    });
    title.setOrigin(0.5);

    const subtitle = scene.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 - 114,
      'Press ESC or P to resume · R to restart',
      {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '14px',
        color: '#94A3B8',
      }
    );
    subtitle.setOrigin(0.5);

    const resumeBtn = createArcadeButton(scene, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 - 48,
      width: 260,
      height: 50,
      label: 'Resume',
      variant: 'primary',
      onClick: callbacks.onResume,
    });

    const restartBtn = createArcadeButton(scene, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 20,
      width: 260,
      height: 50,
      label: 'Restart Level',
      variant: 'danger',
      onClick: callbacks.onRestart,
    });

    const levelSelectBtn = createArcadeButton(scene, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 88,
      width: 260,
      height: 50,
      label: 'Level Select',
      variant: 'secondary',
      onClick: callbacks.onLevelSelect,
    });

    const menuBtn = createArcadeButton(scene, {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2 + 156,
      width: 260,
      height: 50,
      label: 'Main Menu',
      variant: 'secondary',
      onClick: callbacks.onMainMenu,
    });

    this.container.add([
      backdrop,
      panel,
      title,
      subtitle,
      resumeBtn,
      restartBtn,
      levelSelectBtn,
      menuBtn,
    ]);
  }

  public show(): void {
    this.container.setVisible(true);
  }

  public hide(): void {
    this.container.setVisible(false);
  }

  public isVisible(): boolean {
    return this.container.visible;
  }

  public destroy(): void {
    if (this.container?.scene) {
      this.container.destroy(true);
    }
  }
}
