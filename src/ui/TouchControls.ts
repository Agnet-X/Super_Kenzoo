import Phaser from 'phaser';
import { PLAYER_PHYSICS, TEXTURE_KEYS } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { VirtualInputState } from '../systems/PlayerController';

type TouchActionKey = keyof VirtualInputState;

interface TouchButtonSpec {
  action: TouchActionKey;
  x: number;
  y: number;
  radius: number;
  hitRadius: number;
  baseColor: number;
  activeColor: number;
  borderColor: number;
}

interface TouchButtonVisual {
  spec: TouchButtonSpec;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Graphics;
  cooldownArc?: Phaser.GameObjects.Graphics;
  subLabel?: Phaser.GameObjects.Text;
  iconSprite?: Phaser.GameObjects.Image;
  isActive: boolean;
}

export class TouchControls {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private buttons: TouchButtonVisual[] = [];
  private trackedPointers = new Map<number, { x: number; y: number }>();

  private touchEnabled = false;
  private gameplayActive = true;
  private superJumpCooldownMs = 0;
  private hasRock = false;

  private readonly state: VirtualInputState = {
    left: false,
    right: false,
    jump: false,
    superJump: false,
    throwRock: false,
  };

  private onPointerDown?: (pointer: Phaser.Input.Pointer) => void;
  private onPointerMove?: (pointer: Phaser.Input.Pointer) => void;
  private onPointerUp?: (pointer: Phaser.Input.Pointer) => void;
  private onGameOut?: () => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(105);

    this.buildButtons();

    this.touchEnabled = this.detectTouchDevice();
    this.syncVisibility();

    this.onPointerDown = (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch && !this.touchEnabled) {
        this.touchEnabled = true;
        this.syncVisibility();
      }
      if (!this.touchEnabled || !this.gameplayActive) return;

