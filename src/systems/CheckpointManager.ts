export interface SessionProgress {
  checkpointActivated: boolean;
  respawnX: number;
  respawnY: number;
  respawnsRemaining: number;
  collectedCoinIds: Set<string>;
  activatedBoxIds: Set<string>;
  totalCoinsCollected: number;
}

export class CheckpointManager {
  private progress: SessionProgress;
  private readonly defaultStart: { x: number; y: number };

  constructor(startPos: { x: number; y: number }) {
    this.defaultStart = { ...startPos };
    this.progress = this.createFreshProgress();
  }

  private createFreshProgress(): SessionProgress {
    return {
      checkpointActivated: false,
      respawnX: this.defaultStart.x,
      respawnY: this.defaultStart.y,
      respawnsRemaining: 0,
      collectedCoinIds: new Set<string>(),
      activatedBoxIds: new Set<string>(),
      totalCoinsCollected: 0,
    };
  }

  public resetSession(): void {
    this.progress = this.createFreshProgress();
  }

  public activateCheckpoint(x: number, y: number): boolean {
    if (this.progress.checkpointActivated) return false;
    this.progress.checkpointActivated = true;
    this.progress.respawnX = x;
    this.progress.respawnY = y - 36;
    this.progress.respawnsRemaining = 2;
    return true;
  }

  public isCheckpointActivated(): boolean {
    return this.progress.checkpointActivated;
  }

  public canRespawnAtCheckpoint(): boolean {
    return this.progress.checkpointActivated && this.progress.respawnsRemaining > 0;
  }

  public consumeCheckpointRespawn(): { x: number; y: number } {
    if (this.progress.respawnsRemaining > 0) {
      this.progress.respawnsRemaining -= 1;
    }
    return {
      x: this.progress.respawnX,
      y: this.progress.respawnY,
    };
  }

  public getRespawnsRemaining(): number {
    return this.progress.respawnsRemaining;
  }

  public recordPermanentCoin(coinId: string): void {
    if (!this.progress.collectedCoinIds.has(coinId)) {
      this.progress.collectedCoinIds.add(coinId);
      this.progress.totalCoinsCollected += 1;
    }
  }

  public recordBonusCoin(): void {
    this.progress.totalCoinsCollected += 1;
  }

  public hasCollectedCoin(coinId: string): boolean {
    return this.progress.collectedCoinIds.has(coinId);
  }

  public recordActivatedBox(boxId: string): void {
    this.progress.activatedBoxIds.add(boxId);
  }

  public hasActivatedBox(boxId: string): boolean {
    return this.progress.activatedBoxIds.has(boxId);
  }

  public getTotalCoins(): number {
    return this.progress.totalCoinsCollected;
  }
}
