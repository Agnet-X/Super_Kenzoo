import Phaser from 'phaser';
import { ANIM_KEYS, GAME_COLORS, TEXTURE_KEYS } from '../game/Constants';

const OUTLINE = GAME_COLORS.OUTLINE;

interface TerrainPalette {
  topLight: string;
  topMid: string;
  topDark: string;
  bodyLight: string;
  bodyMid: string;
  bodyDark: string;
  floatTrim: string;
  floatBody: string;
  daisMain: string;
  daisLight: string;
  daisDark: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createSheet(
  scene: Phaser.Scene,
  key: string,
  frameWidth: number,
  frameHeight: number,
  frameCount: number,
  drawFrame: (ctx: CanvasRenderingContext2D, frameIndex: number, ox: number, oy: number) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, frameWidth * frameCount, frameHeight);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;

  for (let i = 0; i < frameCount; i++) {
    const ox = i * frameWidth;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, 0, frameWidth, frameHeight);
    ctx.clip();
    drawFrame(ctx, i, ox, 0);
    ctx.restore();
    tex.add(i, 0, ox, 0, frameWidth, frameHeight);
  }
  tex.refresh();
}

function createSingle(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  tex.refresh();
}

function createTerrainTheme(scene: Phaser.Scene, key: string, p: TerrainPalette): void {
  // 8 standard frames + frame 8 (ice top-cap variant for Level 4!)
  createSheet(scene, key, 48, 48, 9, (ctx, f, ox, oy) => {
    if (f <= 2) {
      ctx.fillStyle = p.bodyMid;
      ctx.fillRect(ox, oy + 12, 48, 36);
      ctx.fillStyle = p.bodyDark;
      ctx.fillRect(ox + 6, oy + 22, 9, 6);
      ctx.fillRect(ox + 28, oy + 32, 10, 6);
      ctx.fillStyle = p.bodyLight;
      ctx.fillRect(ox + 16, oy + 28, 8, 5);

      ctx.fillStyle = p.topMid;
      ctx.fillRect(ox, oy, 48, 16);
      ctx.fillStyle = p.topLight;
      ctx.fillRect(ox, oy + 2, 48, 5);

      ctx.fillStyle = p.topDark;
      ctx.fillRect(ox + 6, oy + 14, 6, 4);
      ctx.fillRect(ox + 24, oy + 14, 8, 5);
      ctx.fillRect(ox + 38, oy + 14, 5, 4);

      ctx.fillStyle = OUTLINE;
      ctx.fillRect(ox, oy, 48, 2);
      if (f === 0) ctx.fillRect(ox, oy, 2, 48);
      if (f === 2) ctx.fillRect(ox + 46, oy, 2, 48);
    } else if (f === 3) {
      ctx.fillStyle = p.bodyMid;
      ctx.fillRect(ox, oy, 48, 48);
      ctx.fillStyle = p.bodyDark;
      ctx.fillRect(ox + 4, oy + 8, 12, 8);
      ctx.fillRect(ox + 28, oy + 24, 14, 10);
      ctx.fillStyle = p.bodyLight;
      ctx.fillRect(ox + 18, oy + 10, 10, 6);
      ctx.fillRect(ox + 8, oy + 32, 10, 7);
    } else if (f >= 4 && f <= 6) {
      ctx.fillStyle = p.floatBody;
      ctx.fillRect(ox, oy + 10, 48, 18);
      ctx.fillStyle = p.floatTrim;
      ctx.fillRect(ox + 4, oy + 13, 40, 4);

      ctx.fillStyle = p.topMid;
      ctx.fillRect(ox, oy, 48, 12);
      ctx.fillStyle = p.topLight;
      ctx.fillRect(ox, oy + 2, 48, 4);

      ctx.fillStyle = OUTLINE;
      ctx.fillRect(ox, oy, 48, 2);
      ctx.fillRect(ox, oy + 26, 48, 2);
      if (f === 4) ctx.fillRect(ox, oy, 2, 28);
      if (f === 6) ctx.fillRect(ox + 46, oy, 2, 28);
    } else if (f === 7) {
      ctx.fillStyle = p.daisMain;
      ctx.fillRect(ox, oy, 48, 48);
      ctx.fillStyle = p.daisLight;
      ctx.fillRect(ox + 2, oy + 2, 44, 6);
      ctx.fillStyle = p.daisDark;
      ctx.fillRect(ox + 2, oy + 40, 44, 6);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.strokeRect(ox + 1, oy + 1, 46, 46);
    } else {
      // Frame 8: Translucent glossy Ice Surface top
      ctx.fillStyle = '#0369A1';
      ctx.fillRect(ox, oy + 14, 48, 34);
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(ox + 8, oy + 22, 14, 10);
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(ox, oy, 48, 16);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(ox, oy + 2, 48, 5);
      // Diagonal ice shine streaks
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ox + 8, oy + 4, 10, 3);
      ctx.fillRect(ox + 28, oy + 6, 8, 3);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(ox, oy, 48, 2);
    }
  });
}