      AudioManager.unlock();
      this.trackedPointers.set(pointer.id, { x: pointer.x, y: pointer.y });
      this.recomputeButtons();
    };

    this.onPointerMove = (pointer: Phaser.Input.Pointer) => {
      if (!this.touchEnabled || !this.gameplayActive) return;
      if (!pointer.isDown) {
        if (this.trackedPointers.delete(pointer.id)) {
          this.recomputeButtons();
        }
        return;
      }
      if (pointer.wasTouch || this.trackedPointers.has(pointer.id)) {
        this.trackedPointers.set(pointer.id, { x: pointer.x, y: pointer.y });
        this.recomputeButtons();
      }
    };

    this.onPointerUp = (pointer: Phaser.Input.Pointer) => {
      if (this.trackedPointers.delete(pointer.id)) {
        this.recomputeButtons();
      }
    };

    this.onGameOut = () => {
      this.resetState();
    };

    scene.input.on('pointerdown', this.onPointerDown);
    scene.input.on('pointermove', this.onPointerMove);
    scene.input.on('pointerup', this.onPointerUp);
    scene.input.on('pointerupoutside', this.onPointerUp);
    scene.input.on('gameout', this.onGameOut);
  }

  private detectTouchDevice(): boolean {
    if (this.scene.sys.game.device.input.touch) return true;
    if (typeof window === 'undefined') return false;
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches
    );
  }

  private buildButtons(): void {
    const specs: TouchButtonSpec[] = [
      {
        action: 'left',
        x: 92,
        y: 616,
        radius: 50,
        hitRadius: 64,
        baseColor: 0x0f172a,
        activeColor: 0x334155,
        borderColor: 0x94a3b8,
      },
      {
        action: 'right',
        x: 224,
        y: 616,
        radius: 50,
        hitRadius: 64,
        baseColor: 0x0f172a,
        activeColor: 0x334155,
        borderColor: 0x94a3b8,
      },
      {
        action: 'jump',
        x: 1176,
        y: 614,
        radius: 56,
        hitRadius: 68,
        baseColor: 0x15803d,
        activeColor: 0x22c55e,
        borderColor: 0x86efac,
      },
      {
        action: 'superJump',
        x: 1044,
        y: 630,
        radius: 46,
        hitRadius: 58,
        baseColor: 0x0369a1,
        activeColor: 0x38bdf8,
        borderColor: 0x7dd3fc,
      },
      {
        action: 'throwRock',
        x: 1168,
        y: 488,
        radius: 42,
        hitRadius: 54,
        baseColor: 0x9a3412,
        activeColor: 0xf97316,
        borderColor: 0xfdba74,
      },
    ];

    for (const spec of specs) {
      const btnContainer = this.scene.add.container(spec.x, spec.y);
      const ring = this.scene.add.graphics();
      btnContainer.add(ring);

      let cooldownArc: Phaser.GameObjects.Graphics | undefined;
      let subLabel: Phaser.GameObjects.Text | undefined;
      let iconSprite: Phaser.GameObjects.Image | undefined;

      if (spec.action === 'left' || spec.action === 'right') {
        const dir = spec.action === 'left' ? -1 : 1;
        const arrow = this.scene.add.graphics();
        arrow.fillStyle(0xf8fafc, 0.95);
        arrow.fillTriangle(
          dir * 16,
          0,
          -dir * 12,
          -18,
          -dir * 12,
          18
        );
        btnContainer.add(arrow);
      } else if (spec.action === 'jump') {
        const arrow = this.scene.add.graphics();
        arrow.fillStyle(0xffffff, 0.96);
        arrow.fillTriangle(0, -24, -15, -4, 15, -4);
        arrow.fillRect(-6, -5, 12, 14);
        const lbl = this.scene.add
          .text(0, 22, 'JUMP', {
            fontFamily: 'Outfit, sans-serif',
            fontSize: '14px',
            fontStyle: '800',
            color: '#FFFFFF',
          })
          .setOrigin(0.5);
        btnContainer.add([arrow, lbl]);
      } else if (spec.action === 'superJump') {
        cooldownArc = this.scene.add.graphics();
        const keyLbl = this.scene.add
          .text(0, -9, 'SUPER', {
            fontFamily: 'Outfit, sans-serif',
            fontSize: '13px',
            fontStyle: '800',
            color: '#F8FAFC',
          })
          .setOrigin(0.5);
        subLabel = this.scene.add
          .text(0, 11, 'READY', {
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '12px',
            fontStyle: '800',
            color: '#BAE6FD',
          })
          .setOrigin(0.5);
        btnContainer.add([cooldownArc, keyLbl, subLabel]);
      } else if (spec.action === 'throwRock') {
        iconSprite = this.scene.add.image(0, -10, TEXTURE_KEYS.POWER_ROCK).setScale(1.05);
        subLabel = this.scene.add
          .text(0, 15, 'ROCK', {
            fontFamily: 'Outfit, sans-serif',
            fontSize: '12px',
            fontStyle: '800',
            color: '#FFEDD5',
          })
          .setOrigin(0.5);
        btnContainer.add([iconSprite, subLabel]);
      }

      const visual: TouchButtonVisual = {
        spec,
        container: btnContainer,
        ring,
        cooldownArc,
        subLabel,
        iconSprite,
        isActive: false,
      };
      this.drawButtonRing(visual);
      this.buttons.push(visual);
      this.container.add(btnContainer);
    }

    this.refreshAbilityVisuals();
  }

  private drawButtonRing(btn: TouchButtonVisual): void {
    const { spec, ring, isActive } = btn;
    const r = spec.radius;

    ring.clear();
    ring.fillStyle(isActive ? spec.activeColor : spec.baseColor, isActive ? 0.92 : 0.66);
    ring.fillCircle(0, 0, r);
    ring.lineStyle(isActive ? 3.5 : 2.5, isActive ? 0xffffff : spec.borderColor, isActive ? 1 : 0.85);
    ring.strokeCircle(0, 0, r);

    btn.container.setScale(isActive ? 0.94 : 1);
  }

  private recomputeButtons(): void {
    // Prune stale pointers that are no longer down
    for (const [id] of this.trackedPointers) {
      const pointer = this.scene.input.manager.pointers.find((p) => p.id === id);
      if (pointer && !pointer.isDown) {
        this.trackedPointers.delete(id);
      }
    }

    const nextState: VirtualInputState = {
      left: false,
      right: false,
      jump: false,
      superJump: false,
      throwRock: false,
    };

    for (const pos of this.trackedPointers.values()) {
      for (const btn of this.buttons) {
        const dx = pos.x - btn.spec.x;
        const dy = pos.y - btn.spec.y;
        if (dx * dx + dy * dy <= btn.spec.hitRadius * btn.spec.hitRadius) {
          nextState[btn.spec.action] = true;
        }
      }
    }

    this.state.left = nextState.left;
    this.state.right = nextState.right;
    this.state.jump = nextState.jump;
    this.state.superJump = nextState.superJump;
    this.state.throwRock = nextState.throwRock;

    for (const btn of this.buttons) {
      const active = this.state[btn.spec.action];
      if (active !== btn.isActive) {
        btn.isActive = active;
        this.drawButtonRing(btn);
      }
    }
  }

  public updateSuperJumpCooldown(cooldownRemainingMs: number): void {
    this.superJumpCooldownMs = cooldownRemainingMs;
    this.refreshAbilityVisuals();
  }

  public updatePowerRock(hasRock: boolean): void {
    this.hasRock = hasRock;
    this.refreshAbilityVisuals();
  }

  private refreshAbilityVisuals(): void {
    const sjBtn = this.buttons.find((b) => b.spec.action === 'superJump');
    if (sjBtn && sjBtn.cooldownArc && sjBtn.subLabel) {
      const ready = this.superJumpCooldownMs <= 0;
      const ratio = Phaser.Math.Clamp(
        1 - this.superJumpCooldownMs / PLAYER_PHYSICS.SUPER_JUMP_COOLDOWN_MS,
        0,
        1
      );
      sjBtn.cooldownArc.clear();
      if (!ready) {
        sjBtn.cooldownArc.lineStyle(4, 0xfbbf24, 0.95);
        sjBtn.cooldownArc.beginPath();
        sjBtn.cooldownArc.arc(
          0,
          0,
          sjBtn.spec.radius - 5,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * ratio,
          false
        );
        sjBtn.cooldownArc.strokePath();
        sjBtn.subLabel.setText(`${(this.superJumpCooldownMs / 1000).toFixed(1)}s`);
        sjBtn.subLabel.setColor('#FDE047');
        sjBtn.container.setAlpha(0.75);
      } else {
        sjBtn.subLabel.setText('Q · READY');
        sjBtn.subLabel.setColor('#BAE6FD');
        sjBtn.container.setAlpha(1);
      }
    }

    const rockBtn = this.buttons.find((b) => b.spec.action === 'throwRock');
    if (rockBtn && rockBtn.subLabel) {
      if (this.hasRock) {
        rockBtn.container.setAlpha(1);
        rockBtn.subLabel.setText('THROW');
        rockBtn.subLabel.setColor('#FFFFFF');
      } else {
        rockBtn.container.setAlpha(0.38);
        rockBtn.subLabel.setText('EMPTY');
        rockBtn.subLabel.setColor('#CBD5E1');
      }
    }
  }

  public setGameplayActive(active: boolean): void {
    this.gameplayActive = active;
    if (!active) {
      this.resetState();
    }
    this.syncVisibility();
  }

  private syncVisibility(): void {
    this.container.setVisible(this.touchEnabled && this.gameplayActive);
  }

  public resetState(): void {
    this.trackedPointers.clear();
    this.state.left = false;
    this.state.right = false;
    this.state.jump = false;
    this.state.superJump = false;
    this.state.throwRock = false;

    for (const btn of this.buttons) {
      if (btn.isActive) {
        btn.isActive = false;
        this.drawButtonRing(btn);
      }
    }
  }

  public getInputState(): VirtualInputState {
    return this.state;
  }

  public destroy(): void {
    if (this.onPointerDown) this.scene.input.off('pointerdown', this.onPointerDown);
    if (this.onPointerMove) this.scene.input.off('pointermove', this.onPointerMove);
    if (this.onPointerUp) {
      this.scene.input.off('pointerup', this.onPointerUp);
      this.scene.input.off('pointerupoutside', this.onPointerUp);
    }
    if (this.onGameOut) this.scene.input.off('gameout', this.onGameOut);

    this.resetState();
    if (this.container?.scene) {
      this.container.destroy(true);
    }
  }
}
