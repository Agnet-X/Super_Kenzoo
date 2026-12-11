import { LevelData, PLAYER_PHYSICS } from './Constants';

export interface LevelValidationIssue {
  levelId: number;
  severity: 'error' | 'warning';
  code: string;
  message: string;
}

function maxHorizontalReach(dyUp: number, jumpVel: number, gravityY: number, maxSpeedX: number): number {
  const v0 = Math.abs(jumpVel);
  const disc = v0 * v0 - 2 * gravityY * dyUp;
  if (disc < 0) return -1;
  const airTime = (v0 + Math.sqrt(disc)) / gravityY;
  return maxSpeedX * airTime;
}

export function validateLevelPhysics(level: LevelData): LevelValidationIssue[] {
  const issues: LevelValidationIssue[] = [];
  const g = PLAYER_PHYSICS.GRAVITY_Y;
  const vNormal = PLAYER_PHYSICS.JUMP_VELOCITY;
  const vMax = PLAYER_PHYSICS.MAX_SPEED_X;

  interface Surface {
    id: string;
    x1: number;
    x2: number;
    y: number;
    width: number;
    kind: string;
    optionalHigh?: boolean;
  }

  const allSurfaces: Surface[] = [
    ...level.platforms.map((p) => ({
      id: p.id,
      x1: p.x,
      x2: p.x + p.width,
      y: p.y,
      width: p.width,
      kind: p.kind,
      optionalHigh: p.kind === 'floating',
    })),
    ...level.movingPlatforms.map((m) => ({
      id: m.id,
      x1: m.x,
      x2: m.x + m.width + (m.axis === 'x' ? m.distance : 0),
      y: m.y,
      width: m.width,
      kind: 'moving',
      optionalHigh: false,
    })),
    ...level.fallingPlatforms.map((f) => ({
      id: f.id,
      x1: f.x,
      x2: f.x + f.width,
      y: f.y,
      width: f.width,
      kind: 'falling',
      optionalHigh: false,
    })),
  ].sort((a, b) => a.x1 - b.x1);

  // 1-5. Mandatory path horizontal gaps, vertical step height, and landing width
  const mandatorySurfaces = allSurfaces.filter((s) => s.kind !== 'floating' && s.kind !== 'curb' && s.kind !== 'dais');
  let reachedX = mandatorySurfaces[0]?.x2 ?? 0;
  let lastSource = mandatorySurfaces[0];

  for (let i = 1; i < mandatorySurfaces.length; i++) {
    const next = mandatorySurfaces[i];
    if (next.width < 72) {
      issues.push({
        levelId: level.id,
        severity: 'error',
        code: 'NARROW_LANDING',
        message: `Platform ${next.id} width (${next.width}px) is too narrow for reliable landing.`,
      });
    }

    const gap = next.x1 - reachedX;
    if (gap > 0 && lastSource) {
      const dyUp = lastSource.y - next.y;
      const maxReach = maxHorizontalReach(dyUp, vNormal, g, vMax);
      if (maxReach < 0 || gap > maxReach * 0.9) {
        issues.push({
          levelId: level.id,
          severity: 'error',
          code: 'IMPOSSIBLE_GAP',
          message: `Mandatory jump ${lastSource.id} -> ${next.id} (gap=${gap}px, dyUp=${dyUp}px) exceeds safe normal reach (${Math.round(maxReach)}px).`,
        });
      }
    }

    if (next.x2 > reachedX) {
      reachedX = next.x2;
      lastSource = next;
    }
  }

  // 5b. Visual vs Physics tile-width alignment
  for (const plat of level.platforms) {
    if (plat.width % 48 !== 0) {
      issues.push({
        levelId: level.id,
        severity: 'error',
        code: 'TILE_WIDTH_MISMATCH',
        message: `Platform ${plat.id} width (${plat.width}px) is not a multiple of 48px tile width.`,
      });
    }
  }

  // 6. Ceiling clearance checks
  for (const plat of level.platforms) {
    if (plat.kind === 'floating') {
      const below = level.platforms
        .filter((p) => p.id !== plat.id && p.kind !== 'dais' && plat.x + plat.width > p.x && plat.x < p.x + p.width && p.y > plat.y)
        .sort((a, b) => a.y - b.y)[0];
      if (below) {
        const underClear = below.y - (plat.y + plat.height);
        if (underClear < 60) {
          issues.push({
            levelId: level.id,
            severity: 'error',
            code: 'LOW_CEILING',
            message: `Floating platform ${plat.id} leaves only ${underClear}px clearance above ${below.id}.`,
          });
        }
      }
    }
  }

  for (const box of level.boxes) {
    const below = level.platforms
      .filter((p) => box.x + 48 > p.x && box.x < p.x + p.width && p.y > box.y)
      .sort((a, b) => a.y - b.y)[0];
    if (below) {
      const clearance = below.y - (box.y + 48);
      if (clearance < 80) {
        issues.push({
          levelId: level.id,
          severity: 'error',
          code: 'LOW_BOX',
          message: `Box ${box.id} clearance (${clearance}px) above ${below.id} is too low.`,
        });
      }
    }
  }

  // 7 & 8. Moving platform endpoints must not sweep into/overlap adjacent static platforms
  for (const mp of level.movingPlatforms) {
    const startX = mp.x;
    const endX2 = mp.x + mp.width + (mp.axis === 'x' ? mp.distance : 0);
    for (const p of level.platforms) {
      if (p.kind === 'floating') continue;
      const horizOverlap = endX2 > p.x - 8 && startX < p.x + p.width + 8;
      const vertClose = Math.abs(p.y - mp.y) < 76;
      if (horizOverlap && vertClose) {
        issues.push({
          levelId: level.id,
          severity: 'error',
          code: 'MOVER_SWEEP_COLLISION',
          message: `Moving platform ${mp.id} sweeps too close to/over static platform ${p.id}.`,
        });
      }
    }
  }

  // 9. Walker patrol ranges must not intersect Spike Traps
  for (const w of level.walkers) {
    for (const sp of level.spikes) {
      if (sp.x >= w.minX - 24 && sp.x <= w.maxX + 24 && Math.abs(sp.y - (w.y + 44)) < 32) {
        issues.push({
          levelId: level.id,
          severity: 'error',
          code: 'WALKER_SPIKE_OVERLAP',
          message: `Walker ${w.id} patrol (${w.minX}..${w.maxX}) overlaps spike ${sp.id} (${sp.x}).`,
        });
      }
    }
  }

  // 10. Player Start & Checkpoint safety over solid ground
  const checkAnchor = (label: string, x: number, y: number) => {
    const groundUnder = level.platforms.some(
      (p) => x >= p.x + 16 && x <= p.x + p.width - 16 && p.y >= y && p.y <= y + 96
    );
    if (!groundUnder) {
      issues.push({
        levelId: level.id,
        severity: 'error',
        code: 'UNSAFE_SPAWN',
        message: `${label} at (${x}, ${y}) does not rest safely above solid ground.`,
      });
    }
    const spikeTooClose = level.spikes.some((sp) => Math.abs(sp.x - x) < 72 && Math.abs(sp.y - y) < 80);
    if (spikeTooClose) {
      issues.push({
        levelId: level.id,
        severity: 'error',
        code: 'SPAWN_NEAR_SPIKE',
        message: `${label} at (${x}, ${y}) is too close to a spike trap.`,
      });
    }
  };

  checkAnchor('playerStart', level.playerStart.x, level.playerStart.y);
  checkAnchor('checkpoint', level.checkpoint.x, level.checkpoint.y);

  // Check Power Rocks not inside solids
  for (const pr of level.powerRocks ?? []) {
    const inside = level.platforms.some(
      (p) => pr.x >= p.x && pr.x <= p.x + p.width && pr.y >= p.y && pr.y <= p.y + p.height
    );
    if (inside) {
      issues.push({
        levelId: level.id,
        severity: 'error',
        code: 'ROCK_IN_SOLID',
        message: `Power Rock ${pr.id} at (${pr.x}, ${pr.y}) is embedded inside a platform.`,
      });
    }
  }

  return issues;
}
