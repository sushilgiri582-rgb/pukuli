/**
 * Pure Web Audio API procedural sound design for:
 * - Atmospheric deep-space ambience pad & planetary collision SFX (preserved)
 * - Default-ON sound preference persisted in localStorage with mobile autoplay-block detection
 * - Synchronized per-gift opening sounds: ribbon rustle, magical chimes, delicate sparkle & gentle warm applause
 * - Authentic cozy winter café audio for the Coffee & Tea gift (coffee/tea pour, porcelain cup clink, soft café ambience)
 *
 * Strictly zero external audio file dependencies (no 404s) and safe under mobile autoplay policies.
 */
const SOUND_PREF_KEY = 'swostika_christmas_sound_on';

export function loadSoundPreference(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(SOUND_PREF_KEY);
    if (saved === null) return true; // ON by default as requested
    return saved === '1';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // safe no-op if storage blocked
  }
}

export class CinematicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;
  private padGain: GainNode | null = null;
  private padOscA: OscillatorNode | null = null;
  private padOscB: OscillatorNode | null = null;
  private cafeSource: AudioBufferSourceNode | null = null;
  private cafeGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private blockedByAutoplay = false;
  private onAutoplayChange?: (blocked: boolean) => void;
  private approachWhooshPlayed = false;
  private boomPlayed = false;
  private flightPlayed = false;
  private revealPlayed = false;
  private lastProgress = 0;

  constructor(initialEnabled = true, onAutoplayChange?: (blocked: boolean) => void) {
    this.enabled = initialEnabled;
    this.onAutoplayChange = onAutoplayChange;
    if (initialEnabled) {
      this.tryAutoStart();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();

      const master = this.ctx.createGain();
      master.gain.value = this.enabled ? 0.72 : 0;
      master.connect(this.ctx.destination);
      this.masterGain = master;

      // Build reusable soft brown/pink-ish noise buffer (3.6s)
      const length = Math.floor(this.ctx.sampleRate * 3.6);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.032 * white) / 1.032;
        lastOut = data[i];
        data[i] *= 2.4;
      }
      this.noiseBuffer = buffer;

      // Continuous deep cosmic low-frequency rumble drone
      const droneFilter = this.ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 85;
      droneFilter.Q.value = 1.25;

      const droneGain = this.ctx.createGain();
      droneGain.gain.value = 0;

      const oscA = this.ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.value = 41.2;

      const oscB = this.ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.value = 61.74;

      oscA.connect(droneFilter);
      oscB.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(master);

      oscA.start();
      oscB.start();

      // Ethereal atmospheric space / warm winter ambience pad
      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 540;
      padFilter.Q.value = 0.7;

      const padGain = this.ctx.createGain();
      padGain.gain.value = 0;

      const padA = this.ctx.createOscillator();
      padA.type = 'sine';
      padA.frequency.value = 164.81;

      const padB = this.ctx.createOscillator();
      padB.type = 'sine';
      padB.frequency.value = 246.94;
      padB.detune.value = 5;

      padA.connect(padFilter);
      padB.connect(padFilter);
      padFilter.connect(padGain);
      padGain.connect(master);

      padA.start();
      padB.start();

      this.droneFilter = droneFilter;
      this.droneGain = droneGain;
      this.droneOscA = oscA;
      this.droneOscB = oscB;
      this.padGain = padGain;
      this.padOscA = padA;
      this.padOscB = padB;
    }
    return this.ctx;
  }

  private setBlocked(blocked: boolean): void {
    if (this.blockedByAutoplay !== blocked) {
      this.blockedByAutoplay = blocked;
      this.onAutoplayChange?.(blocked);
    }
  }

  private tryAutoStart(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          this.setBlocked(ctx.state !== 'running');
        })
        .catch(() => {
          this.setBlocked(true);
        });
      // Immediately notify if still suspended on initial synchronous frame
      window.setTimeout(() => {
        if (this.ctx && this.enabled && this.ctx.state !== 'running') {
          this.setBlocked(true);
        }
      }, 220);
    } else {
      this.setBlocked(false);
    }
  }

  public isAutoplayBlocked(): boolean {
    return this.blockedByAutoplay;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    saveSoundPreference(enabled);
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (enabled) {
      if (ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => this.setBlocked(false))
          .catch(() => this.setBlocked(true));
      } else {
        this.setBlocked(false);
      }
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.76, ctx.currentTime, 0.2);
    } else {
      this.stopCafeAmbience();
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.14);
      this.setBlocked(false);
    }
  }

  public unlock(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') {
            this.setBlocked(false);
            if (this.masterGain) {
              this.masterGain.gain.setTargetAtTime(0.76, ctx.currentTime, 0.15);
            }
          }
        })
        .catch(() => this.setBlocked(true));
    } else if (ctx && ctx.state === 'running') {
      this.setBlocked(false);
    }
  }

  public resetTriggers(): void {
    this.approachWhooshPlayed = false;
    this.boomPlayed = false;
    this.flightPlayed = false;
    this.revealPlayed = false;
    this.lastProgress = 0;
  }

  // --- Shared Musical Helpers ---
  private playBellNote(freq: number, startTime: number, duration: number, volume: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;

    // Fundamental + delicate crystalline overtone for celesta/harp warmth
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const g2 = ctx.createGain();
    g2.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  private playRibbonRustle(startTime: number, volume = 0.12): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bpf = ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.Q.value = 2.1;
    bpf.frequency.setValueAtTime(1400, startTime);
    bpf.frequency.exponentialRampToValueAtTime(3200, startTime + 0.34);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.42);

    src.connect(bpf);
    bpf.connect(g);
    g.connect(this.masterGain);
    src.start(startTime);
    src.stop(startTime + 0.46);
  }

  /** Soft, tasteful, warm celebratory gentle applause (never loud or harsh) */
  private playGentleApplause(startTime: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;

    // Layer 22 delicately staggered micro-claps with soft bandpass shaping
    for (let i = 0; i < 22; i++) {
      const t = startTime + 0.18 + Math.random() * 1.45;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const offset = Math.random() * 2.2;

      const bpf = ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.value = 1050 + Math.random() * 980;
      bpf.Q.value = 1.4 + Math.random() * 1.1;

      const g = ctx.createGain();
      const env = Math.sin(((t - startTime) / 1.85) * Math.PI);
      const peak = 0.022 + Math.max(0, env) * 0.028;
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.075 + Math.random() * 0.04);

      src.connect(bpf);
      bpf.connect(g);
      g.connect(this.masterGain);
      src.start(t, offset, 0.14);
    }
  }

  /** Cozy realistic café pour: warm liquid stream + ceramic cup set-down + soft steam/room ambience */
  private playCafeSequence(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 1. Coffee / Tea gently pouring into porcelain cup (rising resonant pitch as cup fills!)
    const pour = ctx.createBufferSource();
    pour.buffer = this.noiseBuffer;
    pour.loop = true;

    const pourBpf = ctx.createBiquadFilter();
    pourBpf.type = 'bandpass';
    pourBpf.Q.value = 3.6;
    pourBpf.frequency.setValueAtTime(620, now + 0.16);
    pourBpf.frequency.exponentialRampToValueAtTime(1480, now + 1.85);

    const pourHpf = ctx.createBiquadFilter();
    pourHpf.type = 'highpass';
    pourHpf.frequency.value = 420;

    const pourGain = ctx.createGain();
    pourGain.gain.setValueAtTime(0.0001, now + 0.15);
    pourGain.gain.linearRampToValueAtTime(0.18, now + 0.38);
    pourGain.gain.setValueAtTime(0.16, now + 1.45);
    pourGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.05);

    pour.connect(pourHpf);
    pourHpf.connect(pourBpf);
    pourBpf.connect(pourGain);
    pourGain.connect(this.masterGain);
    pour.start(now + 0.15);
    pour.stop(now + 2.15);

    // 2. Soft ceramic cup gently placed on wooden table & saucer
    const setTime = now + 2.15;
    const thudOsc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thudOsc.type = 'sine';
    thudOsc.frequency.setValueAtTime(185, setTime);
    thudOsc.frequency.exponentialRampToValueAtTime(72, setTime + 0.08);
    thudGain.gain.setValueAtTime(0.001, setTime);
    thudGain.gain.linearRampToValueAtTime(0.22, setTime + 0.008);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, setTime + 0.12);
    thudOsc.connect(thudGain);
    thudGain.connect(this.masterGain);
    thudOsc.start(setTime);
    thudOsc.stop(setTime + 0.14);

    // Delicate porcelain ring clink
    this.playBellNote(2489, setTime + 0.004, 0.28, 0.025);
    this.playBellNote(3720, setTime + 0.004, 0.16, 0.012);

    // 3. Soft continuous cozy café warmth ambience while viewing gift 5
    this.stopCafeAmbience();
    const cafeSrc = ctx.createBufferSource();
    cafeSrc.buffer = this.noiseBuffer;
    cafeSrc.loop = true;

    const cafeLpf = ctx.createBiquadFilter();
    cafeLpf.type = 'lowpass';
    cafeLpf.frequency.value = 340;

    const cafeGain = ctx.createGain();
    cafeGain.gain.setValueAtTime(0.0001, now);
    cafeGain.gain.linearRampToValueAtTime(0.065, now + 0.8);

    cafeSrc.connect(cafeLpf);
    cafeLpf.connect(cafeGain);
    cafeGain.connect(this.masterGain);
    cafeSrc.start(now);

    this.cafeSource = cafeSrc;
    this.cafeGain = cafeGain;
  }

  public stopCafeAmbience(): void {
    const ctx = this.ctx;
    if (this.cafeGain && ctx) {
      try {
        this.cafeGain.gain.cancelScheduledValues(ctx.currentTime);
        this.cafeGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      } catch {
        // ignore
      }
    }
    if (this.cafeSource) {
      const src = this.cafeSource;
      this.cafeSource = null;
      this.cafeGain = null;
      window.setTimeout(() => {
        try {
          src.stop();
        } catch {
          // ignore
        }
      }, 360);
    }
  }

  /** Synchronized joyful sound played every time an individual gift opens */
  public playGiftOpen(giftId: number): void {
    if (!this.enabled) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Gentle ribbon untie & lid-lift shimmer for all gifts
    this.playRibbonRustle(now, 0.11);

    if (giftId === 1) {
      // Christmas Wishes: warm celesta chord + soft joyful applause
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.playBellNote(f, now + 0.08 + i * 0.09, 2.2, 0.048 - i * 0.004);
      });
      this.playGentleApplause(now + 0.42);
    } else if (giftId === 2) {
      // Special Letter: intimate warm harp note cascade
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        this.playBellNote(f, now + 0.1 + i * 0.11, 2.4, 0.04);
      });
    } else if (giftId === 3) {
      // Eyes & Expressions: tender shimmering romantic major-9th harp sparkle
      [587.33, 739.99, 880, 1108.73, 1318.51].forEach((f, i) => {
        this.playBellNote(f, now + 0.08 + i * 0.1, 2.8, 0.042 - i * 0.003);
      });
      this.playGentleApplause(now + 0.65);
    } else if (giftId === 4) {
      // Poetry Collection: calm reflective winter bell motif
      [392.0, 493.88, 587.33, 739.99].forEach((f, i) => {
        this.playBellNote(f, now + 0.09 + i * 0.12, 2.6, 0.04);
      });
    } else if (giftId === 5) {
      // Coffee & Tea Invitation: soft chime + authentic cozy café pour & cup clink
      this.playBellNote(659.25, now + 0.04, 1.4, 0.032);
      this.playBellNote(783.99, now + 0.14, 1.6, 0.028);
      this.playCafeSequence();
    } else {
      this.playBellNote(523.25, now + 0.08, 1.9, 0.04);
      this.playBellNote(783.99, now + 0.2, 2.1, 0.036);
    }
  }

  /** Soft subtle chime on horizontal card swipe inside a gift */
  public playSlideChime(): void {
    if (!this.enabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;
    this.playBellNote(1046.5, ctx.currentTime, 0.55, 0.018);
  }

  private triggerApproachWhoosh(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const bpf = ctx.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.Q.value = 1.9;
    bpf.frequency.setValueAtTime(110, now);
    bpf.frequency.exponentialRampToValueAtTime(760, now + 3.2);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.26, now + 2.9);
    g.gain.exponentialRampToValueAtTime(0.001, now + 3.5);

    src.connect(bpf);
    bpf.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 3.6);
  }

  private triggerPlanetaryCollisionBoom(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(138, now);
    subOsc.frequency.exponentialRampToValueAtTime(22, now + 1.85);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.95, now + 0.025);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 3.5);

    const punchOsc = ctx.createOscillator();
    const punchGain = ctx.createGain();
    punchOsc.type = 'triangle';
    punchOsc.frequency.setValueAtTime(92, now + 0.06);
    punchOsc.frequency.exponentialRampToValueAtTime(28, now + 0.85);
    punchGain.gain.setValueAtTime(0.001, now + 0.06);
    punchGain.gain.linearRampToValueAtTime(0.42, now + 0.09);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
    punchOsc.connect(punchGain);
    punchGain.connect(this.masterGain);
    punchOsc.start(now + 0.06);
    punchOsc.stop(now + 1.45);

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(2400, now);
    lpf.frequency.exponentialRampToValueAtTime(125, now + 3.1);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.68, now + 0.04);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);
    noiseSrc.connect(lpf);
    lpf.connect(nGain);
    nGain.connect(this.masterGain);
    noiseSrc.start(now);
    noiseSrc.stop(now + 3.5);

    const energyOsc = ctx.createOscillator();
    const energyFilter = ctx.createBiquadFilter();
    const energyGain = ctx.createGain();
    energyOsc.type = 'sawtooth';
    energyOsc.frequency.setValueAtTime(82.4, now + 0.05);
    energyOsc.frequency.exponentialRampToValueAtTime(329.6, now + 2.4);
    energyFilter.type = 'bandpass';
    energyFilter.Q.value = 3.2;
    energyFilter.frequency.setValueAtTime(260, now + 0.05);
    energyFilter.frequency.exponentialRampToValueAtTime(1600, now + 1.4);
    energyFilter.frequency.exponentialRampToValueAtTime(420, now + 3.2);
    energyGain.gain.setValueAtTime(0.001, now + 0.05);
    energyGain.gain.linearRampToValueAtTime(0.085, now + 0.35);
    energyGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.3);
    energyOsc.connect(energyFilter);
    energyFilter.connect(energyGain);
    energyGain.connect(this.masterGain);
    energyOsc.start(now + 0.05);
    energyOsc.stop(now + 3.4);

    [880, 1174.66, 1318.51, 1760].forEach((freq, idx) => {
      this.playBellNote(freq, now + 0.06 + idx * 0.035, 2.8 + idx * 0.2, 0.04);
    });
  }

  private triggerFlightWhoosh(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.65;
    filter.frequency.setValueAtTime(185, now);
    filter.frequency.exponentialRampToValueAtTime(1120, now + 1.55);
    filter.frequency.exponentialRampToValueAtTime(215, now + 4.2);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.34, now + 0.95);
    g.gain.exponentialRampToValueAtTime(0.001, now + 4.5);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 4.6);
  }

  private triggerShimmerReveal(): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => {
      this.playBellNote(f, now + i * 0.14, 4.4, 0.048 - i * 0.005);
    });
  }

  public update(
    progress: number,
    collisionStart: number,
    impact: number,
    flightStart: number,
    titleRevealStart: number
  ): void {
    if (progress < collisionStart + 0.01) this.approachWhooshPlayed = false;
    if (progress < impact - 0.08) this.boomPlayed = false;
    if (progress < flightStart - 0.04) this.flightPlayed = false;
    if (progress < titleRevealStart - 0.08) this.revealPlayed = false;

    const ctx = this.ctx;
    if (
      !ctx ||
      !this.enabled ||
      ctx.state !== 'running' ||
      !this.droneGain ||
      !this.droneFilter ||
      !this.padGain
    ) {
      this.lastProgress = progress;
      return;
    }

    const now = ctx.currentTime;

    let droneTarget = 0.07;
    let freqTarget = 88;
    let padTarget = 0.045;

    if (progress >= collisionStart && progress < impact) {
      const t = (progress - collisionStart) / Math.max(0.01, impact - collisionStart);
      droneTarget = 0.12 + Math.pow(t, 1.45) * 0.32;
      freqTarget = 98 + Math.pow(t, 1.45) * 205;
      padTarget = 0.05 + t * 0.042;
    } else if (progress >= impact && progress < titleRevealStart) {
      droneTarget = 0.22;
      freqTarget = 165;
      padTarget = 0.065;
    } else if (progress >= titleRevealStart) {
      droneTarget = 0.028;
      freqTarget = 66;
      padTarget = 0.022;
    }

    this.droneGain.gain.setTargetAtTime(droneTarget, now, 0.18);
    this.droneFilter.frequency.setTargetAtTime(freqTarget, now, 0.18);
    this.padGain.gain.setTargetAtTime(padTarget, now, 0.28);

    const whooshMark = collisionStart + (impact - collisionStart) * 0.42;
    if (!this.approachWhooshPlayed && this.lastProgress < whooshMark && progress >= whooshMark) {
      this.approachWhooshPlayed = true;
      this.triggerApproachWhoosh();
    }
    if (!this.boomPlayed && this.lastProgress < impact && progress >= impact) {
      this.boomPlayed = true;
      this.triggerPlanetaryCollisionBoom();
    }
    if (!this.flightPlayed && this.lastProgress < flightStart + 0.015 && progress >= flightStart + 0.015) {
      this.flightPlayed = true;
      this.triggerFlightWhoosh();
    }
    if (!this.revealPlayed && this.lastProgress < titleRevealStart && progress >= titleRevealStart) {
      this.revealPlayed = true;
      this.triggerShimmerReveal();
    }

    this.lastProgress = progress;
  }

  public dispose(): void {
    this.stopCafeAmbience();
    try {
      this.droneOscA?.stop();
      this.droneOscB?.stop();
      this.padOscA?.stop();
      this.padOscB?.stop();
      if (this.ctx) {
        this.ctx.close().catch(() => {});
      }
    } catch {
      // ignore teardown errors
    }
    this.ctx = null;
  }
}
