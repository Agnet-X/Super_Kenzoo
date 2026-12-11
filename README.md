# Super Kenzoo

**Super Kenzoo** is a 5-level 2D side-scrolling platformer built with **Phaser 3**, **TypeScript**, and **Vite**, featuring snappy arcade movement physics, five distinct themed worlds, interactive platforming mechanics, persistent progression via `localStorage`, and a multi-phase boss battle.

---

## Installation & Running Locally

```bash
npm install
npm run dev
```

Open the local development URL printed in your terminal (default `http://localhost:3000`).

### Production Build & Type Check

```bash
npx tsc --noEmit
npm run build
```

---

## Controls

| Action | Keys |
| :--- | :--- |
| Move Left | `A` or `Left Arrow` |
| Move Right | `D` or `Right Arrow` |
| Normal Jump (Hold for higher jump) | `Space`, `W`, or `Up Arrow` |
| Super Jump (2s cooldown) | `Q` |
| Throw Power Rock (When carried) | `E` |
| Pause / Resume | `ESC` or `P` |
| Restart Current Level | `R` |

---

## 5 Playable Levels

1. **Level 01: Green Hills** (*Easy*) — Grass platforms, coin trails, Walker patrols, Question Boxes, a Super Orb, Power Rocks, Checkpoint, and Goal Flag.
2. **Level 02: Mushroom Forest** (*Easy–Medium*) — Purple-and-green woodland featuring **Bounce Mushrooms** for super-high canopy leaps, **Moving Platforms**, and optional Super Jump high coin routes.
3. **Level 03: Desert Ruins** (*Medium*) — Sandstone temples with **Falling Platforms** (with 650ms jitter warning before crumbling), wider canyon gaps, spike traps, and multi-tier ruins.
4. **Level 04: Frozen Mountains** (*Medium–Hard*) — Falling snow particles, **Slippery Ice Surfaces** with momentum carry, vertical lifts, and elevated crystal perches.
5. **Level 05: Dark Castle** (*Hard*) — Rising embers, flickering torches, **Lava Pools**, crumbling stone bridges, strategic Power Rocks, and a final boss arena against **King Thornback** (5 HP).

---

## V3 Gameplay Refinement, Physics & Abilities

- **Centralized Player Movement Controller**:
  - Single-source-of-truth horizontal & vertical velocity resolution (`PlayerController`) with instant turnaround snap, crisp ground deceleration, `TILE_BIAS = 40` anti-tunneling, clamped frame deltas (`<= 50ms`), and reliable moving-platform ride grounding.
  - Preserves variable jump height (`JUMP_VELOCITY = -590`, `GRAVITY_Y = 1450`), `120ms` coyote time, and `140ms` jump buffering.
- **Super Jump (`Q`)**:
  - Grounded-only high launch (`-760 px/s`, ~`1.65x` normal jump height) with a `2.0s` HUD-tracked cooldown, burst particles, subtle camera shake, and full horizontal air control. Unlocks optional elevated bonus coin shelves across all 5 levels.
- **Collectible Power Rocks (`E`)**:
  - Carry up to 1 Power Rock at a time (displayed beside Kenzoo and in the HUD weapon slot). Press `E` to throw a spinning parabolic projectile that defeats Walkers in 1 hit and damages **King Thornback** (1 HP, respecting boss invulnerability frames) without interrupting movement or jumping.
- **Level Physics Validator (`LevelValidator.ts`)**:
  - Automated validation across all 5 levels verifying reachable mandatory gaps, landing clearances, moving-platform sweep safety, walker-vs-spike separation, and safe spawn/checkpoint placement.
- **Level Select & Progression**: Unlock levels sequentially (`1 → 5`), track best coin scores per level, and reset progress cleanly from the Level Select screen (`localStorage` key `super_kenzoo_save_v2`).

---

## Project Structure

```text
src/
  assets/
    TextureGenerator.ts     # Core sprites, Kenzoo 14-frame sheets, Power Rock & animations
    ThemeTextures.ts        # Biome terrains (incl. Ice), backgrounds, boss & props
  entities/
    BossEnemy.ts            # Level 5 King Thornback multi-phase boss (stomp & rock damage)
    BounceMushroom.ts       # Spring mushroom launch pads
    Checkpoint.ts           # Mid-level respawn signpost
    Coin.ts                 # Spinning collectible gold coin
    FallingPlatform.ts      # Crumbling bridge platforms with warning & respawn
    GoalFlag.ts             # End-of-level victory flag (Levels 1–4)
    InteractiveBox.ts       # Single-use question boxes (coins / Super Orb)
    MovingPlatform.ts       # Horizontal & vertical moving platforms with player carry
    Player.ts               # Kenzoo entity, carried rock visual, health & animations
    PowerRockPickup.ts      # Collectible Power Rock weapon pickup
    PowerRockProjectile.ts  # Spinning parabolic thrown rock projectile
    PowerUp.ts              # Super Orb power-up
    SpikeTrap.ts            # Stationary spike hazard
    WalkerEnemy.ts          # Ground patrolling enemy with edge/wall reversal
  game/
    Constants.ts            # Tuned V3 physics, weapon physics, theme configs & interfaces
    GameConfig.ts           # Phaser 3 1280x720 Scale.FIT configuration
    LevelDefinitions.ts     # Audited & fixed layouts for Levels 1 through 5
    LevelValidator.ts       # Automated 10-point level physics & fairness validator
  scenes/
    BootScene.ts
    PreloadScene.ts
    MenuScene.ts
    LevelSelectScene.ts     # 5-card biome selector with lock/clear/best coins
    LevelScene.ts           # Dynamic multi-level gameplay scene
    GameOverScene.ts
    VictoryScene.ts         # Level clear & Adventure Complete screen
  systems/
    AudioManager.ts         # Web Audio synthesized SFX (jump, super jump, throw, impacts)
    CameraController.ts     # Responsive horizontal camera with look-ahead & shakes
    CheckpointManager.ts    # Session progress & respawn state
    CollisionSystem.ts      # Arcade Physics collisions, rock hits & platform carry
    ParticleManager.ts      # Dust, super jump bursts, rock trails, sparkles & confetti
    PlayerController.ts     # Centralized velocity, Super Jump, throw & ice physics
    PlayerStateMachine.ts   # IDLE, RUN, JUMP, SUPER_JUMP, FALL, HURT, DEAD, VICTORY
    ProgressionManager.ts   # localStorage persistence for unlocked/cleared levels
  ui/
    GameScreens.ts          # Tactile button & modal panel helpers
    HUD.ts                  # Level badge, coins, HP, Super Jump bar, Rock slot & Boss HP
    PauseMenu.ts            # Resume, Restart, Level Select & Main Menu overlay
  App.tsx                   # Responsive Phaser container & scroll-key guard
  index.css                 # Full-viewport centered game frame
  main.tsx                  # Entry point
```
