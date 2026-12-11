export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const WORLD_HEIGHT = 720;
export const TILE_SIZE = 48;

export type LevelThemeId = 'hills' | 'forest' | 'desert' | 'ice' | 'castle';

export enum PlayerState {
  IDLE = 'IDLE',
  RUN = 'RUN',
  JUMP = 'JUMP',
  SUPER_JUMP = 'SUPER_JUMP',
  FALL = 'FALL',
  HURT = 'HURT',
  DEAD = 'DEAD',
  VICTORY = 'VICTORY',
}

export enum PowerState {
  NORMAL = 'NORMAL',
  POWERED = 'POWERED',
}

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  MENU: 'MenuScene',
  LEVEL_SELECT: 'LevelSelectScene',
  LEVEL: 'LevelScene',
  GAME_OVER: 'GameOverScene',
  VICTORY: 'VictoryScene',
} as const;

export const TEXTURE_KEYS = {
  KENZOO_NORMAL: 'kenzoo_normal',
  KENZOO_POWERED: 'kenzoo_powered',
  WALKER: 'walker',
  BOSS_THORNBACK: 'boss_thornback',
  SPIKE_TRAP: 'spike_trap',
  COIN: 'coin',
  SUPER_ORB: 'super_orb',
  POWER_ROCK: 'power_rock',
  INTERACTIVE_BOX: 'interactive_box',
  MOVING_PLATFORM: 'moving_platform',
  FALLING_PLATFORM: 'falling_platform',
  BOUNCE_MUSHROOM: 'bounce_mushroom',
  LAVA_POOL: 'lava_pool',
  TORCH: 'torch',

  TERRAIN_HILLS: 'terrain_hills',
  TERRAIN_FOREST: 'terrain_forest',
  TERRAIN_DESERT: 'terrain_desert',
  TERRAIN_ICE: 'terrain_ice',
  TERRAIN_CASTLE: 'terrain_castle',

  CHECKPOINT: 'checkpoint',
  GOAL_FLAG: 'goal_flag',

  BG_MOUNTAINS_HILLS: 'bg_mountains_hills',
  BG_HILLS_HILLS: 'bg_hills_hills',
  BG_MOUNTAINS_FOREST: 'bg_mountains_forest',
  BG_HILLS_FOREST: 'bg_hills_forest',
  BG_MOUNTAINS_DESERT: 'bg_mountains_desert',
  BG_HILLS_DESERT: 'bg_hills_desert',
  BG_MOUNTAINS_ICE: 'bg_mountains_ice',
  BG_HILLS_ICE: 'bg_hills_ice',
  BG_MOUNTAINS_CASTLE: 'bg_mountains_castle',
  BG_HILLS_CASTLE: 'bg_hills_castle',

  CLOUD_LG: 'cloud_lg',
  CLOUD_SM: 'cloud_sm',
  TREE_ROUND: 'tree_round',
  BUSH: 'bush',
  FLOWER_PATCH: 'flower_patch',
  MUSHROOM_PROP_LG: 'mushroom_prop_lg',
  MUSHROOM_PROP_SM: 'mushroom_prop_sm',
  DESERT_PILLAR: 'desert_pillar',
  DESERT_RUIN: 'desert_ruin',
  SNOW_PINE: 'snow_pine',
  ICE_CRYSTAL: 'ice_crystal',
  CASTLE_ARCH: 'castle_arch',

  PARTICLE_DUST: 'particle_dust',
  PARTICLE_SPARKLE: 'particle_sparkle',
  PARTICLE_CONFETTI: 'particle_confetti',
  PARTICLE_SNOW: 'particle_snow',
  PARTICLE_EMBER: 'particle_ember',
  PARTICLE_SUPER_JUMP: 'particle_super_jump',
  PARTICLE_ROCK_TRAIL: 'particle_rock_trail',
} as const;

