import type { SoundEvent, TowerType } from '../game/types';

export type BgmMood = 'off' | 'chill' | 'prep' | 'wave' | 'boss';

const CHILL_CHORDS: number[][] = [
  // Fmaj7
  [174.61, 220.0, 261.63, 329.63],
  // Em7
  [164.81, 196.0, 246.94, 293.66],
  // Dm9
  [146.83, 220.0, 261.63, 329.63],
  // Cmaj7
  [130.81, 196.0, 246.94, 329.63],
];

// Sparse, dreamy pentatonic melody notes (null = rest so the track breathes)
const CHILL_MELODY: (number | null)[] = [
  523.25, null, 659.25, 587.33, null, 440.0, null, 523.25,
  493.88, null, 587.33, null, 392.0, null, 493.88, null,
  440.0, null, 523.25, 659.25, null, 587.33, 523.25, null,
  392.0, null, 523.25, null, 493.88, null, null, null,
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private chillFilter: BiquadFilterNode | null = null;

  private muted = false;
  private sfxVolume = 0.75;
  private bgmVolume = 0.32;

  private lastShootMs = 0;
  private lastHitMs = 0;
  private lastKillMs = 0;

  private bgmMood: BgmMood = 'off';
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.ratio.value = 6;

      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.chillFilter = this.ctx.createBiquadFilter();
      this.chillFilter.type = 'lowpass';
      this.chillFilter.frequency.value = 1150;
      this.chillFilter.Q.value = 0.7;

      this.sfxGain.connect(compressor);
      this.bgmGain.connect(compressor);
      this.chillFilter.connect(this.bgmGain);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
    this.bgmGain.gain.setTargetAtTime(this.bgmVolume, now, 0.04);
  }

  public configure(opts: {
    muted?: boolean;
    sfxVolume?: number;
    bgmVolume?: number;
  }): void {
    if (opts.muted !== undefined) this.muted = opts.muted;
    if (opts.sfxVolume !== undefined) this.sfxVolume = opts.sfxVolume;
    if (opts.bgmVolume !== undefined) this.bgmVolume = opts.bgmVolume;
    this.applyVolumes();
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (
      ctx &&
      this.bgmMood === 'chill' &&
      this.bgmStep === 0 &&
      !this.muted &&
      this.bgmVolume > 0.01
    ) {
      // Play first warm chord immediately upon user gesture
      void ctx.resume().then(() => {
        if (this.bgmMood === 'chill' && this.bgmStep === 0 && !this.muted) {
          this.playChillTick();
        }
      });
    }
  }

  public setBgmMood(mood: BgmMood): void {
    if (this.bgmMood === mood) return;
    this.bgmMood = mood;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (mood === 'off') return;

    this.bgmStep = 0;
    const intervalMs =
      mood === 'chill'
        ? 440
        : mood === 'prep'
          ? 480
          : mood === 'wave'
            ? 270
            : 210;

    if (
      mood === 'chill' &&
      this.ctx &&
      this.ctx.state === 'running' &&
      !this.muted &&
      this.bgmVolume > 0.01
    ) {
      this.playChillTick();
    }

    this.bgmTimer = window.setInterval(() => {
      if (this.muted || this.bgmVolume <= 0.01) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (this.bgmMood === 'chill') {
        this.playChillTick();
      } else {
        this.playBgmTick();
      }
    }, intervalMs);
  }

  private playChillTick(): void {
    if (!this.ctx || !this.chillFilter) return;
    const now = this.ctx.currentTime;
    const step = this.bgmStep++;

    // 1. Warm lo-fi electric piano / pad chord every 8 steps (~3.5s)
    if (step % 8 === 0) {
      const chordIdx = Math.floor(step / 8) % CHILL_CHORDS.length;
      const chord = CHILL_CHORDS[chordIdx];

      chord.forEach((freq, i) => {
        if (!this.ctx || !this.chillFilter) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        // Slight warm detune for dreamy analog feel
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((i - 1.5) * 3.5, now);

        const stagger = i * 0.045;
        const start = now + stagger;
        const peak = i === 0 ? 0.13 : 0.085;
        gain.gain.setValueAtTime(0.0008, start);
        gain.gain.linearRampToValueAtTime(peak, start + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 3.4);

        osc.connect(gain);
        gain.connect(this.chillFilter);
        osc.start(start);
        osc.stop(start + 3.5);
      });
    }

    // 2. Soft Rhodes / kalimba-like melody pluck on sparse steps
    const melodyNote = CHILL_MELODY[step % CHILL_MELODY.length];
    if (melodyNote !== null) {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const overGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(melodyNote, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(melodyNote * 2, now);

      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);

      overGain.gain.setValueAtTime(0.0008, now);
      overGain.gain.linearRampToValueAtTime(0.025, now + 0.02);
      overGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.35);

      osc.connect(gain);
      overtone.connect(overGain);
      gain.connect(this.chillFilter);
      overGain.connect(this.chillFilter);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.2);
      overtone.stop(now + 0.4);
    }

    // 3. Very gentle warm sub-pulse on beat 1 and beat 5
    if (step % 4 === 0) {
      const pulse = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      pulse.type = 'sine';
      pulse.frequency.setValueAtTime(78, now);
      pulse.frequency.exponentialRampToValueAtTime(48, now + 0.16);
      pGain.gain.setValueAtTime(0.001, now);
      pGain.gain.linearRampToValueAtTime(0.1, now + 0.02);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      pulse.connect(pGain);
      pGain.connect(this.chillFilter);
      pulse.start(now);
      pulse.stop(now + 0.24);
    }
  }

  private playBgmTick(): void {
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime;
    const step = this.bgmStep++;

    // Pentatonic minor Bio-Lab motif (D minor)
    const prepNotes = [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63, 293.66];
    const waveNotes = [146.83, 293.66, 220.0, 261.63, 146.83, 329.63, 261.63, 220.0];
    const bossNotes = [110.0, 146.83, 130.81, 164.81, 110.0, 174.61, 146.83, 130.81];

    const palette =
      this.bgmMood === 'prep'
        ? prepNotes
        : this.bgmMood === 'boss'
          ? bossNotes
          : waveNotes;
    const freq = palette[step % palette.length];

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = this.bgmMood === 'prep' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const dur = this.bgmMood === 'prep' ? 0.38 : 0.19;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(
      this.bgmMood === 'prep' ? 0.14 : 0.2,
      now + 0.02
    );
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    // Subtle soft kick pulse on downbeats during wave/boss
    if (this.bgmMood !== 'prep' && step % 4 === 0) {
      const kick = this.ctx.createOscillator();
      const kGain = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(115, now);
      kick.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      kGain.gain.setValueAtTime(0.28, now);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      kick.connect(kGain);
      kGain.connect(this.bgmGain);
      kick.start(now);
      kick.stop(now + 0.15);
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(620, 480, 0.05, 'sine', 0.16);
  }

  public playPlaceTower(): void {
    this.playTone(220, 440, 0.11, 'triangle', 0.28);
    this.playTone(554.37, 659.25, 0.14, 'sine', 0.2, 0.06);
  }

  public playUpgrade(): void {
    this.playTone(440, 440, 0.09, 'triangle', 0.22, 0);
    this.playTone(554.37, 554.37, 0.09, 'triangle', 0.22, 0.07);
    this.playTone(659.25, 880, 0.18, 'sine', 0.26, 0.14);
  }

  public playSell(): void {
    this.playTone(784, 587.33, 0.09, 'sine', 0.2, 0);
    this.playTone(587.33, 523.25, 0.12, 'sine', 0.16, 0.07);
  }

  public playShoot(towerType: TowerType): void {
    const now = performance.now();
    if (now - this.lastShootMs < 65) return;
    this.lastShootMs = now;

    if (towerType === 'macrophage') {
      this.playTone(240, 110, 0.08, 'sine', 0.18);
    } else if (towerType === 'bcell') {
      this.playTone(720, 420, 0.1, 'triangle', 0.16);
    } else {
      this.playTone(1040, 560, 0.07, 'sawtooth', 0.11);
    }
  }

  public playHit(isCounter: boolean): void {
    const now = performance.now();
    if (now - this.lastHitMs < 55) return;
    this.lastHitMs = now;

    if (isCounter) {
      this.playTone(880, 1240, 0.08, 'triangle', 0.16);
    } else {
      this.playTone(190, 95, 0.05, 'sine', 0.12);
    }
  }

  public playEnemyKill(isBoss: boolean): void {
    const now = performance.now();
    if (!isBoss && now - this.lastKillMs < 75) return;
    this.lastKillMs = now;

    if (isBoss) {
      this.playTone(160, 42, 0.45, 'sawtooth', 0.35);
      this.playTone(523.25, 1046.5, 0.35, 'triangle', 0.26, 0.12);
    } else {
      this.playTone(340, 620, 0.08, 'sine', 0.15);
    }
  }

  public playMemoryUp(): void {
    this.playTone(523.25, 523.25, 0.1, 'sine', 0.22, 0);
    this.playTone(659.25, 659.25, 0.1, 'sine', 0.22, 0.08);
    this.playTone(783.99, 1046.5, 0.22, 'triangle', 0.25, 0.16);
  }

  public playFortressHit(): void {
    this.playTone(150, 75, 0.2, 'sawtooth', 0.26);
    this.playTone(110, 65, 0.22, 'square', 0.16, 0.06);
  }

  public playWaveStart(): void {
    this.playTone(293.66, 440, 0.18, 'triangle', 0.25, 0);
    this.playTone(440, 587.33, 0.26, 'triangle', 0.28, 0.14);
  }

  public playQuizResult(correct: boolean): void {
    if (correct) {
      this.playTone(587.33, 587.33, 0.1, 'sine', 0.24, 0);
      this.playTone(880, 1174.66, 0.22, 'triangle', 0.26, 0.09);
    } else {
      this.playTone(240, 180, 0.16, 'sawtooth', 0.18, 0);
      this.playTone(180, 140, 0.2, 'sawtooth', 0.16, 0.12);
    }
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, idx === 3 ? 0.42 : 0.13, 'triangle', 0.26, idx * 0.11);
    });
  }

  public playDefeat(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.96, 0.24, 'sine', 0.22, idx * 0.16);
    });
  }

  public flushEvents(events: SoundEvent[]): void {
    if (events.length === 0) return;
    for (const ev of events) {
      switch (ev.type) {
        case 'place':
          this.playPlaceTower();
          break;
        case 'upgrade':
          this.playUpgrade();
          break;
        case 'sell':
          this.playSell();
          break;
        case 'shoot':
          this.playShoot(ev.towerType);
          break;
        case 'hit':
          this.playHit(ev.isCounter);
          break;
        case 'kill':
          this.playEnemyKill(ev.isBoss);
          break;
        case 'memory_up':
          this.playMemoryUp();
          break;
        case 'fortress_hit':
          this.playFortressHit();
          break;
        case 'wave_start':
          this.playWaveStart();
          break;
        case 'victory':
          this.playVictory();
          break;
        case 'defeat':
          this.playDefeat();
          break;
      }
    }
    events.length = 0;
  }
}

export const soundEngine = new SoundEngine();
