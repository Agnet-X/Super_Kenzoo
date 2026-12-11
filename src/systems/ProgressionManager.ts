const STORAGE_KEY = 'super_kenzoo_save_v2';

export interface ProgressionData {
  unlockedLevel: number;
  completedLevels: number[];
  bestCoins: Record<number, number>;
}

const DEFAULT_PROGRESS: ProgressionData = {
  unlockedLevel: 5,
  completedLevels: [],
  bestCoins: {},
};

class ProgressionManagerImpl {
  private data: ProgressionData;

  constructor() {
    this.data = this.load();
  }

  private load(): ProgressionData {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PROGRESS, completedLevels: [], bestCoins: {} };
      const parsed = JSON.parse(raw) as Partial<ProgressionData>;
      const completed = Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels.filter((n) => typeof n === 'number' && n >= 1 && n <= 5)
        : [];
      const bestCoins: Record<number, number> = {};
      if (parsed.bestCoins && typeof parsed.bestCoins === 'object') {
        for (const [k, v] of Object.entries(parsed.bestCoins)) {
          const id = Number(k);
          if (id >= 1 && id <= 5 && typeof v === 'number' && v >= 0) {
            bestCoins[id] = Math.floor(v);
          }
        }
      }
      return { unlockedLevel: 5, completedLevels: completed, bestCoins };
    } catch {
      return { ...DEFAULT_PROGRESS, completedLevels: [], bestCoins: {} };
    }
  }

  private save(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  public getUnlockedLevel(): number {
    return 5;
  }

  public getRecommendedPlayLevel(): number {
    for (let id = 1; id <= 5; id++) {
      if (!this.data.completedLevels.includes(id)) {
        return id;
      }
    }
    return 1;
  }

  public isLevelUnlocked(levelId: number): boolean {
    return levelId >= 1 && levelId <= 5;
  }

  public isLevelCompleted(levelId: number): boolean {
    return this.data.completedLevels.includes(levelId);
  }

  public getBestCoins(levelId: number): number {
    return this.data.bestCoins[levelId] ?? 0;
  }

  public getTotalBestCoins(): number {
    return Object.values(this.data.bestCoins).reduce((sum, v) => sum + v, 0);
  }

  public completeLevel(levelId: number, coinsCollected: number): void {
    if (levelId < 1 || levelId > 5) return;

    if (!this.data.completedLevels.includes(levelId)) {
      this.data.completedLevels.push(levelId);
      this.data.completedLevels.sort((a, b) => a - b);
    }

    const prevBest = this.data.bestCoins[levelId] ?? 0;
    if (coinsCollected > prevBest) {
      this.data.bestCoins[levelId] = coinsCollected;
    }

    this.data.unlockedLevel = 5;
    this.save();
  }

  public resetProgression(): void {
    this.data = {
      unlockedLevel: 5,
      completedLevels: [],
      bestCoins: {},
    };
    this.save();
  }
}

export const ProgressionManager = new ProgressionManagerImpl();
