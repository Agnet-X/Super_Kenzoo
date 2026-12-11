import Phaser from 'phaser';
import { ANIM_KEYS, GAME_COLORS, TEXTURE_KEYS } from '../game/Constants';
import { generateThemeTextures, registerThemeAnimations } from './ThemeTextures';

const OUTLINE = GAME_COLORS.OUTLINE;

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

function createSpriteSheetCanvas(
  scene: Phaser.Scene,
  key: string,
  frameWidth: number,
  frameHeight: number,
  frameCount: number,
  drawFrame: (ctx: CanvasRenderingContext2D, frameIndex: number, ox: number, oy: number) => void
): void {
  if (scene.textures.exists(key)) return;

  const totalWidth = frameWidth * frameCount;
  const tex = scene.textures.createCanvas(key, totalWidth, frameHeight);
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

function createSingleTexture(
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

/**
 * Draws Kenzoo (Normal or Powered) across 14 animation frames:
 * 0: idle0, 1: idle1, 2: run0, 3: run1, 4: run2, 5: run3,
 * 6: jump, 7: fall, 8: hurt, 9: dead, 10: victory0, 11: victory1,
 * 12: super jump, 13: throw
 */
function drawKenzooFrame(
  ctx: CanvasRenderingContext2D,
  frame: number,
  ox: number,
  oy: number,
  powered: boolean
): void {
  const fw = powered ? 56 : 48;
  const fh = powered ? 64 : 56;
  const scale = powered ? 1.16 : 1.0;

  ctx.save();
  ctx.translate(ox + fw / 2, oy + fh);
  ctx.scale(scale, scale);

  // Per-frame pose offsets
  let bobY = 0;
  let bodyTilt = 0;
  let leftLegOffset = 0;
  let rightLegOffset = 0;
  let armAngle = 0;
  let eyeMode: 'normal' | 'blink' | 'wide' | 'hurt' | 'dead' | 'happy' = 'normal';

  switch (frame) {
    case 0: // idle 0
      bobY = 0;
      break;
    case 1: // idle 1 (subtle breathe + blink)
      bobY = 1;
      eyeMode = 'blink';
      break;
    case 2: // run 0
      bobY = -1;
      leftLegOffset = -4;
      rightLegOffset = 4;
      armAngle = 0.32;
      bodyTilt = 0.04;
      break;
    case 3: // run 1
      bobY = 0;
      leftLegOffset = 0;
      rightLegOffset = 0;
      armAngle = 0;
      bodyTilt = 0.02;
      break;
    case 4: // run 2
      bobY = -1;
      leftLegOffset = 4;
      rightLegOffset = -4;
      armAngle = -0.32;
      bodyTilt = 0.04;
      break;
    case 5: // run 3
      bobY = 0;
      leftLegOffset = 0;
      rightLegOffset = 0;
      armAngle = 0;
      bodyTilt = 0.02;
      break;
    case 6: // jump
      bobY = -3;
      leftLegOffset = -2;
      rightLegOffset = 3;
      armAngle = -0.7;
      eyeMode = 'wide';
      break;
    case 7: // fall
      bobY = 0;
      leftLegOffset = 2;
      rightLegOffset = -2;
      armAngle = -1.1;
      eyeMode = 'wide';
      break;
    case 8: // hurt
      bobY = -1;
      bodyTilt = -0.15;
      armAngle = -0.9;
      eyeMode = 'hurt';
      break;
    case 9: // dead
      bobY = 2;
      bodyTilt = -0.25;
      armAngle = 0.8;
      eyeMode = 'dead';
      break;
    case 10: // victory 0
      bobY = -4;
      armAngle = -1.5;
      eyeMode = 'happy';
      break;
    case 11: // victory 1
      bobY = 0;
      armAngle = -1.2;
      eyeMode = 'happy';
      break;
    case 12: // super jump (energetic skyward launch)
      bobY = -5;
      bodyTilt = 0.08;
      leftLegOffset = -4;
      rightLegOffset = 5;
      armAngle = -2.3;
      eyeMode = 'wide';
      break;
    case 13: // throw (forward arm extension)
      bobY = -1;
      bodyTilt = 0.1;
      leftLegOffset = -3;
      rightLegOffset = 3;
      armAngle = -1.45;
      eyeMode = 'normal';
      break;
  }

  ctx.translate(0, bobY);
  ctx.rotate(bodyTilt);

  const tunicMain = powered ? '#10B981' : '#22C55E';
  const tunicShade = powered ? '#047857' : '#15803D';
  const accentOrange = powered ? '#F59E0B' : '#F97316';
  const accentDark = powered ? '#B45309' : '#C2410C';
  const skin = '#FDE6C4';
  const skinShade = '#F3C69F';

  // Super Jump cyan-gold boost aura behind Kenzoo
  if (frame === 12) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, -24, 21, 27, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Powered aura ring subtle glow behind sprite
  if (powered && frame !== 9) {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, -26, 19, 25, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Backpack (behind back, left side since Kenzoo faces right)
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = OUTLINE;
  ctx.fillStyle = accentOrange;
  drawRoundedRect(ctx, -16, -30, 10, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Backpack strap & golden buckle if powered
  ctx.fillStyle = powered ? '#FDE047' : '#FED7AA';
  ctx.fillRect(-14, -25, 6, 3);

  // Legs / Boots
  // Left leg (back)
  ctx.fillStyle = accentDark;
  drawRoundedRect(ctx, -7 + leftLegOffset, -11, 7, 10, 3);
  ctx.fill();
  ctx.stroke();

  // Right leg (front)
  ctx.fillStyle = accentOrange;
  drawRoundedRect(ctx, 1 + rightLegOffset, -11, 8, 10, 3);
  ctx.fill();
  ctx.stroke();

  // Torso (Green adventurer tunic)
  ctx.fillStyle = tunicMain;
  drawRoundedRect(ctx, -9, -31, 18, 21, 5);
  ctx.fill();
  ctx.stroke();

  // Tunic lower shadow & orange belt
  ctx.fillStyle = tunicShade;
  ctx.fillRect(-8, -17, 16, 5);
  ctx.fillStyle = accentOrange;
  ctx.fillRect(-9, -18, 18, 4);
  if (powered) {
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2, -18, 5, 4);
  }

  // Orange scarf around neck
  ctx.fillStyle = accentOrange;
  drawRoundedRect(ctx, -9, -32, 18, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Rounded Head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(1, -41, 12.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheek warmth
  ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
  ctx.beginPath();
  ctx.ellipse(6, -37, 3, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Green Explorer Cap + Orange Visor/Band
  ctx.fillStyle = tunicMain;
  ctx.beginPath();
  ctx.arc(0, -44, 12.5, Math.PI, Math.PI * 2);
  ctx.lineTo(14, -44);
  ctx.lineTo(-13, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cap trim / headband
  ctx.fillStyle = powered ? '#FACC15' : accentOrange;
  drawRoundedRect(ctx, -12, -46, 26, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  // Cap brim pointing right
  ctx.fillStyle = powered ? '#FDE047' : accentOrange;
  drawRoundedRect(ctx, 4, -45, 11, 3.5, 1.5);
  ctx.fill();
  ctx.stroke();

  // Expressive Large Eyes (facing right)
  if (eyeMode === 'blink') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -39);
    ctx.lineTo(4, -39);
    ctx.moveTo(7, -39);
    ctx.lineTo(11, -39);
    ctx.stroke();
  } else if (eyeMode === 'hurt') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -41);
    ctx.lineTo(4, -39);
    ctx.lineTo(0, -37);
    ctx.moveTo(11, -41);
    ctx.lineTo(7, -39);
    ctx.lineTo(11, -37);
    ctx.stroke();
  } else if (eyeMode === 'dead') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    // X eyes
    ctx.beginPath();
    ctx.moveTo(0, -41);
    ctx.lineTo(4, -37);
    ctx.moveTo(4, -41);
    ctx.lineTo(0, -37);
    ctx.moveTo(7, -41);
    ctx.lineTo(11, -37);
    ctx.moveTo(11, -41);
    ctx.lineTo(7, -37);
    ctx.stroke();
  } else if (eyeMode === 'happy') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, -38, 2.5, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9, -38, 2.5, Math.PI, 0);
    ctx.stroke();
  } else {
    // Big friendly white sclera + dark pupils + highlight
    const eyeH = eyeMode === 'wide' ? 4.2 : 3.5;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(2, -39, 2.8, eyeH, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -39, 2.8, eyeH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(2.7, -39, 1.7, 0, Math.PI * 2);
    ctx.arc(9.7, -39, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(2.8, -40.5, 1, 1);
    ctx.fillRect(9.8, -40.5, 1, 1);
  }

  // Friendly Smile / Expression
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (eyeMode === 'hurt' || eyeMode === 'dead') {
    ctx.arc(6, -32, 2.5, Math.PI, 0);
  } else if (eyeMode === 'happy') {
    ctx.fillStyle = '#EF4444';
    ctx.arc(6, -34, 3.2, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.arc(6, -34.5, 2.8, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Front Arm
  ctx.save();
  ctx.translate(1, -27);
  ctx.rotate(armAngle);
  ctx.fillStyle = tunicMain;
  ctx.lineWidth = 2;
  ctx.strokeStyle = OUTLINE;
  drawRoundedRect(ctx, -3, 0, 6, 11, 3);
  ctx.fill();
  ctx.stroke();
  // Hand
  ctx.fillStyle = skinShade;
  ctx.beginPath();
  ctx.arc(0, 11, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawWalkerFrame(
  ctx: CanvasRenderingContext2D,
  frame: number,
  ox: number,
  oy: number
): void {
  ctx.save();
  ctx.translate(ox + 24, oy + 44);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;

  if (frame === 2) {
    // Squashed frame
    ctx.fillStyle = '#7E22CE';
    drawRoundedRect(ctx, -20, -14, 40, 13, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#C084FC';
    ctx.fillRect(-13, -11, 6, 4);
    ctx.fillRect(5, -10, 5, 4);

    // X eyes
    ctx.beginPath();
    ctx.moveTo(-8, -7);
    ctx.lineTo(-4, -3);
    ctx.moveTo(-4, -7);
    ctx.lineTo(-8, -3);
    ctx.moveTo(4, -7);
    ctx.lineTo(8, -3);
    ctx.moveTo(8, -7);
    ctx.lineTo(4, -3);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const step = frame === 0 ? -3 : 3;
  const bob = frame === 0 ? -1 : 0;
  ctx.translate(0, bob);

  // Feet
  ctx.fillStyle = '#F97316';
  drawRoundedRect(ctx, -14 + step, -9, 10, 8, 3);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, 4 - step, -9, 10, 8, 3);
  ctx.fill();
  ctx.stroke();

  // Lower body
  ctx.fillStyle = '#FDE68A';
  drawRoundedRect(ctx, -13, -22, 26, 15, 6);
  ctx.fill();
  ctx.stroke();

  // Purple mushroom-beetle shell dome
  ctx.fillStyle = '#9333EA';
  ctx.beginPath();
  ctx.arc(0, -21, 18, Math.PI, 0);
  ctx.quadraticCurveTo(19, -15, 14, -15);
  ctx.lineTo(-14, -15);
  ctx.quadraticCurveTo(-19, -15, -18, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shell spots
  ctx.fillStyle = '#E9D5FF';
  ctx.beginPath();
  ctx.arc(-8, -27, 3.5, 0, Math.PI * 2);
  ctx.arc(7, -29, 3, 0, Math.PI * 2);
  ctx.fill();

  // Grumpy eyes + furrowed brow
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-5, -13, 3.5, 0, Math.PI * 2);
  ctx.arc(5, -13, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(-4.5, -13, 1.7, 0, Math.PI * 2);
  ctx.arc(4.5, -13, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Angry brow lines
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, -18);
  ctx.lineTo(-2, -15);
  ctx.moveTo(10, -18);
  ctx.lineTo(2, -15);
  ctx.stroke();

  ctx.restore();
}

export function generateAllTextures(scene: Phaser.Scene): void {
  // 1. Kenzoo Normal & Powered Sprite Sheets (14 frames)
  createSpriteSheetCanvas(scene, TEXTURE_KEYS.KENZOO_NORMAL, 48, 56, 14, (ctx, f, ox, oy) => {
    drawKenzooFrame(ctx, f, ox, oy, false);
  });

  createSpriteSheetCanvas(scene, TEXTURE_KEYS.KENZOO_POWERED, 56, 64, 14, (ctx, f, ox, oy) => {
    drawKenzooFrame(ctx, f, ox, oy, true);
  });

  // 2. Walker Enemy
  createSpriteSheetCanvas(scene, TEXTURE_KEYS.WALKER, 48, 44, 3, (ctx, f, ox, oy) => {
    drawWalkerFrame(ctx, f, ox, oy);
  });

  // 3. Spike Trap (48x36)
  createSingleTexture(scene, TEXTURE_KEYS.SPIKE_TRAP, 48, 36, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // 3 sharp metallic spikes
    for (let i = 0; i < 3; i++) {
      const sx = 2 + i * 15;
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(sx, 28);
      ctx.lineTo(sx + 7, 4);
      ctx.lineTo(sx + 14, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Highlight facet
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(sx + 2, 26);
      ctx.lineTo(sx + 7, 6);
      ctx.lineTo(sx + 7, 26);
      ctx.closePath();
      ctx.fill();
    }

    // Danger base plate
    ctx.fillStyle = '#DC2626';
    drawRoundedRect(ctx, 1, 26, 46, 9, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.fillRect(6, 29, 6, 3);
    ctx.fillRect(21, 29, 6, 3);
    ctx.fillRect(36, 29, 6, 3);
  });

  // 4. Gold Coin (32x32, 4 spin frames)
  createSpriteSheetCanvas(scene, TEXTURE_KEYS.COIN, 32, 32, 4, (ctx, f, ox, oy) => {
    const widths = [11, 8, 4, 8];
    const rx = widths[f];
    const cx = ox + 16;
    const cy = oy + 16;

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (rx >= 7) {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(cx - 1.5, cy - 2, Math.max(1.5, rx * 0.45), 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#CA8A04';
      ctx.fillRect(cx - 1, cy - 5, 2, 10);
    }
  });

  // 5. Super Orb Power-Up (36x36, 2 frames)
  createSpriteSheetCanvas(scene, TEXTURE_KEYS.SUPER_ORB, 36, 36, 2, (ctx, f, ox, oy) => {
    const cx = ox + 18;
    const cy = oy + 18;
    const r = f === 0 ? 13 : 14;

    ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner gold ring + star
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5b. Power Rock Collectible & Projectile (28x28)
  createSingleTexture(scene, TEXTURE_KEYS.POWER_ROCK, 28, 28, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Warm outer energy halo
    ctx.fillStyle = 'rgba(251, 146, 60, 0.26)';
    ctx.beginPath();
    ctx.arc(14, 14, 13, 0, Math.PI * 2);
    ctx.fill();

    // Chunky faceted stone polygon
    ctx.fillStyle = '#78716C';
    ctx.beginPath();
    ctx.moveTo(7, 6);
    ctx.lineTo(18, 4);
    ctx.lineTo(24, 11);
    ctx.lineTo(22, 21);
    ctx.lineTo(12, 24);
    ctx.lineTo(5, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Top-left stone highlight facet
    ctx.fillStyle = '#A8A29E';
    ctx.beginPath();
    ctx.moveTo(8, 7);
    ctx.lineTo(17, 6);
    ctx.lineTo(15, 13);
    ctx.lineTo(7, 15);
    ctx.closePath();
    ctx.fill();

    // Glowing orange energy veins
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 12);
    ctx.lineTo(16, 14);
    ctx.lineTo(19, 19);
    ctx.moveTo(15, 9);
    ctx.lineTo(16, 14);
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(15, 14, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 6. Interactive Box (48x48, frame 0 active, frame 1 empty)
  createSpriteSheetCanvas(scene, TEXTURE_KEYS.INTERACTIVE_BOX, 48, 48, 2, (ctx, f, ox, oy) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;

    if (f === 0) {
      // Active golden question box
      ctx.fillStyle = '#F59E0B';
      drawRoundedRect(ctx, ox + 2, oy + 2, 44, 44, 6);
      ctx.fill();
      ctx.stroke();

      // Inner bevel highlight
      ctx.fillStyle = '#FCD34D';
      ctx.fillRect(ox + 5, oy + 5, 38, 5);
      ctx.fillRect(ox + 5, oy + 5, 5, 38);

      // Corner rivets
      ctx.fillStyle = '#92400E';
      ctx.fillRect(ox + 7, oy + 7, 4, 4);
      ctx.fillRect(ox + 37, oy + 7, 4, 4);
      ctx.fillRect(ox + 7, oy + 37, 4, 4);
      ctx.fillRect(ox + 37, oy + 37, 4, 4);

      // Bold ? mark
      ctx.fillStyle = OUTLINE;
      ctx.font = '800 28px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', ox + 25, oy + 26);
      ctx.fillStyle = '#FFFBEB';
      ctx.fillText('?', ox + 24, oy + 25);
    } else {
      // Empty used box
      ctx.fillStyle = '#64748B';
      drawRoundedRect(ctx, ox + 2, oy + 2, 44, 44, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.fillRect(ox + 7, oy + 7, 34, 34);

      ctx.fillStyle = '#334155';
      ctx.fillRect(ox + 9, oy + 9, 4, 4);
      ctx.fillRect(ox + 35, oy + 9, 4, 4);
      ctx.fillRect(ox + 9, oy + 35, 4, 4);
      ctx.fillRect(ox + 35, oy + 35, 4, 4);
    }
  });

  // 7. Checkpoint (56x84, frame 0 inactive, frame 1 active)
  createSpriteSheetCanvas(scene, TEXTURE_KEYS.CHECKPOINT, 56, 84, 2, (ctx, f, ox, oy) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;

    // Pedestal
    ctx.fillStyle = '#64748B';
    drawRoundedRect(ctx, ox + 14, oy + 72, 28, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Post
    ctx.fillStyle = '#B45309';
    ctx.fillRect(ox + 24, oy + 16, 8, 56);
    ctx.strokeRect(ox + 24, oy + 16, 8, 56);

    // Top finial
    ctx.fillStyle = f === 1 ? '#FACC15' : '#94A3B8';
    ctx.beginPath();
    ctx.arc(ox + 28, oy + 14, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pennant flag
    if (f === 0) {
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.moveTo(ox + 32, oy + 36);
      ctx.lineTo(ox + 50, oy + 44);
      ctx.lineTo(ox + 32, oy + 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.moveTo(ox + 32, oy + 18);
      ctx.lineTo(ox + 52, oy + 28);
      ctx.lineTo(ox + 32, oy + 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(ox + 40, oy + 28, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 9. Goal Flag (72x192, 2 wave frames)
  createSpriteSheetCanvas(scene, TEXTURE_KEYS.GOAL_FLAG, 72, 192, 2, (ctx, f, ox, oy) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;

    // Stone base
    ctx.fillStyle = '#CBD5E1';
    drawRoundedRect(ctx, ox + 12, oy + 172, 36, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Tall metallic pole
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(ox + 26, oy + 20, 8, 152);
    ctx.strokeRect(ox + 26, oy + 20, 8, 152);

    // Golden orb on top
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(ox + 30, oy + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Waving banner
    const wave = f === 0 ? 0 : 4;
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.moveTo(ox + 34, oy + 24);
    ctx.quadraticCurveTo(ox + 52, oy + 20 + wave, ox + 68, oy + 32 - wave);
    ctx.lineTo(ox + 64, oy + 54 - wave);
    ctx.quadraticCurveTo(ox + 50, oy + 48 + wave, ox + 34, oy + 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold star emblem on banner
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(ox + 50, oy + 39, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // 10. Clouds
  createSingleTexture(scene, TEXTURE_KEYS.CLOUD_LG, 150, 64, (ctx) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(44, 38, 20, 0, Math.PI * 2);
    ctx.arc(74, 28, 25, 0, Math.PI * 2);
    ctx.arc(106, 36, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(42, 34, 66, 24);
  });

  createSingleTexture(scene, TEXTURE_KEYS.CLOUD_SM, 96, 46, (ctx) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(28, 28, 14, 0, Math.PI * 2);
    ctx.arc(48, 20, 18, 0, Math.PI * 2);
    ctx.arc(68, 28, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(28, 25, 40, 16);
  });

  // 13. Scenery Props (Trees, Bushes, Flowers)
  createSingleTexture(scene, TEXTURE_KEYS.TREE_ROUND, 88, 120, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;

    // Trunk
    ctx.fillStyle = '#8D5524';
    ctx.fillRect(36, 68, 16, 50);
    ctx.strokeRect(36, 68, 16, 50);

    // Leafy canopy
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(28, 54, 22, 0, Math.PI * 2);
    ctx.arc(60, 54, 22, 0, Math.PI * 2);
    ctx.arc(44, 34, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(38, 28, 14, 0, Math.PI * 2);
    ctx.fill();
  });

  createSingleTexture(scene, TEXTURE_KEYS.BUSH, 72, 40, (ctx) => {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(20, 26, 13, 0, Math.PI * 2);
    ctx.arc(36, 18, 16, 0, Math.PI * 2);
    ctx.arc(52, 26, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(34, 15, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  createSingleTexture(scene, TEXTURE_KEYS.FLOWER_PATCH, 48, 28, (ctx) => {
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(10, 14, 3, 14);
    ctx.fillRect(32, 16, 3, 12);

    // Pink flower
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(11.5, 11, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(11.5, 11, 2, 0, Math.PI * 2);
    ctx.fill();

    // White-yellow flower
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(33.5, 13, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(33.5, 13, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 14. Particles
  createSingleTexture(scene, TEXTURE_KEYS.PARTICLE_DUST, 10, 10, (ctx) => {
    ctx.fillStyle = '#F1F5F9';
    ctx.beginPath();
    ctx.arc(5, 5, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  createSingleTexture(scene, TEXTURE_KEYS.PARTICLE_SPARKLE, 12, 12, (ctx) => {
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(8, 4);
    ctx.lineTo(12, 6);
    ctx.lineTo(8, 8);
    ctx.lineTo(6, 12);
    ctx.lineTo(4, 8);
    ctx.lineTo(0, 6);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();
  });

  createSingleTexture(scene, TEXTURE_KEYS.PARTICLE_CONFETTI, 10, 10, (ctx) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(1, 2, 8, 6);
  });

  createSingleTexture(scene, TEXTURE_KEYS.PARTICLE_SUPER_JUMP, 12, 12, (ctx) => {
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(8, 4);
    ctx.lineTo(12, 6);
    ctx.lineTo(8, 8);
    ctx.lineTo(6, 12);
    ctx.lineTo(4, 8);
    ctx.lineTo(0, 6);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();
  });

  createSingleTexture(scene, TEXTURE_KEYS.PARTICLE_ROCK_TRAIL, 8, 8, (ctx) => {
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.arc(4, 4, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  generateThemeTextures(scene);
}

export function registerAnimations(scene: Phaser.Scene): void {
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

  // Normal Kenzoo animations
  createAnim(ANIM_KEYS.KENZOO_NORMAL_IDLE, TEXTURE_KEYS.KENZOO_NORMAL, [0, 1], 3, -1);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_RUN, TEXTURE_KEYS.KENZOO_NORMAL, [2, 3, 4, 5], 10, -1);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_JUMP, TEXTURE_KEYS.KENZOO_NORMAL, [6], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_SUPER_JUMP, TEXTURE_KEYS.KENZOO_NORMAL, [12], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_THROW, TEXTURE_KEYS.KENZOO_NORMAL, [13], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_FALL, TEXTURE_KEYS.KENZOO_NORMAL, [7], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_HURT, TEXTURE_KEYS.KENZOO_NORMAL, [8], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_DEAD, TEXTURE_KEYS.KENZOO_NORMAL, [9], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_NORMAL_VICTORY, TEXTURE_KEYS.KENZOO_NORMAL, [10, 11], 6, -1);

  // Powered Kenzoo animations
  createAnim(ANIM_KEYS.KENZOO_POWERED_IDLE, TEXTURE_KEYS.KENZOO_POWERED, [0, 1], 3, -1);
  createAnim(ANIM_KEYS.KENZOO_POWERED_RUN, TEXTURE_KEYS.KENZOO_POWERED, [2, 3, 4, 5], 10, -1);
  createAnim(ANIM_KEYS.KENZOO_POWERED_JUMP, TEXTURE_KEYS.KENZOO_POWERED, [6], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_POWERED_SUPER_JUMP, TEXTURE_KEYS.KENZOO_POWERED, [12], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_POWERED_THROW, TEXTURE_KEYS.KENZOO_POWERED, [13], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_POWERED_FALL, TEXTURE_KEYS.KENZOO_POWERED, [7], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_POWERED_HURT, TEXTURE_KEYS.KENZOO_POWERED, [8], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_POWERED_DEAD, TEXTURE_KEYS.KENZOO_POWERED, [9], 1, 0);
  createAnim(ANIM_KEYS.KENZOO_POWERED_VICTORY, TEXTURE_KEYS.KENZOO_POWERED, [10, 11], 6, -1);

  // Enemies & Objects
  createAnim(ANIM_KEYS.WALKER_WALK, TEXTURE_KEYS.WALKER, [0, 1], 6, -1);
  createAnim(ANIM_KEYS.WALKER_SQUASH, TEXTURE_KEYS.WALKER, [2], 1, 0);
  createAnim(ANIM_KEYS.COIN_SPIN, TEXTURE_KEYS.COIN, [0, 1, 2, 3], 8, -1);
  createAnim(ANIM_KEYS.SUPER_ORB_PULSE, TEXTURE_KEYS.SUPER_ORB, [0, 1], 5, -1);
  createAnim(ANIM_KEYS.GOAL_FLAG_WAVE, TEXTURE_KEYS.GOAL_FLAG, [0, 1], 5, -1);

  registerThemeAnimations(scene);
}
