import { LevelData } from './Constants';

function coinLine(prefix: string, startX: number, y: number, count: number, step = 44) {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}_${i}`,
    x: startX + i * step,
    y,
  }));
}

function coinArc(
  prefix: string,
  centerX: number,
  baseY: number,
  span: number,
  height: number,
  count: number
) {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = centerX - span / 2 + t * span;
    const arch = 4 * t * (1 - t);
    return {
      id: `${prefix}_${i}`,
      x: Math.round(x),
      y: Math.round(baseY - arch * height),
    };
  });
}

// ============================================================
// LEVEL 1 — GREEN HILLS (Easy · 7680px)
// Introduces Super Jump optional high treasure & Power Rocks
// ============================================================
const LEVEL_01: LevelData = {
  id: 1,
  name: 'LEVEL 01: GREEN HILLS',
  shortName: 'Green Hills',
  difficulty: 'Easy',
  subtitle: 'Master jumps, Super Jump (Q) & Power Rocks (E)',
  theme: 'hills',
  worldWidth: 7680,
  playerStart: { x: 120, y: 560 },
  checkpoint: { x: 4680, y: 624 },
  goal: { x: 7420, y: 576 },
  platforms: [
    // Section 1: Safe Intro & Upper Route 1
    { id: 'l1_g1', x: 0, y: 624, width: 912, height: 96, kind: 'ground' },
    { id: 'l1_f1', x: 528, y: 524, width: 144, height: 28, kind: 'floating' },
    { id: 'l1_f2', x: 720, y: 448, width: 144, height: 28, kind: 'floating' },

    // Section 2: Twin Gaps & Elevated Terrace
    { id: 'l1_g2', x: 1032, y: 624, width: 384, height: 96, kind: 'ground' },
    { id: 'l1_f3', x: 1128, y: 524, width: 192, height: 28, kind: 'floating' },
    { id: 'l1_g3', x: 1536, y: 576, width: 288, height: 144, kind: 'ground' },

    // Section 3: First Power Rock + Walker Patrol
    { id: 'l1_g4', x: 1824, y: 624, width: 912, height: 96, kind: 'ground' },
    { id: 'l1_c1', x: 1920, y: 576, width: 48, height: 48, kind: 'curb' },
    { id: 'l1_c2', x: 2592, y: 576, width: 48, height: 48, kind: 'curb' },

    // Section 4: Question Boxes & Optional Super Jump High Coin Route
    { id: 'l1_g5', x: 2736, y: 624, width: 960, height: 96, kind: 'ground' },
    { id: 'l1_f4', x: 2832, y: 524, width: 144, height: 28, kind: 'floating' },
    { id: 'l1_f5', x: 3312, y: 448, width: 192, height: 28, kind: 'floating' }, // Super Jump optional reward ledge

    // Section 5: Spike Bridges & Walker Combo
    { id: 'l1_g6', x: 3696, y: 624, width: 864, height: 96, kind: 'ground' },
    { id: 'l1_f6', x: 3888, y: 524, width: 192, height: 28, kind: 'floating' },
    { id: 'l1_f7', x: 4368, y: 524, width: 144, height: 28, kind: 'floating' },

    // Section 6: Checkpoint Sanctuary
    { id: 'l1_g7', x: 4560, y: 624, width: 480, height: 96, kind: 'ground' },

    // Section 7: Canyon Stepping Stones & Final Ridge
    { id: 'l1_g8', x: 5160, y: 576, width: 384, height: 144, kind: 'ground' },
    { id: 'l1_f8', x: 5472, y: 488, width: 144, height: 28, kind: 'floating' },
    { id: 'l1_g9', x: 5688, y: 624, width: 576, height: 96, kind: 'ground' },
    { id: 'l1_f9', x: 5832, y: 524, width: 144, height: 28, kind: 'floating' },
    { id: 'l1_g10', x: 6408, y: 576, width: 432, height: 144, kind: 'ground' },
    { id: 'l1_f10', x: 6528, y: 468, width: 192, height: 28, kind: 'floating' },

    // Section 8: Goal Terrace
    { id: 'l1_g11', x: 6960, y: 624, width: 720, height: 96, kind: 'ground' },
    { id: 'l1_d1', x: 7200, y: 576, width: 384, height: 48, kind: 'dais' },
  ],
  movingPlatforms: [],
  fallingPlatforms: [],
  bounceMushrooms: [],
  coins: [
    ...coinLine('l1_c1', 260, 576, 4),
    ...coinLine('l1_c2', 556, 476, 3),
    ...coinLine('l1_c3', 748, 400, 3),
    ...coinArc('l1_c4', 972, 560, 110, 60, 3),
    ...coinLine('l1_c5', 1170, 476, 3),
    ...coinArc('l1_c6', 1476, 540, 90, 55, 3),
    ...coinArc('l1_c7', 2250, 540, 140, 55, 3),
    ...coinLine('l1_c8', 3356, 400, 4), // Optional Super Jump reward
    { id: 'l1_sj_up1', x: 3280, y: 528 },
    { id: 'l1_sj_up2', x: 3294, y: 482 },
    ...coinLine('l1_c9', 3932, 476, 3),
    ...coinLine('l1_c10', 4400, 476, 2),
    ...coinArc('l1_c11', 5100, 540, 96, 55, 3),
    ...coinLine('l1_c12', 5500, 440, 3),
    ...coinLine('l1_c13', 5868, 476, 3),
    ...coinLine('l1_c14', 6572, 420, 4),
    ...coinLine('l1_c15', 7060, 568, 3),
  ],
  powerRocks: [
    { id: 'l1_pr1', x: 1868, y: 590 }, // Safe introduction before first Walker
    { id: 'l1_pr2', x: 5740, y: 590 },
  ],
  boxes: [
    { id: 'l1_b1', x: 3072, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l1_b2', x: 3216, y: 472, reward: 'super_orb' },
    { id: 'l1_b3', x: 4848, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l1_b4', x: 5304, y: 424, reward: 'coins', coinCount: 3 },
    { id: 'l1_b5', x: 6600, y: 320, reward: 'coins', coinCount: 4 },
  ],
  walkers: [
    { id: 'l1_w1', x: 2260, y: 580, speed: 85, minX: 1990, maxX: 2560, initialDir: -1 },
    { id: 'l1_w2', x: 3440, y: 580, speed: 95, minX: 3300, maxX: 3660, initialDir: -1 },
    { id: 'l1_w3', x: 4200, y: 580, speed: 95, minX: 4080, maxX: 4320, initialDir: -1 },
    { id: 'l1_w4', x: 5340, y: 532, speed: 100, minX: 5184, maxX: 5520, initialDir: -1 },
    { id: 'l1_w5', x: 6080, y: 580, speed: 105, minX: 5960, maxX: 6240, initialDir: -1 },
    { id: 'l1_w6', x: 6720, y: 532, speed: 110, minX: 6432, maxX: 6816, initialDir: -1 },
  ],
  spikes: [
    { id: 'l1_s1', x: 3912, y: 624 },
    { id: 'l1_s2', x: 3960, y: 624 },
    { id: 'l1_s3', x: 4008, y: 624 },
    { id: 'l1_s4', x: 4392, y: 624 },
    { id: 'l1_s5', x: 4440, y: 624 },
    { id: 'l1_s6', x: 5856, y: 624 },
    { id: 'l1_s7', x: 5904, y: 624 },
  ],
  lavaPools: [],
  scenery: [
    { type: 'tree', x: 80, y: 624, scale: 1 },
    { type: 'flower', x: 210, y: 624 },
    { type: 'bush', x: 430, y: 624 },
    { type: 'tree', x: 820, y: 624, scale: 0.9 },
    { type: 'flower', x: 1100, y: 624 },
    { type: 'bush', x: 1340, y: 624 },
    { type: 'tree', x: 1700, y: 576, scale: 0.85 },
    { type: 'bush', x: 2080, y: 624 },
    { type: 'flower', x: 2480, y: 624 },
    { type: 'tree', x: 2800, y: 624, scale: 1.05 },
    { type: 'tree', x: 3760, y: 624, scale: 0.95 },
    { type: 'tree', x: 4590, y: 624, scale: 1 },
    { type: 'flower', x: 4780, y: 624 },
    { type: 'bush', x: 5240, y: 576 },
    { type: 'tree', x: 6180, y: 624, scale: 0.9 },
    { type: 'tree', x: 7520, y: 576, scale: 1.1 },
    { type: 'flower', x: 7300, y: 576 },
  ],
};

// ============================================================
// LEVEL 2 — MUSHROOM FOREST (Easy-Medium · 8160px)
// Bounce Mushrooms + Moving Platforms + Higher Mushroom Canopy
// ============================================================
const LEVEL_02: LevelData = {
  id: 2,
  name: 'LEVEL 02: MUSHROOM FOREST',
  shortName: 'Mushroom Forest',
  difficulty: 'Easy–Medium',
  subtitle: 'Bounce off giant mushrooms, ride platforms & climb high canopies',
  theme: 'forest',
  worldWidth: 8160,
  playerStart: { x: 120, y: 560 },
  checkpoint: { x: 4608, y: 624 },
  goal: { x: 7880, y: 576 },
  platforms: [
    // Section 1: Forest Entrance + Bounce Mushroom & Canopy Secret
    { id: 'l2_g1', x: 0, y: 624, width: 960, height: 96, kind: 'ground' },
    { id: 'l2_f1', x: 528, y: 448, width: 192, height: 28, kind: 'floating' },
    { id: 'l2_f2', x: 768, y: 368, width: 192, height: 28, kind: 'floating' },

    // Section 2: Safe Moving Platform Introduction + Optional High Mushroom Perch
    { id: 'l2_g2', x: 960, y: 624, width: 576, height: 96, kind: 'ground' },
    { id: 'l2_g3', x: 1872, y: 624, width: 480, height: 96, kind: 'ground' },
    { id: 'l2_f3', x: 2016, y: 520, width: 144, height: 28, kind: 'floating' },
    { id: 'l2_f_sj', x: 2112, y: 348, width: 192, height: 28, kind: 'floating' }, // Super Jump canopy bonus

    // Section 3: Bounce Mushroom Valley & Hidden Upper Coins
    { id: 'l2_g4', x: 2496, y: 624, width: 864, height: 96, kind: 'ground' },
    { id: 'l2_f4', x: 2736, y: 440, width: 192, height: 28, kind: 'floating' },
    { id: 'l2_f5', x: 3024, y: 368, width: 192, height: 28, kind: 'floating' },

    // Section 4: Twin Moving Platforms over Forest Gorge
    { id: 'l2_g5', x: 3360, y: 576, width: 288, height: 144, kind: 'ground' },
    { id: 'l2_g6', x: 4416, y: 624, width: 576, height: 96, kind: 'ground' },

    // Section 5: Spore Spikes & High/Low Split Path
    { id: 'l2_g7', x: 5136, y: 624, width: 912, height: 96, kind: 'ground' },
    { id: 'l2_f6', x: 5280, y: 480, width: 192, height: 28, kind: 'floating' },
    { id: 'l2_f7', x: 5568, y: 400, width: 192, height: 28, kind: 'floating' },
    { id: 'l2_f8', x: 5808, y: 520, width: 144, height: 28, kind: 'floating' },

    // Section 6: Vertical Lift & Final Canopy Leap
    { id: 'l2_g8', x: 6192, y: 576, width: 432, height: 144, kind: 'ground' },
    { id: 'l2_g9', x: 7056, y: 576, width: 384, height: 144, kind: 'ground' },

    // Section 7: Forest Clearing Exit
    { id: 'l2_g10', x: 7536, y: 624, width: 624, height: 96, kind: 'ground' },
    { id: 'l2_d1', x: 7680, y: 576, width: 384, height: 48, kind: 'dais' },
  ],
  movingPlatforms: [
    // Fixed sweep distance (112) so 32px clean clearance remains before l2_g3 (1872)
    { id: 'l2_m1', x: 1584, y: 584, width: 144, axis: 'x', distance: 112, speed: 90 },
    { id: 'l2_m2', x: 3744, y: 552, width: 144, axis: 'x', distance: 180, speed: 105 },
    { id: 'l2_m3', x: 4080, y: 504, width: 144, axis: 'y', distance: 110, speed: 85 },
    { id: 'l2_m4', x: 6720, y: 552, width: 144, axis: 'x', distance: 144, speed: 105 },
  ],
  fallingPlatforms: [],
  bounceMushrooms: [
    { id: 'l2_bm1', x: 432, y: 624 },
    { id: 'l2_bm2', x: 2640, y: 624 },
    { id: 'l2_bm3', x: 5184, y: 624 },
  ],
  coins: [
    ...coinLine('l2_c1', 220, 576, 4),
    ...coinLine('l2_c2', 564, 400, 3),
    ...coinLine('l2_c3', 804, 320, 4),
    ...coinLine('l2_c4', 1600, 520, 3),
    ...coinLine('l2_c5', 2052, 472, 3),
    ...coinLine('l2_c_sj', 2140, 300, 3), // Super Jump canopy bonus coins
    ...coinLine('l2_c6', 2772, 392, 3),
    ...coinLine('l2_c7', 3060, 320, 4),
    ...coinArc('l2_c8', 3900, 470, 140, 50, 3),
    ...coinLine('l2_c9', 5316, 432, 3),
    ...coinLine('l2_c10', 5604, 352, 4),
    ...coinArc('l2_c11', 6860, 470, 140, 50, 3),
    ...coinLine('l2_c12', 7560, 568, 3),
  ],
  powerRocks: [
    { id: 'l2_pr1', x: 1010, y: 590 },
    { id: 'l2_pr2', x: 2540, y: 590 },
    { id: 'l2_pr3', x: 6240, y: 542 },
  ],
  boxes: [
    { id: 'l2_b1', x: 1152, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l2_b2', x: 1296, y: 472, reward: 'super_orb' },
    { id: 'l2_b3', x: 2880, y: 296, reward: 'coins', coinCount: 4 },
    { id: 'l2_b4', x: 4752, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l2_b5', x: 6384, y: 424, reward: 'coins', coinCount: 3 },
  ],
  walkers: [
    { id: 'l2_w1', x: 1080, y: 580, speed: 95, minX: 984, maxX: 1500, initialDir: 1 },
    { id: 'l2_w2', x: 2040, y: 580, speed: 100, minX: 1900, maxX: 2320, initialDir: -1 },
    // Fixed patrol range so l2_w3 never walks through l2_s1/l2_s2 (2856..2904)
    { id: 'l2_w3', x: 3120, y: 580, speed: 105, minX: 2960, maxX: 3320, initialDir: -1 },
    { id: 'l2_w4', x: 5480, y: 580, speed: 110, minX: 5300, maxX: 5720, initialDir: 1 },
    { id: 'l2_w5', x: 6420, y: 532, speed: 115, minX: 6220, maxX: 6600, initialDir: -1 },
    { id: 'l2_w6', x: 7240, y: 532, speed: 115, minX: 7080, maxX: 7410, initialDir: -1 },
  ],
  spikes: [
    { id: 'l2_s1', x: 2856, y: 624 },
    { id: 'l2_s2', x: 2904, y: 624 },
    { id: 'l2_s3', x: 5808, y: 624 },
    { id: 'l2_s4', x: 5856, y: 624 },
    { id: 'l2_s5', x: 5904, y: 624 },
  ],
  lavaPools: [],
  scenery: [
    { type: 'mushroom_lg', x: 160, y: 624, scale: 1 },
    { type: 'mushroom_sm', x: 310, y: 624 },
    { type: 'tree', x: 780, y: 624, scale: 1.05 },
    { type: 'mushroom_lg', x: 1420, y: 624, scale: 0.9 },
    { type: 'mushroom_sm', x: 1960, y: 624 },
    { type: 'mushroom_lg', x: 2540, y: 624, scale: 1.1 },
    { type: 'tree', x: 3440, y: 576, scale: 0.9 },
    { type: 'mushroom_lg', x: 4510, y: 624, scale: 1 },
    { type: 'mushroom_sm', x: 4890, y: 624 },
    { type: 'mushroom_lg', x: 5380, y: 624, scale: 1.05 },
    { type: 'tree', x: 6280, y: 576, scale: 1 },
    { type: 'mushroom_lg', x: 7980, y: 576, scale: 1.15 },
  ],
};

// ============================================================
// LEVEL 3 — DESERT RUINS (Medium · 8640px)
// Fixed moving platform sweeps + fair pyramid jumps + elevated ruins
// ============================================================
const LEVEL_03: LevelData = {
  id: 3,
  name: 'LEVEL 03: DESERT RUINS',
  shortName: 'Desert Ruins',
  difficulty: 'Medium',
  subtitle: 'Cross crumbling bridges & claim elevated ancient temple rewards',
  theme: 'desert',
  worldWidth: 8640,
  playerStart: { x: 120, y: 560 },
  checkpoint: { x: 4992, y: 624 },
  goal: { x: 8360, y: 576 },
  platforms: [
    // Section 1: Ruin Courtyard & First Crumble Teaching
    { id: 'l3_g1', x: 0, y: 624, width: 960, height: 96, kind: 'ground' },
    { id: 'l3_f1', x: 528, y: 520, width: 144, height: 28, kind: 'floating' },
    { id: 'l3_g2', x: 1296, y: 624, width: 480, height: 96, kind: 'ground' },

    // Section 2: Pyramid Steps & Spike Alcoves
    { id: 'l3_g3', x: 1920, y: 576, width: 384, height: 144, kind: 'ground' },
    { id: 'l3_g4', x: 2400, y: 528, width: 480, height: 192, kind: 'ground' },
    { id: 'l3_f2', x: 2544, y: 424, width: 192, height: 28, kind: 'floating' }, // 104px above l3_g4 (fair normal jump!)

    // Section 3: Crumbling Bridge Crossing + Elevated Super Jump Ruin Shelf
    { id: 'l3_g5', x: 2880, y: 624, width: 480, height: 96, kind: 'ground' },
    { id: 'l3_f_sj', x: 2928, y: 448, width: 144, height: 28, kind: 'floating' }, // Optional Super Jump reward shelf
    { id: 'l3_g6', x: 4032, y: 624, width: 384, height: 96, kind: 'ground' }, // Ends at 4416 for clean mover gap

    // Section 4: Checkpoint Oasis (starts 4680 for clean 24px mover gap)
    { id: 'l3_g7', x: 4680, y: 624, width: 576, height: 96, kind: 'ground' },

    // Section 5: Temple Upper & Lower Gauntlet
    { id: 'l3_g8', x: 5424, y: 624, width: 960, height: 96, kind: 'ground' },
    { id: 'l3_f3', x: 5568, y: 520, width: 144, height: 28, kind: 'floating' },
    { id: 'l3_f4', x: 5808, y: 448, width: 192, height: 28, kind: 'floating' },
    { id: 'l3_f5', x: 6096, y: 448, width: 144, height: 28, kind: 'floating' },

    // Section 6: Final Sand Chasm (Falling + Moving Combo)
    { id: 'l3_g9', x: 6528, y: 576, width: 384, height: 144, kind: 'ground' },
    { id: 'l3_g10', x: 7488, y: 576, width: 432, height: 144, kind: 'ground' },

    // Section 7: Sun Temple Goal
    { id: 'l3_g11', x: 8064, y: 624, width: 576, height: 96, kind: 'ground' },
    { id: 'l3_d1', x: 8160, y: 576, width: 384, height: 48, kind: 'dais' },
  ],
  movingPlatforms: [
    // Fixed sweep boundaries: l3_g6 ends 4416, mover 4440..4656, l3_g7 starts 4680 (24px clear each side!)
    { id: 'l3_m1', x: 4440, y: 560, width: 144, axis: 'x', distance: 72, speed: 95 },
    // Fixed sweep: l3_m2 spans 7200..7452 (36px clear before l3_g10 at 7488!)
    { id: 'l3_m2', x: 7200, y: 540, width: 144, axis: 'x', distance: 108, speed: 110 },
  ],
  fallingPlatforms: [
    { id: 'l3_fp1', x: 1008, y: 576, width: 96 },
    { id: 'l3_fp2', x: 1152, y: 576, width: 96 },
    { id: 'l3_fp3', x: 3432, y: 576, width: 96 },
    { id: 'l3_fp4', x: 3624, y: 536, width: 96 },
    { id: 'l3_fp5', x: 3816, y: 576, width: 96 },
    { id: 'l3_fp6', x: 6960, y: 552, width: 96 },
    { id: 'l3_fp7', x: 7080, y: 540, width: 96 },
  ],
  bounceMushrooms: [],
  coins: [
    ...coinLine('l3_c1', 240, 576, 4),
    ...coinLine('l3_c2', 1020, 520, 2, 144),
    ...coinLine('l3_c3', 2576, 376, 4),
    ...coinLine('l3_c_sj', 2956, 400, 3), // Elevated ruin bonus
    ...coinLine('l3_c4', 3450, 520, 2),
    ...coinLine('l3_c5', 3642, 480, 2),
    ...coinLine('l3_c6', 3834, 520, 2),
    ...coinLine('l3_c7', 5844, 400, 3),
    ...coinLine('l3_c8', 6124, 400, 3),
    ...coinArc('l3_c9', 7060, 460, 160, 45, 3),
    ...coinLine('l3_c10', 8080, 568, 3),
  ],
  powerRocks: [
    { id: 'l3_pr1', x: 520, y: 590 },
    { id: 'l3_pr2', x: 2920, y: 590 },
    { id: 'l3_pr3', x: 5470, y: 590 },
  ],
  boxes: [
    { id: 'l3_b1', x: 1440, y: 472, reward: 'super_orb' },
    { id: 'l3_b2', x: 1584, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l3_b3', x: 3120, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l3_b4', x: 5112, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l3_b5', x: 6672, y: 424, reward: 'coins', coinCount: 4 },
  ],
  walkers: [
    { id: 'l3_w1', x: 640, y: 580, speed: 95, minX: 480, maxX: 920, initialDir: 1 },
    { id: 'l3_w2', x: 2100, y: 532, speed: 105, minX: 1944, maxX: 2270, initialDir: -1 },
    // Fixed patrol range so l3_w3 never walks through l3_s1/l3_s2 (2568..2616)
    { id: 'l3_w3', x: 2760, y: 484, speed: 105, minX: 2670, maxX: 2850, initialDir: -1 },
    { id: 'l3_w4', x: 4200, y: 580, speed: 110, minX: 4056, maxX: 4380, initialDir: -1 },
    { id: 'l3_w5', x: 5640, y: 580, speed: 115, minX: 5448, maxX: 5760, initialDir: 1 },
    { id: 'l3_w6', x: 6160, y: 580, speed: 120, minX: 5980, maxX: 6360, initialDir: -1 },
    { id: 'l3_w7', x: 7680, y: 532, speed: 120, minX: 7512, maxX: 7896, initialDir: -1 },
  ],
  spikes: [
    { id: 'l3_s1', x: 2568, y: 528 },
    { id: 'l3_s2', x: 2616, y: 528 },
    { id: 'l3_s3', x: 5808, y: 624 },
    { id: 'l3_s4', x: 5856, y: 624 },
    { id: 'l3_s5', x: 5904, y: 624 },
    { id: 'l3_s6', x: 6768, y: 576 },
    { id: 'l3_s7', x: 6816, y: 576 },
  ],
  lavaPools: [],
  scenery: [
    { type: 'pillar', x: 180, y: 624, scale: 1 },
    { type: 'ruin', x: 760, y: 624, scale: 1 },
    { type: 'pillar', x: 1380, y: 624, scale: 0.9 },
    { type: 'ruin', x: 2040, y: 576, scale: 0.95 },
    { type: 'pillar', x: 2940, y: 624, scale: 1.05 },
    { type: 'ruin', x: 4160, y: 624, scale: 1 },
    { type: 'pillar', x: 4740, y: 624, scale: 1 },
    { type: 'ruin', x: 5520, y: 624, scale: 1.1 },
    { type: 'pillar', x: 6600, y: 576, scale: 0.95 },
    { type: 'ruin', x: 8460, y: 576, scale: 1.1 },
  ],
};

// ============================================================
// LEVEL 4 — FROZEN MOUNTAINS (Medium-Hard · 9120px)
// Fixed vertical jump heights on ice + Super Jump high crystal route
// ============================================================
const LEVEL_04: LevelData = {
  id: 4,
  name: 'LEVEL 04: FROZEN MOUNTAINS',
  shortName: 'Frozen Mountains',
  difficulty: 'Medium–Hard',
  subtitle: 'Master icy momentum, Super Jump shortcuts & snow-peak lifts',
  theme: 'ice',
  worldWidth: 9120,
  playerStart: { x: 120, y: 560 },
  checkpoint: { x: 4848, y: 624 },
  goal: { x: 8820, y: 576 },
  platforms: [
    // Section 1: Safe Snow Entry -> First Controlled Ice Sheet
    { id: 'l4_g1', x: 0, y: 624, width: 672, height: 96, kind: 'ground', surface: 'normal' },
    { id: 'l4_g2', x: 672, y: 624, width: 720, height: 96, kind: 'ground', surface: 'ice' },
    { id: 'l4_f1', x: 912, y: 520, width: 144, height: 28, kind: 'floating', surface: 'normal' },

    // Section 2: Glacier Ledges & Upper Ice Route
    { id: 'l4_g3', x: 1560, y: 576, width: 336, height: 144, kind: 'ground', surface: 'ice' },
    { id: 'l4_g4', x: 2064, y: 528, width: 336, height: 192, kind: 'ground', surface: 'ice' },
    { id: 'l4_f2', x: 2136, y: 424, width: 192, height: 28, kind: 'floating', surface: 'normal' }, // 104px above l4_g4

    // Section 3: Ice Skaters & Spike Hazards
    { id: 'l4_g5', x: 2568, y: 624, width: 960, height: 96, kind: 'ground', surface: 'ice' },
    { id: 'l4_f3', x: 2880, y: 520, width: 192, height: 28, kind: 'floating', surface: 'normal' },
    { id: 'l4_f4', x: 3264, y: 520, width: 144, height: 28, kind: 'floating', surface: 'normal' },

    // Section 4: Moving Ice Bridges to Checkpoint
    { id: 'l4_g6', x: 4320, y: 624, width: 720, height: 96, kind: 'ground', surface: 'normal' },

    // Section 5: Narrow Snowy Ridge & Falling Ice Bridges
    { id: 'l4_g7', x: 5208, y: 576, width: 288, height: 144, kind: 'ground', surface: 'ice' },
    { id: 'l4_g8', x: 5856, y: 528, width: 288, height: 192, kind: 'ground', surface: 'ice' },
    { id: 'l4_f5', x: 5904, y: 424, width: 192, height: 28, kind: 'floating', surface: 'normal' }, // 104px above l4_g8

    // Section 6: Twin Moving Lift & Final Glacier Sprint
    { id: 'l4_g9', x: 6720, y: 624, width: 864, height: 96, kind: 'ground', surface: 'ice' },
    { id: 'l4_f6', x: 7056, y: 520, width: 192, height: 28, kind: 'floating', surface: 'normal' },
    { id: 'l4_g10', x: 7752, y: 576, width: 480, height: 144, kind: 'ground', surface: 'ice' },
    { id: 'l4_f_sj', x: 7920, y: 400, width: 192, height: 28, kind: 'floating', surface: 'normal' }, // Optional Super Jump crystal ledge

    // Section 7: Summit Goal
    { id: 'l4_g11', x: 8400, y: 624, width: 720, height: 96, kind: 'ground', surface: 'normal' },
    { id: 'l4_d1', x: 8640, y: 576, width: 384, height: 48, kind: 'dais', surface: 'normal' },
  ],
  movingPlatforms: [
    { id: 'l4_m1', x: 3648, y: 576, width: 144, axis: 'x', distance: 168, speed: 115 },
    { id: 'l4_m2', x: 3984, y: 528, width: 144, axis: 'y', distance: 110, speed: 100 },
    { id: 'l4_m3', x: 6288, y: 536, width: 144, axis: 'x', distance: 220, speed: 125 },
  ],
  fallingPlatforms: [
    { id: 'l4_fp1', x: 5592, y: 552, width: 96 },
    { id: 'l4_fp2', x: 5724, y: 540, width: 96 },
  ],
  bounceMushrooms: [],
  coins: [
    ...coinLine('l4_c1', 260, 576, 4),
    ...coinLine('l4_c2', 944, 472, 3),
    ...coinArc('l4_c3', 1476, 540, 120, 55, 3),
    ...coinLine('l4_c4', 2172, 376, 4),
    ...coinLine('l4_c5', 2920, 472, 3),
    ...coinLine('l4_c6', 3292, 472, 3),
    ...coinArc('l4_c7', 3800, 480, 140, 50, 3),
    ...coinLine('l4_c8', 5940, 376, 4),
    ...coinLine('l4_c9', 7092, 472, 3),
    ...coinLine('l4_c_sj', 7948, 352, 3), // Super Jump high crystal reward
    ...coinArc('l4_c10', 8316, 520, 120, 55, 3),
  ],
  powerRocks: [
    { id: 'l4_pr1', x: 1600, y: 542 },
    { id: 'l4_pr2', x: 4420, y: 590 },
    { id: 'l4_pr3', x: 7800, y: 542 },
  ],
  boxes: [
    { id: 'l4_b1', x: 1152, y: 472, reward: 'super_orb' },
    { id: 'l4_b2', x: 1704, y: 424, reward: 'coins', coinCount: 3 },
    { id: 'l4_b3', x: 4656, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l4_b4', x: 6864, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l4_b5', x: 7968, y: 424, reward: 'coins', coinCount: 4 },
  ],
  walkers: [
    { id: 'l4_w1', x: 1020, y: 580, speed: 105, minX: 720, maxX: 1360, initialDir: -1 },
    { id: 'l4_w2', x: 1740, y: 532, speed: 110, minX: 1584, maxX: 1872, initialDir: -1 },
    { id: 'l4_w3', x: 2220, y: 484, speed: 115, minX: 2088, maxX: 2376, initialDir: 1 },
    { id: 'l4_w4', x: 3120, y: 580, speed: 115, minX: 3040, maxX: 3240, initialDir: -1 },
    { id: 'l4_w5', x: 5350, y: 532, speed: 115, minX: 5232, maxX: 5472, initialDir: -1 },
    { id: 'l4_w6', x: 7380, y: 580, speed: 125, minX: 7240, maxX: 7560, initialDir: -1 },
    { id: 'l4_w7', x: 7980, y: 532, speed: 125, minX: 7776, maxX: 8208, initialDir: -1 },
  ],
  spikes: [
    { id: 'l4_s1', x: 2880, y: 624 },
    { id: 'l4_s2', x: 2928, y: 624 },
    { id: 'l4_s3', x: 2976, y: 624 },
    { id: 'l4_s4', x: 3288, y: 624 },
    { id: 'l4_s5', x: 3336, y: 624 },
    { id: 'l4_s6', x: 7080, y: 624 },
    { id: 'l4_s7', x: 7128, y: 624 },
    { id: 'l4_s8', x: 7176, y: 624 },
  ],
  lavaPools: [],
  scenery: [
    { type: 'snow_pine', x: 120, y: 624, scale: 1 },
    { type: 'ice_crystal', x: 480, y: 624 },
    { type: 'snow_pine', x: 780, y: 624, scale: 0.9 },
    { type: 'ice_crystal', x: 1640, y: 576 },
    { type: 'snow_pine', x: 2640, y: 624, scale: 1.05 },
    { type: 'ice_crystal', x: 3440, y: 624 },
    { type: 'snow_pine', x: 4440, y: 624, scale: 1 },
    { type: 'ice_crystal', x: 4960, y: 624 },
    { type: 'snow_pine', x: 6800, y: 624, scale: 1.05 },
    { type: 'ice_crystal', x: 7840, y: 576 },
    { type: 'snow_pine', x: 8960, y: 576, scale: 1.15 },
  ],
};

// ============================================================
// LEVEL 5 — DARK CASTLE + KING THORNBACK BOSS (Hard · 9600px)
// Combines normal jumps, Super Jump perches & tactical Power Rocks
// ============================================================
const LEVEL_05: LevelData = {
  id: 5,
  name: 'LEVEL 05: DARK CASTLE',
  shortName: 'Dark Castle',
  difficulty: 'Hard',
  subtitle: 'Cross the lava vaults and defeat King Thornback!',
  theme: 'castle',
  worldWidth: 9600,
  playerStart: { x: 120, y: 560 },
  checkpoint: { x: 8064, y: 624 },
  boss: {
    name: 'King Thornback',
    x: 9120,
    y: 560,
    arenaMinX: 8420,
    arenaMaxX: 9520,
    maxHealth: 5,
  },
  platforms: [
    // Section 1: Castle Gatehouse
    { id: 'l5_g1', x: 0, y: 624, width: 912, height: 96, kind: 'ground' },
    { id: 'l5_f1', x: 480, y: 520, width: 144, height: 28, kind: 'floating' },
    { id: 'l5_f2', x: 672, y: 440, width: 192, height: 28, kind: 'floating' },

    // Section 2: First Lava Pit & Moving Stone Lift
    { id: 'l5_g2', x: 1440, y: 624, width: 576, height: 96, kind: 'ground' },
    { id: 'l5_g3', x: 2184, y: 576, width: 432, height: 144, kind: 'ground' },

    // Section 3: Dungeon Spike Corridor & Crumbling Lava Bridge
    { id: 'l5_g4', x: 2784, y: 624, width: 864, height: 96, kind: 'ground' },
    { id: 'l5_f3', x: 2976, y: 520, width: 192, height: 28, kind: 'floating' },
    { id: 'l5_f4', x: 3312, y: 448, width: 192, height: 28, kind: 'floating' },

    // Section 4: Mid-Castle Lava Chasm (Falling + Moving)
    { id: 'l5_g5', x: 4224, y: 624, width: 480, height: 96, kind: 'ground' },
    { id: 'l5_g6', x: 5232, y: 576, width: 432, height: 144, kind: 'ground' },

    // Section 5: Fortress Battlements + Super Jump Treasure Balcony
    { id: 'l5_g7', x: 5832, y: 624, width: 960, height: 96, kind: 'ground' },
    { id: 'l5_f5', x: 6048, y: 520, width: 192, height: 28, kind: 'floating' },
    { id: 'l5_f_sj', x: 6264, y: 432, width: 144, height: 28, kind: 'floating' }, // Super Jump treasure balcony
    { id: 'l5_f6', x: 6432, y: 520, width: 192, height: 28, kind: 'floating' },

    // Section 6: Final Pre-Boss Bridge & Checkpoint Sanctuary
    { id: 'l5_g8', x: 7344, y: 624, width: 960, height: 96, kind: 'ground' },

    // Section 7: King Thornback Throne Room Arena (x: 8304..9600)
    { id: 'l5_g9', x: 8304, y: 624, width: 1296, height: 96, kind: 'ground' },
    { id: 'l5_c1', x: 8352, y: 576, width: 48, height: 48, kind: 'curb' },
    { id: 'l5_f7', x: 8592, y: 512, width: 144, height: 28, kind: 'floating' },
    { id: 'l5_f8', x: 9168, y: 512, width: 144, height: 28, kind: 'floating' },
  ],
  movingPlatforms: [
    { id: 'l5_m1', x: 1008, y: 576, width: 144, axis: 'x', distance: 210, speed: 125 },
    { id: 'l5_m2', x: 4752, y: 560, width: 144, axis: 'x', distance: 260, speed: 135 },
    { id: 'l5_m3', x: 6912, y: 560, width: 144, axis: 'x', distance: 220, speed: 135 },
  ],
  fallingPlatforms: [
    { id: 'l5_fp1', x: 3744, y: 576, width: 96 },
    { id: 'l5_fp2', x: 3912, y: 544, width: 96 },
    { id: 'l5_fp3', x: 4080, y: 576, width: 96 },
  ],
  bounceMushrooms: [],
  coins: [
    ...coinLine('l5_c1', 220, 576, 4),
    ...coinLine('l5_c2', 708, 392, 4),
    ...coinArc('l5_c3', 1176, 490, 140, 45, 3),
    ...coinLine('l5_c4', 3012, 472, 3),
    ...coinLine('l5_c5', 3348, 400, 4),
    ...coinLine('l5_c6', 3768, 520, 2, 168),
    ...coinLine('l5_c7', 6084, 472, 3),
    ...coinLine('l5_c_sj', 6292, 384, 3), // Super Jump treasure coins
    ...coinLine('l5_c8', 6468, 472, 3),
    ...coinArc('l5_c9', 7060, 490, 140, 45, 3),
    ...coinLine('l5_c10', 8620, 464, 3),
    ...coinLine('l5_c11', 9196, 464, 3),
  ],
  powerRocks: [
    { id: 'l5_pr1', x: 1500, y: 590 },
    { id: 'l5_pr2', x: 5890, y: 590 },
    { id: 'l5_pr3', x: 8220, y: 590 }, // Tactical pre-boss throwable rock
    { id: 'l5_pr4', x: 9240, y: 472 }, // High perch rock inside arena
  ],
  boxes: [
    { id: 'l5_b1', x: 1680, y: 472, reward: 'super_orb' },
    { id: 'l5_b2', x: 1824, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l5_b3', x: 4416, y: 472, reward: 'coins', coinCount: 3 },
    { id: 'l5_b4', x: 7872, y: 472, reward: 'super_orb' },
    { id: 'l5_b5', x: 8160, y: 472, reward: 'coins', coinCount: 4 },
  ],
  walkers: [
    { id: 'l5_w1', x: 1580, y: 580, speed: 110, minX: 1464, maxX: 1990, initialDir: 1 },
    { id: 'l5_w2', x: 2380, y: 532, speed: 120, minX: 2208, maxX: 2592, initialDir: -1 },
    { id: 'l5_w3', x: 3200, y: 580, speed: 125, minX: 3160, maxX: 3340, initialDir: -1 },
    { id: 'l5_w4', x: 4460, y: 580, speed: 120, minX: 4248, maxX: 4680, initialDir: -1 },
    { id: 'l5_w5', x: 5440, y: 532, speed: 125, minX: 5256, maxX: 5640, initialDir: -1 },
    { id: 'l5_w6', x: 6300, y: 580, speed: 130, minX: 6220, maxX: 6420, initialDir: 1 },
    { id: 'l5_w7', x: 7600, y: 580, speed: 130, minX: 7368, maxX: 7820, initialDir: -1 },
  ],
  spikes: [
    { id: 'l5_s1', x: 2976, y: 624 },
    { id: 'l5_s2', x: 3024, y: 624 },
    { id: 'l5_s3', x: 3072, y: 624 },
    { id: 'l5_s4', x: 3384, y: 624 },
    { id: 'l5_s5', x: 3432, y: 624 },
    { id: 'l5_s6', x: 6072, y: 624 },
    { id: 'l5_s7', x: 6120, y: 624 },
    { id: 'l5_s8', x: 6456, y: 624 },
    { id: 'l5_s9', x: 6504, y: 624 },
  ],
  lavaPools: [
    { id: 'l5_lv1', x: 912, y: 684, width: 528 },
    { id: 'l5_lv2', x: 3648, y: 684, width: 576 },
    { id: 'l5_lv3', x: 4704, y: 684, width: 528 },
    { id: 'l5_lv4', x: 6792, y: 684, width: 552 },
  ],
  scenery: [
    { type: 'torch', x: 160, y: 520 },
    { type: 'castle_arch', x: 380, y: 624 },
    { type: 'torch', x: 760, y: 520 },
    { type: 'torch', x: 1560, y: 520 },
    { type: 'castle_arch', x: 2400, y: 576 },
    { type: 'torch', x: 2880, y: 520 },
    { type: 'torch', x: 4340, y: 520 },
    { type: 'castle_arch', x: 5440, y: 576 },
    { type: 'torch', x: 5940, y: 520 },
    { type: 'torch', x: 7480, y: 520 },
    { type: 'torch', x: 8000, y: 520 },
    { type: 'castle_arch', x: 8660, y: 624 },
    { type: 'torch', x: 8920, y: 520 },
    { type: 'castle_arch', x: 9240, y: 624 },
    { type: 'torch', x: 9420, y: 520 },
  ],
};

export const ALL_LEVELS: LevelData[] = [
  LEVEL_01,
  LEVEL_02,
  LEVEL_03,
  LEVEL_04,
  LEVEL_05,
];

export function getLevelById(id: number): LevelData {
  return ALL_LEVELS.find((lvl) => lvl.id === id) ?? ALL_LEVELS[0];
}

export function getTotalCoinsInLevel(level: LevelData): number {
  const boxCoins = level.boxes.reduce(
    (sum, box) => sum + (box.reward === 'coins' ? (box.coinCount ?? 3) : 0),
    0
  );
  return level.coins.length + boxCoins;
}
