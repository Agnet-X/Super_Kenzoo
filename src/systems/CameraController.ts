import Phaser from 'phaser';
import { GAME_HEIGHT, WORLD_HEIGHT } from '../game/Constants';

export class CameraController {
  private camera: Phaser.Cameras.Scene2D.Camera;
  private target: Phaser.GameObjects.Components.Transform | null = null;
  private worldWidth: number;

  constructor(scene: Phaser.Scene, worldWidth: number) {
    this.worldWidth = worldWidth;
    this.camera = scene.cameras.main;
    this.camera.setBounds(0, 0, worldWidth, WORLD_HEIGHT);
    this.camera.setRoundPixels(true);
  }

  public follow(target: Phaser.GameObjects.Components.Transform): void {
    this.target = target;
    this.camera.startFollow(target, true, 0.16, 0.0);
    this.camera.setFollowOffset(-90, 0);
    this.camera.setDeadzone(110, 420);
    this.camera.scrollY = 0;
  }

  public update(_deltaMs: number, _facingRight: boolean, _vx: number): void {
    if (!this.target) return;
    this.camera.scrollY = Phaser.Math.Clamp(0, 0, Math.max(0, WORLD_HEIGHT - GAME_HEIGHT));
  }

  public snapToTarget(): void {
    if (!this.target) return;
    this.camera.scrollX = Phaser.Math.Clamp(
      this.target.x - this.camera.width * 0.4,
      0,
      this.worldWidth - this.camera.width
    );
    this.camera.scrollY = 0;
  }

  public shakeLight(): void {
    this.camera.shake(100, 0.004);
  }

  public shakeSuperJump(): void {
    this.camera.shake(110, 0.0055);
  }

  public shakeDamage(): void {
    this.camera.shake(190, 0.009);
  }
}
