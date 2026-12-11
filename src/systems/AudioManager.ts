class AudioManagerImpl {
  private ctx: AudioContext | null = null;
  private muted = false;

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Audio is optional; ignore browser restrictions safely
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delaySec = 0
  ): void {
    if (this.muted) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const now = this.ctx.currentTime + delaySec;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Safe fallback
    }
  }

  private playNoiseBurst(durationSec: number, gainPeak = 0.06, lowpassHz = 900): void {
    if (this.muted) return;
    try {
      this.unlock();
      if (!this.ctx || this.ctx.state !== 'running') return;

      const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * durationSec));
      const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpassHz;

      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(gainPeak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(now);
    } catch {
      // Safe fallback
    }
  }

  public playJump(): void {
    this.playTone(260, 560, 0.14, 'square', 0.07);
  }

  public playLand(): void {
    this.playNoiseBurst(0.065, 0.06, 600);
    this.playTone(130, 80, 0.06, 'sine', 0.06);
  }

  public playCoin(): void {
    this.playTone(987.77, 987.77, 0.06, 'square', 0.06, 0);
    this.playTone(1318.51, 1318.51, 0.16, 'square', 0.06, 0.055);
  }

  public playBoxHit(): void {
    this.playTone(220, 420, 0.09, 'triangle', 0.13);
    this.playNoiseBurst(0.05, 0.04, 1100);
  }

  public playPowerUp(): void {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.11, 'triangle', 0.12, idx * 0.065);
    });
  }

  public playEnemyDefeat(): void {
    this.playTone(360, 140, 0.14, 'sawtooth', 0.08);
    this.playTone(520, 720, 0.08, 'triangle', 0.08, 0.04);
  }

  public playHurt(): void {
    this.playTone(280, 110, 0.18, 'sawtooth', 0.11);
    this.playNoiseBurst(0.1, 0.08, 950);
  }

  public playDeath(): void {
    this.playTone(380, 260, 0.14, 'sawtooth', 0.1, 0);
    this.playTone(260, 140, 0.25, 'sawtooth', 0.1, 0.14);
    this.playTone(140, 75, 0.3, 'triangle', 0.11, 0.36);
  }

  public playCheckpoint(): void {
    this.playTone(523.25, 523.25, 0.09, 'triangle', 0.11, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.11, 0.08);
    this.playTone(783.99, 783.99, 0.18, 'triangle', 0.12, 0.16);
  }

  public playVictory(): void {
    const fanfare = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.12 },
      { f: 783.99, d: 0.12, t: 0.24 },
      { f: 1046.5, d: 0.35, t: 0.36 },
      { f: 783.99, d: 0.12, t: 0.72 },
      { f: 1046.5, d: 0.45, t: 0.85 },
    ];
    for (const note of fanfare) {
      this.playTone(note.f, note.f, note.d, 'triangle', 0.12, note.t);
    }
  }

  public playMenuClick(): void {
    this.playTone(620, 780, 0.06, 'triangle', 0.08);
  }

  public playBounce(): void {
    this.playTone(220, 680, 0.22, 'sine', 0.14);
    this.playTone(330, 880, 0.18, 'triangle', 0.08, 0.03);
  }

  public playBossHit(): void {
    this.playTone(180, 90, 0.18, 'sawtooth', 0.13);
    this.playNoiseBurst(0.12, 0.09, 800);
  }

  public playBossDefeat(): void {
    this.playTone(260, 75, 0.35, 'sawtooth', 0.12, 0);
    this.playNoiseBurst(0.24, 0.11, 700);
    this.playTone(523.25, 1046.5, 0.4, 'triangle', 0.12, 0.22);
  }

  public playSuperJump(): void {
    this.playTone(300, 920, 0.24, 'triangle', 0.14, 0);
    this.playTone(460, 1180, 0.2, 'sine', 0.1, 0.04);
    this.playNoiseBurst(0.08, 0.06, 1400);
  }

  public playPowerRockPickup(): void {
    this.playTone(440, 660, 0.08, 'triangle', 0.11, 0);
    this.playTone(660, 880, 0.12, 'triangle', 0.1, 0.06);
  }

  public playThrow(): void {
    this.playNoiseBurst(0.075, 0.08, 1600);
    this.playTone(360, 190, 0.09, 'triangle', 0.08, 0);
  }

  public playRockImpact(): void {
    this.playNoiseBurst(0.11, 0.11, 900);
    this.playTone(220, 95, 0.12, 'sawtooth', 0.1, 0);
  }

  public playKenzyChime(levelId: number): void {
    const melodies: Record<number, number[]> = {
      1: [523.25, 659.25, 783.99, 1046.5],
      2: [587.33, 739.99, 880, 1174.66],
      3: [523.25, 622.25, 783.99, 987.77, 1174.66],
      4: [659.25, 830.61, 987.77, 1318.51],
      5: [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98],
    };
    const notes = melodies[levelId] ?? melodies[1];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq * 1.01, 0.18, 'triangle', 0.1, idx * 0.075);
    });
  }
}

export const AudioManager = new AudioManagerImpl();