export const ANIM_KEYS = {
  KENZOO_NORMAL_IDLE: 'kenzoo-normal-idle',
  KENZOO_NORMAL_RUN: 'kenzoo-normal-run',
  KENZOO_NORMAL_JUMP: 'kenzoo-normal-jump',
  KENZOO_NORMAL_SUPER_JUMP: 'kenzoo-normal-super-jump',
  KENZOO_NORMAL_THROW: 'kenzoo-normal-throw',
  KENZOO_NORMAL_FALL: 'kenzoo-normal-fall',
  KENZOO_NORMAL_HURT: 'kenzoo-normal-hurt',
  KENZOO_NORMAL_DEAD: 'kenzoo-normal-dead',
  KENZOO_NORMAL_VICTORY: 'kenzoo-normal-victory',

  KENZOO_POWERED_IDLE: 'kenzoo-powered-idle',
  KENZOO_POWERED_RUN: 'kenzoo-powered-run',
  KENZOO_POWERED_JUMP: 'kenzoo-powered-jump',
  KENZOO_POWERED_SUPER_JUMP: 'kenzoo-powered-super-jump',
  KENZOO_POWERED_THROW: 'kenzoo-powered-throw',
  KENZOO_POWERED_FALL: 'kenzoo-powered-fall',
  KENZOO_POWERED_HURT: 'kenzoo-powered-hurt',
  KENZOO_POWERED_DEAD: 'kenzoo-powered-dead',
  KENZOO_POWERED_VICTORY: 'kenzoo-powered-victory',

  WALKER_WALK: 'walker-walk',
  WALKER_SQUASH: 'walker-squash',
  BOSS_PATROL: 'boss-patrol',
  BOSS_TELEGRAPH: 'boss-telegraph',
  BOSS_HURT: 'boss-hurt',
  BOSS_DEAD: 'boss-dead',
  COIN_SPIN: 'coin-spin',
  SUPER_ORB_PULSE: 'super-orb-pulse',
  GOAL_FLAG_WAVE: 'goal-flag-wave',
  TORCH_FLICKER: 'torch-flicker',
  LAVA_WAVE: 'lava-wave',
} as const;

export const PLAYER_PHYSICS = {
  MAX_SPEED_X: 315,
  GROUND_ACCEL: 2900,
  GROUND_DECEL: 3200,
  ICE_ACCEL: 1150,
  ICE_DECEL: 520,
  AIR_ACCEL: 2050,
  AIR_DECEL: 950,
  MAX_FALL_SPEED: 740,
  GRAVITY_Y: 1450,
  FALL_GRAVITY_MULTIPLIER: 1.38,
  JUMP_VELOCITY: -590,
  SUPER_JUMP_VELOCITY: -760,
  SUPER_JUMP_COOLDOWN_MS: 2000,
  MUSHROOM_BOUNCE_VELOCITY: -790,
  JUMP_CUT_MULTIPLIER: 0.48,
  COYOTE_TIME_MS: 120,
  JUMP_BUFFER_MS: 140,
  STOMP_BOUNCE_VELOCITY: -430,
  BOSS_STOMP_BOUNCE_VELOCITY: -520,
  HURT_KNOCKBACK_X: 230,
  HURT_KNOCKBACK_Y: -280,
  INVULN_DURATION_MS: 1000,
  HURT_STUN_MS: 220,
  PIT_DEATH_Y: 775,
} as const;

export const POWER_ROCK_PHYSICS = {
  SPEED_X: 430,
  INITIAL_VY: -180,
  GRAVITY_Y: 650,
  LIFETIME_MS: 2000,
  SPIN_DEG_PER_SEC: 540,
} as const;

export const PLAYER_HITBOX = {
  NORMAL: { width: 28, height: 42, offsetX: 10, offsetY: 13 },
  POWERED: { width: 32, height: 50, offsetX: 12, offsetY: 13 },
} as const;

export const GAME_COLORS = {
  OUTLINE: '#1B2230',
  GRASS_LIGHT: '#70E000',
  GRASS_MID: '#38B000',
  GRASS_DARK: '#007200',
  SOIL_LIGHT: '#A46B39',
  SOIL_MID: '#8D5524',
  SOIL_DARK: '#6B3E18',
  GOLD: '#FACC15',
  DANGER: '#EF4444',
  UI_DARK: '#0F172A',
  UI_PANEL: '#1E293B',
  UI_CREAM: '#F8FAFC',
} as const;

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  kind: 'ground' | 'floating' | 'dais' | 'curb';
  surface?: 'normal' | 'ice';
}

export interface MovingPlatformDef {
  id: string;
  x: number;
  y: number;
  width: number;
  axis: 'x' | 'y';
  distance: number;
  speed: number;
}

export interface FallingPlatformDef {
  id: string;
  x: number;
  y: number;
  width: number;
}

export interface BounceMushroomDef {
  id: string;
  x: number;
  y: number; // Bottom Y on ground
}

export interface CoinDef {
  id: string;
  x: number;
  y: number;
}

export interface PowerRockDef {
  id: string;
  x: number;
  y: number;
}

export interface BoxDef {
  id: string;
  x: number;
  y: number;
  reward: 'coins' | 'super_orb';
  coinCount?: number;
}

export interface WalkerDef {
  id: string;
  x: number;
  y: number;
  speed: number;
  minX: number;
  maxX: number;
  initialDir: 1 | -1;
}