function createMountainsBg(
  scene: Phaser.Scene,
  key: string,
  c1: string,
  c2: string,
  capColor: string
): void {
  createSingle(scene, key, 640, 320, (ctx) => {
    const peaks = [
      { x: 0, h: 190, w: 220, c: c1 },
      { x: 160, h: 250, w: 260, c: c2 },
      { x: 360, h: 210, w: 230, c: c1 },
      { x: 520, h: 230, w: 220, c: c2 },
    ];
    for (const p of peaks) {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(p.x - 40, 320);
      ctx.lineTo(p.x + p.w * 0.5, 320 - p.h);
      ctx.lineTo(p.x + p.w + 40, 320);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = capColor;
      ctx.beginPath();
      ctx.moveTo(p.x + p.w * 0.5, 320 - p.h);
      ctx.lineTo(p.x + p.w * 0.5 - 32, 320 - p.h + 45);
      ctx.lineTo(p.x + p.w * 0.5 + 32, 320 - p.h + 45);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function createHillsBg(scene: Phaser.Scene, key: string, backColor: string, frontColor: string): void {
  createSingle(scene, key, 640, 220, (ctx) => {
    ctx.fillStyle = backColor;
    ctx.beginPath();
    ctx.moveTo(0, 220);
    ctx.quadraticCurveTo(100, 70, 220, 220);
    ctx.quadraticCurveTo(360, 40, 500, 220);
    ctx.quadraticCurveTo(580, 110, 640, 220);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = frontColor;
    ctx.beginPath();
    ctx.moveTo(-40, 220);
    ctx.quadraticCurveTo(80, 120, 200, 220);
    ctx.quadraticCurveTo(320, 100, 460, 220);
    ctx.quadraticCurveTo(560, 130, 680, 220);
    ctx.closePath();
    ctx.fill();
  });
}

function drawBossFrame(
  ctx: CanvasRenderingContext2D,
  frame: number,
  ox: number,
  oy: number
): void {
  // 84x80 chunky armored boss "King Thornback"
  // 0: patrol0, 1: patrol1, 2: telegraph, 3: hurt, 4: dead
  ctx.save();
  ctx.translate(ox + 42, oy + 80);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;

  if (frame === 4) {
    // Defeated collapsed shell
    ctx.fillStyle = '#475569';
    drawRoundedRect(ctx, -34, -26, 68, 24, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-14, -26);
    ctx.lineTo(-8, -36);
    ctx.lineTo(0, -28);
    ctx.lineTo(8, -36);
    ctx.lineTo(14, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  const bob = frame === 1 ? -3 : frame === 2 ? -5 : 0;
  ctx.translate(0, bob);

  const shellColor = frame === 3 ? '#FCA5A5' : frame === 2 ? '#EF4444' : '#7F1D1D';
  const bodyColor = frame === 3 ? '#FFFFFF' : '#991B1B';

  // Heavy boots
  const step = frame === 0 ? -4 : frame === 1 ? 4 : 0;
  ctx.fillStyle = '#F59E0B';
  drawRoundedRect(ctx, -24 + step, -14, 16, 13, 4);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 8 - step, -14, 16, 13, 4);
  ctx.fill();
  ctx.stroke();

  // Armored body
  ctx.fillStyle = bodyColor;
  drawRoundedRect(ctx, -28, -54, 56, 44, 14);
  ctx.fill();
  ctx.stroke();

  // Spiked back crest / armored shell
  ctx.fillStyle = shellColor;
  ctx.beginPath();
  ctx.arc(0, -40, 28, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Crown
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(-15, -62);
  ctx.lineTo(-18, -76);
  ctx.lineTo(-6, -68);
  ctx.lineTo(0, -78);
  ctx.lineTo(6, -68);
  ctx.lineTo(18, -76);
  ctx.lineTo(15, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Fierce Eyes
  ctx.fillStyle = frame === 2 ? '#FEF08A' : '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-11, -34, 6, 5, 0, 0, Math.PI * 2);
  ctx.ellipse(11, -34, 6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-10, -34, 2.5, 0, Math.PI * 2);
  ctx.arc(10, -34, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Angry Brow
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, -43);
  ctx.lineTo(-4, -38);
  ctx.moveTo(20, -43);
  ctx.lineTo(4, -38);
  ctx.stroke();

  // Fanged Jaw
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-9, -15);
  ctx.lineTo(-4, -22);
  ctx.moveTo(4, -22);
  ctx.lineTo(9, -15);
  ctx.lineTo(14, -22);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function generateThemeTextures(scene: Phaser.Scene): void {
  // 1. All 5 Terrain Themes
  createTerrainTheme(scene, TEXTURE_KEYS.TERRAIN_HILLS, {
    topLight: '#70E000',
    topMid: '#38B000',
    topDark: '#007200',
    bodyLight: '#A46B39',
    bodyMid: '#8D5524',
    bodyDark: '#6B3E18',
    floatTrim: '#B45309',
    floatBody: '#92400E',
    daisMain: '#94A3B8',
    daisLight: '#CBD5E1',
    daisDark: '#64748B',
  });

  createTerrainTheme(scene, TEXTURE_KEYS.TERRAIN_FOREST, {
    topLight: '#4ADE80',
    topMid: '#16A34A',
    topDark: '#14532D',
    bodyLight: '#7E22CE',
    bodyMid: '#581C87',
    bodyDark: '#3B0764',
    floatTrim: '#A855F7',
    floatBody: '#6B21A8',
    daisMain: '#A855F7',
    daisLight: '#D8B4FE',
    daisDark: '#6B21A8',
  });

  createTerrainTheme(scene, TEXTURE_KEYS.TERRAIN_DESERT, {
    topLight: '#FDE047',
    topMid: '#F59E0B',
    topDark: '#D97706',
    bodyLight: '#D97706',
    bodyMid: '#B45309',
    bodyDark: '#78350F',
    floatTrim: '#FBBF24',
    floatBody: '#92400E',
    daisMain: '#FDE68A',
    daisLight: '#FEF9C3',
    daisDark: '#D97706',
  });

  createTerrainTheme(scene, TEXTURE_KEYS.TERRAIN_ICE, {
    topLight: '#FFFFFF',
    topMid: '#E0F2FE',
    topDark: '#BAE6FD',
    bodyLight: '#38BDF8',
    bodyMid: '#0284C7',
    bodyDark: '#075985',
    floatTrim: '#7DD3FC',
    floatBody: '#0369A1',
    daisMain: '#E2E8F0',
    daisLight: '#FFFFFF',
    daisDark: '#94A3B8',
  });

  createTerrainTheme(scene, TEXTURE_KEYS.TERRAIN_CASTLE, {
    topLight: '#94A3B8',
    topMid: '#475569',
    topDark: '#334155',
    bodyLight: '#334155',
    bodyMid: '#1E293B',
    bodyDark: '#0F172A',
    floatTrim: '#EF4444',
    floatBody: '#334155',
    daisMain: '#475569',
    daisLight: '#94A3B8',
    daisDark: '#1E293B',
  });

  // 2. Parallax Backgrounds per Theme
  createMountainsBg(scene, TEXTURE_KEYS.BG_MOUNTAINS_HILLS, '#7DD3FC', '#93C5FD', 'rgba(255,255,255,0.65)');
  createHillsBg(scene, TEXTURE_KEYS.BG_HILLS_HILLS, '#4ADE80', '#22C55E');

  createMountainsBg(scene, TEXTURE_KEYS.BG_MOUNTAINS_FOREST, '#6D28D9', '#5B21B6', 'rgba(216,180,254,0.35)');
  createHillsBg(scene, TEXTURE_KEYS.BG_HILLS_FOREST, '#15803D', '#166534');

  createMountainsBg(scene, TEXTURE_KEYS.BG_MOUNTAINS_DESERT, '#FB923C', '#F97316', 'rgba(254,240,138,0.45)');
  createHillsBg(scene, TEXTURE_KEYS.BG_HILLS_DESERT, '#F59E0B', '#D97706');

  createMountainsBg(scene, TEXTURE_KEYS.BG_MOUNTAINS_ICE, '#7DD3FC', '#38BDF8', 'rgba(255,255,255,0.9)');
  createHillsBg(scene, TEXTURE_KEYS.BG_HILLS_ICE, '#BAE6FD', '#93C5FD');

  createMountainsBg(scene, TEXTURE_KEYS.BG_MOUNTAINS_CASTLE, '#312E81', '#1E1B4B', 'rgba(239,68,68,0.28)');
  createHillsBg(scene, TEXTURE_KEYS.BG_HILLS_CASTLE, '#450A0A', '#2D0707');

  // 3. New Interactive Mechanics Textures
  createSingle(scene, TEXTURE_KEYS.MOVING_PLATFORM, 144, 28, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#0EA5E9';
    drawRoundedRect(ctx, 2, 2, 140, 24, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(10, 5, 124, 5);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(16, 15, 4, 0, Math.PI * 2);
    ctx.arc(72, 15, 4, 0, Math.PI * 2);
    ctx.arc(128, 15, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  createSingle(scene, TEXTURE_KEYS.FALLING_PLATFORM, 96, 28, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#D97706';
    drawRoundedRect(ctx, 2, 2, 92, 24, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FCD34D';
    ctx.fillRect(6, 5, 84, 5);

    // Visible crumble cracks
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 4);
    ctx.lineTo(34, 15);
    ctx.lineTo(29, 25);
    ctx.moveTo(64, 4);
    ctx.lineTo(59, 14);
    ctx.lineTo(66, 24);
    ctx.stroke();
  });

  createSheet(scene, TEXTURE_KEYS.BOUNCE_MUSHROOM, 64, 48, 2, (ctx, f, ox, oy) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    const compress = f === 1 ? 8 : 0;

    // Stalk
    ctx.fillStyle = '#FEF3C7';
    drawRoundedRect(ctx, ox + 22, oy + 20 + compress, 20, 26 - compress, 4);
    ctx.fill();
    ctx.stroke();

    // Oversized Bouncy Cap
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.ellipse(ox + 32, oy + 19 + compress, 29, 14 - compress * 0.3, 0, Math.PI, 0);
    ctx.lineTo(ox + 61, oy + 22 + compress);
    ctx.quadraticCurveTo(ox + 32, oy + 27 + compress, ox + 3, oy + 22 + compress);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing spots
    ctx.fillStyle = '#FDF2F8';
    ctx.beginPath();
    ctx.arc(ox + 18, oy + 14 + compress, 4.5, 0, Math.PI * 2);
    ctx.arc(ox + 33, oy + 11 + compress, 5, 0, Math.PI * 2);
    ctx.arc(ox + 48, oy + 15 + compress, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  createSheet(scene, TEXTURE_KEYS.LAVA_POOL, 48, 36, 2, (ctx, f, ox, oy) => {
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(ox, oy + 8, 48, 28);
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    const wave = f === 0 ? 4 : -4;
    ctx.moveTo(ox, oy + 10);
    ctx.quadraticCurveTo(ox + 12, oy + 4 + wave, ox + 24, oy + 10);
    ctx.quadraticCurveTo(ox + 36, oy + 16 - wave, ox + 48, oy + 10);
    ctx.lineTo(ox + 48, oy + 24);
    ctx.lineTo(ox, oy + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(ox + 8, oy + 10, 10, 3);
    ctx.fillRect(ox + 30, oy + 11, 10, 3);
  });

  createSheet(scene, TEXTURE_KEYS.TORCH, 28, 56, 2, (ctx, f, ox, oy) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#78350F';
    ctx.fillRect(ox + 10, oy + 22, 8, 32);
    ctx.strokeRect(ox + 10, oy + 22, 8, 32);

    const flameH = f === 0 ? 18 : 21;
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.ellipse(ox + 14, oy + 16, 8, flameH * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(ox + 14, oy + 18, 4.5, flameH * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Boss: King Thornback (84x80, 5 frames)
  createSheet(scene, TEXTURE_KEYS.BOSS_THORNBACK, 84, 80, 5, (ctx, f, ox, oy) => {
    drawBossFrame(ctx, f, ox, oy);
  });

  // 5. Theme Scenery Props (Background-only soft silhouettes without solid outlines)
  createSingle(scene, TEXTURE_KEYS.MUSHROOM_PROP_LG, 84, 104, (ctx) => {
    ctx.fillStyle = 'rgba(226, 209, 255, 0.58)';
    drawRoundedRect(ctx, 34, 46, 16, 56, 6);
    ctx.fill();

    ctx.fillStyle = 'rgba(107, 33, 168, 0.62)';
    ctx.beginPath();
    ctx.arc(42, 50, 36, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(233, 213, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(24, 36, 5.5, 0, Math.PI * 2);
    ctx.arc(44, 26, 6.5, 0, Math.PI * 2);
    ctx.arc(60, 38, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  createSingle(scene, TEXTURE_KEYS.MUSHROOM_PROP_SM, 48, 56, (ctx) => {
    ctx.fillStyle = 'rgba(226, 209, 255, 0.55)';
    ctx.fillRect(20, 28, 8, 26);
    ctx.fillStyle = 'rgba(126, 34, 206, 0.6)';
    ctx.beginPath();
    ctx.arc(24, 30, 17, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
  });

  createSingle(scene, TEXTURE_KEYS.DESERT_PILLAR, 52, 128, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#D97706';
    ctx.fillRect(12, 16, 28, 100);
    ctx.strokeRect(12, 16, 28, 100);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(6, 4, 40, 14);
    ctx.strokeRect(6, 4, 40, 14);
    ctx.fillRect(6, 114, 40, 12);
    ctx.strokeRect(6, 114, 40, 12);
  });

  createSingle(scene, TEXTURE_KEYS.DESERT_RUIN, 96, 88, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#B45309';
    ctx.fillRect(10, 20, 20, 66);
    ctx.strokeRect(10, 20, 20, 66);
    ctx.fillRect(66, 36, 20, 50);
    ctx.strokeRect(66, 36, 20, 50);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(6, 12, 62, 14);
    ctx.strokeRect(6, 12, 62, 14);
  });

  createSingle(scene, TEXTURE_KEYS.SNOW_PINE, 88, 132, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#78350F';
    ctx.fillRect(36, 98, 16, 32);
    ctx.strokeRect(36, 98, 16, 32);

    const tiers = [
      { y: 100, w: 72, h: 42 },
      { y: 74, w: 58, h: 38 },
      { y: 50, w: 42, h: 34 },
    ];
    for (const t of tiers) {
      ctx.fillStyle = '#0F766E';
      ctx.beginPath();
      ctx.moveTo(44 - t.w / 2, t.y);
      ctx.lineTo(44, t.y - t.h);
      ctx.lineTo(44 + t.w / 2, t.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(44 - t.w * 0.25, t.y - t.h * 0.5);
      ctx.lineTo(44, t.y - t.h);
      ctx.lineTo(44 + t.w * 0.25, t.y - t.h * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  });

  createSingle(scene, TEXTURE_KEYS.ICE_CRYSTAL, 44, 56, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#7DD3FC';
    ctx.beginPath();
    ctx.moveTo(10, 54);
    ctx.lineTo(22, 6);
    ctx.lineTo(36, 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.moveTo(22, 10);
    ctx.lineTo(22, 52);
    ctx.lineTo(13, 52);
    ctx.closePath();
    ctx.fill();
  });

  createSingle(scene, TEXTURE_KEYS.CASTLE_ARCH, 96, 128, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 16, 22, 110);
    ctx.strokeRect(6, 16, 22, 110);
    ctx.fillRect(68, 16, 22, 110);
    ctx.strokeRect(68, 16, 22, 110);
    ctx.fillStyle = '#475569';
    ctx.fillRect(2, 6, 92, 18);
    ctx.strokeRect(2, 6, 92, 18);
  });

  // 6. Weather Particles
  createSingle(scene, TEXTURE_KEYS.PARTICLE_SNOW, 8, 8, (ctx) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(4, 4, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  createSingle(scene, TEXTURE_KEYS.PARTICLE_EMBER, 8, 8, (ctx) => {
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.arc(4, 4, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function registerThemeAnimations(scene: Phaser.Scene): void {
  const anims = scene.anims;
  const createAnim = (
    key: string,
    texture: string,
    frames: number[],
    frameRate: number,
    repeat: number
  ) => {
    if (anims.exists(key)) return;
    anims.create({
      key,
      frames: anims.generateFrameNumbers(texture, { frames }),
      frameRate,
      repeat,
    });
  };

  createAnim(ANIM_KEYS.BOSS_PATROL, TEXTURE_KEYS.BOSS_THORNBACK, [0, 1], 5, -1);
  createAnim(ANIM_KEYS.BOSS_TELEGRAPH, TEXTURE_KEYS.BOSS_THORNBACK, [2], 1, 0);
  createAnim(ANIM_KEYS.BOSS_HURT, TEXTURE_KEYS.BOSS_THORNBACK, [3], 1, 0);
  createAnim(ANIM_KEYS.BOSS_DEAD, TEXTURE_KEYS.BOSS_THORNBACK, [4], 1, 0);

  createAnim(ANIM_KEYS.TORCH_FLICKER, TEXTURE_KEYS.TORCH, [0, 1], 7, -1);
  createAnim(ANIM_KEYS.LAVA_WAVE, TEXTURE_KEYS.LAVA_POOL, [0, 1], 4, -1);
}
