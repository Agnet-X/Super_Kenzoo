import Phaser from 'phaser';
import { MovingPlatformDef, TEXTURE_KEYS } from '../game/Constants';

export class MovingPlatform extends Phaser.Physics.Arcade.Image {
  private readonly anchorX: number;
  private readonly anchorY: number;
  private readonly def: MovingPlatformDef;
  private elapsed = 0;
  public deltaX = 0;
  public deltaY = 0;

  constructor(scene: Phaser.Scene, def: MovingPlatformDef) {
    super(scene, def.x + def.width / 2, def.y + 14, TEXTURE_KEYS.MOVING_PLATFORM);
    this.def = def;
    this.anchorX = def.x + def.width / 2;
    this.anchorY = def.y + 14;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(5);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setImmovable(true);
    body.setAllowGravity(false);
    body.setSize(def.width, 32);
    body.setOffset(0, 0);
    body.setDirectControl(true);
    body.setFriction(1, 0);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
  }

  public updatePlatform(deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    this.elapsed += dt;

    const prevX = this.x;
    const prevY = this.y;

    // Smooth triangle-sine cycle between origin and origin + distance
    const angularSpeed = this.def.speed / Math.max(40, this.def.distance);
    const t = (1 - Math.cos(this.elapsed * angularSpeed * Math.PI * 0.5)) * 0.5;

    if (this.def.axis === 'x') {
      this.x = this.anchorX + t * this.def.distance;
    } else {
      this.y = this.anchorY - t * this.def.distance;
    }

    this.deltaX = this.x - prevX;
    this.deltaY = this.y - prevY;
  }
}