export interface SpikeDef {
  id: string;
  x: number;
  y: number; // Bottom-center resting Y on platform
}

export interface LavaDef {
  id: string;
  x: number;
  y: number;
  width: number;
}

export interface SceneryDef {
  type:
    | 'tree'
    | 'bush'
    | 'flower'
    | 'mushroom_lg'
    | 'mushroom_sm'
    | 'pillar'
    | 'ruin'
    | 'snow_pine'
    | 'ice_crystal'
    | 'castle_arch'
    | 'torch';
  x: number;
  y: number;
  scale?: number;
}

export interface BossDef {
  name: string;
  x: number;
  y: number;
  arenaMinX: number;
  arenaMaxX: number;
  maxHealth: number;
}

export interface LevelThemeConfig {
  id: LevelThemeId;
  skyTop: number;
  skyBottom: number;
  accentHex: string;
  accentNum: number;
  terrainKey: string;
  mountainsKey: string;
  hillsKey: string;
  hasClouds: boolean;
  weatherParticle?: 'snow' | 'ember';
}

export interface LevelData {
  id: number;
  name: string;
  shortName: string;
  difficulty: 'Easy' | 'Easy–Medium' | 'Medium' | 'Medium–Hard' | 'Hard';
  subtitle: string;
  theme: LevelThemeId;
  worldWidth: number;
  playerStart: { x: number; y: number };
  checkpoint: { x: number; y: number };
  goal?: { x: number; y: number };
  boss?: BossDef;
  platforms: PlatformDef[];
  movingPlatforms: MovingPlatformDef[];
  fallingPlatforms: FallingPlatformDef[];
  bounceMushrooms: BounceMushroomDef[];
  coins: CoinDef[];
  powerRocks?: PowerRockDef[];
  boxes: BoxDef[];
  walkers: WalkerDef[];
  spikes: SpikeDef[];
  lavaPools: LavaDef[];
  scenery: SceneryDef[];
}

export const LEVEL_THEMES: Record<LevelThemeId, LevelThemeConfig> = {
  hills: {
    id: 'hills',
    skyTop: 0x38bdf8,
    skyBottom: 0xbae6fd,
    accentHex: '#22C55E',
    accentNum: 0x22c55e,
    terrainKey: TEXTURE_KEYS.TERRAIN_HILLS,
    mountainsKey: TEXTURE_KEYS.BG_MOUNTAINS_HILLS,
    hillsKey: TEXTURE_KEYS.BG_HILLS_HILLS,
    hasClouds: true,
  },
  forest: {
    id: 'forest',
    skyTop: 0x4c1d95,
    skyBottom: 0xa78bfa,
    accentHex: '#C084FC',
    accentNum: 0xc084fc,
    terrainKey: TEXTURE_KEYS.TERRAIN_FOREST,
    mountainsKey: TEXTURE_KEYS.BG_MOUNTAINS_FOREST,
    hillsKey: TEXTURE_KEYS.BG_HILLS_FOREST,
    hasClouds: true,
  },
  desert: {
    id: 'desert',
    skyTop: 0xea580c,
    skyBottom: 0xfde68a,
    accentHex: '#F59E0B',
    accentNum: 0xf59e0b,
    terrainKey: TEXTURE_KEYS.TERRAIN_DESERT,
    mountainsKey: TEXTURE_KEYS.BG_MOUNTAINS_DESERT,
    hillsKey: TEXTURE_KEYS.BG_HILLS_DESERT,
    hasClouds: true,
  },
  ice: {
    id: 'ice',
    skyTop: 0x0284c7,
    skyBottom: 0xe0f2fe,
    accentHex: '#38BDF8',
    accentNum: 0x38bdf8,
    terrainKey: TEXTURE_KEYS.TERRAIN_ICE,
    mountainsKey: TEXTURE_KEYS.BG_MOUNTAINS_ICE,
    hillsKey: TEXTURE_KEYS.BG_HILLS_ICE,
    hasClouds: true,
    weatherParticle: 'snow',
  },
  castle: {
    id: 'castle',
    skyTop: 0x1e1b4b,
    skyBottom: 0x7f1d1d,
    accentHex: '#F87171',
    accentNum: 0xf87171,
    terrainKey: TEXTURE_KEYS.TERRAIN_CASTLE,
    mountainsKey: TEXTURE_KEYS.BG_MOUNTAINS_CASTLE,
    hillsKey: TEXTURE_KEYS.BG_HILLS_CASTLE,
    hasClouds: false,
    weatherParticle: 'ember',
  },
};
