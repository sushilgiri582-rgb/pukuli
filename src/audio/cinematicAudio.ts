/**
 * Pure Web Audio API procedural sound design for:
 * - Atmospheric deep-space ambience pad
 * - Deep cosmic rumble & rising gravitational whoosh during planetary approach
 * - Massive planetary collision sub-bass BOOM, fiery debris burst & shockwave thunder
 * - Expanding energy sweep & hyper-flight rushing cosmic wind
 * - Celestial shimmering reveal chord for Merry Christmas 2026 / Swostika
 *
 * Strictly zero external audio file dependencies (no 404s) and safe under mobile autoplay policies.
 */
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
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private approachWhooshPlayed = false;
  private boomPlayed = false;
  private flightPlayed = false;
  private revealPlayed = false;
  private lastProgress = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();

      const master = this.ctx.createGain();
      master.gain.value = 0;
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
      oscA.frequency.value = 41.2; // Low E1

      const oscB = this.ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.value = 61.74; // B1 fifth

      oscA.connect(droneFilter);
      oscB.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(master);

      oscA.start();
      oscB.start();

      // Ethereal atmospheric space ambience pad (soft wide fifth shimmer)
      const padFilter = this.ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 540;
      padFilter.Q.value = 0.7;

      const padGain = this.ctx.createGain();
      padGain.gain.value = 0;

      const padA = this.ctx.createOscillator();
      padA.type = 'sine';
      padA.frequency.value = 164.81; // E3

      const padB = this.ctx.createOscillator();
      padB.type = 'sine';
      padB.frequency.value = 246.94; // B3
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

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (enabled) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {
          // Browser may wait until direct user gesture; safe no-op
        });
      }
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.78, ctx.currentTime, 0.25);
    } else {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.16);
    }
  }

  public unlock(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public resetTriggers(): void {
    this.approachWhooshPlayed = false;
    this.boomPlayed = false;
    this.flightPlayed = false;
    this.revealPlayed = false;
    this.lastProgress = 0;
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
    g.gain.exponentialRampToValueAtTime(0.28, now + 2.9);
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

    // 1. Massive pitch-dropping sub-bass planetary impact BOOM
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(138, now);
    subOsc.frequency.exponentialRampToValueAtTime(22, now + 1.85);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(1.0, now + 0.025);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 3.5);

    // 2. Secondary tectonic impact punch
    const punchOsc = ctx.createOscillator();
    const punchGain = ctx.createGain();
    punchOsc.type = 'triangle';
    punchOsc.frequency.setValueAtTime(92, now + 0.06);
    punchOsc.frequency.exponentialRampToValueAtTime(28, now + 0.85);
    punchGain.gain.setValueAtTime(0.001, now + 0.06);
    punchGain.gain.linearRampToValueAtTime(0.45, now + 0.09);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
    punchOsc.connect(punchGain);
    punchGain.connect(this.masterGain);
    punchOsc.start(now + 0.06);
    punchOsc.stop(now + 1.45);

    // 3. Thunderous expanding cosmic shockwave noise burst
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;

    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(2400, now);
    lpf.frequency.exponentialRampToValueAtTime(125, now + 3.1);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.72, now + 0.04);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 3.4);

    noiseSrc.connect(lpf);
    lpf.connect(nGain);
    nGain.connect(this.masterGain);
    noiseSrc.start(now);
    noiseSrc.stop(now + 3.5);

    // 4. Expanding plasma energy harmonic sweep (fiery shimmer)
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
    energyGain.gain.linearRampToValueAtTime(0.09, now + 0.35);
    energyGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.3);

    energyOsc.connect(energyFilter);
    energyFilter.connect(energyGain);
    energyGain.connect(this.masterGain);
    energyOsc.start(now + 0.05);
    energyOsc.stop(now + 3.4);

    // 5. Delicate high celestial sparkle shimmer bloom
    const shimmerFreqs = [880, 1174.66, 1318.51, 1760];
    shimmerFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.06 + idx * 0.035);
      g.gain.setValueAtTime(0.0001, now + 0.06);
      g.gain.linearRampToValueAtTime(0.048, now + 0.28 + idx * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.9 + idx * 0.22);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + 0.06);
      osc.stop(now + 3.4);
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
    g.gain.linearRampToValueAtTime(0.36, now + 0.95);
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

    // Warm cinematic Major-9th Christmas shimmer chord (C5, E5, G5, B5, D6)
    const freqs = [523.25, 659.25, 783.99, 987.77, 1174.66];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      const start = now + i * 0.14;
      osc.frequency.setValueAtTime(f, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.05 - i * 0.005, start + 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 4.5);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 4.7);
    });
  }

  public update(
    progress: number,
    collisionStart: number,
    impact: number,
    flightStart: number,
    titleRevealStart: number
  ): void {
    // Allow re-triggering if user scrubbed backwards behind a cue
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

    // Dynamic ambient cosmic rumble & airy space pad
    let droneTarget = 0.075;
    let freqTarget = 88;
    let padTarget = 0.048;

    if (progress >= collisionStart && progress < impact) {
      const t = (progress - collisionStart) / Math.max(0.01, impact - collisionStart);
      droneTarget = 0.12 + Math.pow(t, 1.45) * 0.34;
      freqTarget = 98 + Math.pow(t, 1.45) * 210;
      padTarget = 0.05 + t * 0.045;
    } else if (progress >= impact && progress < titleRevealStart) {
      droneTarget = 0.24;
      freqTarget = 168;
      padTarget = 0.068;
    } else if (progress >= titleRevealStart) {
      droneTarget = 0.032;
      freqTarget = 68;
      padTarget = 0.025;
    }

    this.droneGain.gain.setTargetAtTime(droneTarget, now, 0.18);
    this.droneFilter.frequency.setTargetAtTime(freqTarget, now, 0.18);
    this.padGain.gain.setTargetAtTime(padTarget, now, 0.28);

    // One-shot cues crossing forward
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
