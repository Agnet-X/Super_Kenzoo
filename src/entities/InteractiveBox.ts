import Phaser from 'phaser';
import { BoxDef, TEXTURE_KEYS } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';
import { ParticleManager } from '../systems/ParticleManager';

export interface BoxActivationCallbacks {
  onCoinsAwarded: (count: number, boxId: string) => void;
  onSpawnPowerUp: (x: number, y: number, boxId: string) => void;
}

export class InteractiveBox extends Phaser.Physics.Arcade.Sprite {
  public readonly boxDef: BoxDef;
  private activated = false;
  private particles: ParticleManager;
  private callbacks: BoxActivationCallbacks;
  private baseY: number;

  constructor(
    scene: Phaser.Scene,
    def: BoxDef,
    alreadyActivated: boolean,
    particles: ParticleManager,
    callbacks: BoxActivationCallbacks
  ) {
    super(scene, def.x + 24, def.y + 24, TEXTURE_KEYS.INTERACTIVE_BOX, alreadyActivated ? 1 : 0);
    this.boxDef = def;
    this.baseY = def.y + 24;
    this.activated = alreadyActivated;
    this.particles = particles;
    this.callbacks = callbacks;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);

    this.setDepth(8);
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(48, 48);
    body.updateFromGameObject();
  }

  public isActivated(): boolean {
    return this.activated;
  }

  public hitFromBelow(): boolean {
    if (this.activated) return false;
    this.activated = true;
    this.setFrame(1);

    AudioManager.playBoxHit();

    // Quick vertical bump animation
    this.scene.tweens.add({
      targets: this,
      y: this.baseY - 10,
      duration: 90,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    if (this.boxDef.reward === 'super_orb') {
      this.particles.emitBoxHit(this.x, this.y, 'SUPER ORB!');
      this.callbacks.onSpawnPowerUp(this.x, this.y - 16, this.boxDef.id);
    } else {
      const count = this.boxDef.coinCount ?? 3;
      AudioManager.playCoin();
      this.particles.emitBoxHit(this.x, this.y, `+${count} COINS`);
      this.callbacks.onCoinsAwarded(count, this.boxDef.id);
    }

    return true;
  }
}
