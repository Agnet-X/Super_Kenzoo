import { PlayerState } from '../game/Constants';

export class PlayerStateMachine {
  private currentState: PlayerState = PlayerState.IDLE;
  private onStateChange?: (prev: PlayerState, next: PlayerState) => void;

  constructor(onStateChange?: (prev: PlayerState, next: PlayerState) => void) {
    this.onStateChange = onStateChange;
  }

  public get state(): PlayerState {
    return this.currentState;
  }

  public setState(next: PlayerState): boolean {
    if (this.currentState === next) return false;

    // Terminal states cannot revert back unless explicitly reset
    if (this.currentState === PlayerState.DEAD || this.currentState === PlayerState.VICTORY) {
      return false;
    }

    const prev = this.currentState;
    this.currentState = next;
    this.onStateChange?.(prev, next);
    return true;
  }

  public forceReset(next: PlayerState = PlayerState.IDLE): void {
    const prev = this.currentState;
    this.currentState = next;
    this.onStateChange?.(prev, next);
  }

  public isActive(): boolean {
    return this.currentState !== PlayerState.DEAD && this.currentState !== PlayerState.VICTORY;
  }
}
