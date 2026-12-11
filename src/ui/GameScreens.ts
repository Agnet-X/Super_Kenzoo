import Phaser from 'phaser';
import { AudioManager } from '../systems/AudioManager';

export interface ButtonConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onClick: () => void;
}

const BUTTON_PALETTES = {
  primary: {
    fill: 0x22c55e,
    hover: 0x4ade80,
    pressed: 0x16a34a,
    shadow: 0x15803d,
    text: '#FFFFFF',
  },
  secondary: {
    fill: 0x334155,
    hover: 0x475569,
    pressed: 0x1e293b,
    shadow: 0x0f172a,
    text: '#F8FAFC',
  },
  danger: {
    fill: 0xf97316,
    hover: 0xfb923c,
    pressed: 0xea580c,
    shadow: 0xc2410c,
    text: '#FFFFFF',
  },
};

export function createArcadeButton(
  scene: Phaser.Scene,
  config: ButtonConfig
): Phaser.GameObjects.Container {
  const { x, y, width, height, label, variant = 'primary', onClick } = config;
  const palette = BUTTON_PALETTES[variant];

  const container = scene.add.container(x, y);
  container.setSize(width, height);

  const shadow = scene.add.graphics();
  shadow.fillStyle(palette.shadow, 1);
  shadow.fillRoundedRect(-width / 2, -height / 2 + 5, width, height, 12);

  const bg = scene.add.graphics();
  const drawBg = (color: number, yOffset = 0) => {
    bg.clear();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-width / 2, -height / 2 + yOffset, width, height, 12);
    bg.lineStyle(2.5, 0x0f172a, 1);
    bg.strokeRoundedRect(-width / 2, -height / 2 + yOffset, width, height, 12);
  };
  drawBg(palette.fill, 0);

  const text = scene.add.text(0, -1, label, {
    fontFamily: 'Outfit, sans-serif',
    fontSize: '22px',
    fontStyle: '700',
    color: palette.text,
    stroke: '#0F172A',
    strokeThickness: 3,
  });
  text.setOrigin(0.5);

  container.add([shadow, bg, text]);

  const hitZone = scene.add.zone(0, 0, width, height);
  hitZone.setInteractive({ useHandCursor: true });
  container.add(hitZone);

  let isDown = false;

  hitZone.on('pointerover', () => {
    if (!isDown) {
      drawBg(palette.hover, -1);
      text.y = -2;
    }
  });

  hitZone.on('pointerout', () => {
    isDown = false;
    drawBg(palette.fill, 0);
    text.y = -1;
  });

  hitZone.on('pointerdown', () => {
    AudioManager.unlock();
    isDown = true;
    drawBg(palette.pressed, 3);
    text.y = 2;
  });

  hitZone.on('pointerup', () => {
    if (!isDown) return;
    isDown = false;
    drawBg(palette.hover, 0);
    text.y = -1;
    AudioManager.playMenuClick();
    onClick();
  });

  return container;
}

export function createPanelBox(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  fillColor = 0x0f172a,
  alpha = 0.92
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(fillColor, alpha);
  g.fillRoundedRect(x - width / 2, y - height / 2, width, height, 18);
  g.lineStyle(3, 0xf8fafc, 0.22);
  g.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 18);
  return g;
}
