import { TIMELINE_MARKERS } from '../data/scenes';

interface BigBangTransitionProps {
  progress: number;
  reducedMotion: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Full-screen massive Big Bang cosmic explosion optical layer synchronized with:
 * - Two colliding universes impact peak
 * - Triple expanding shockwave rings (blazing ivory-gold, deep cosmic blue, outer amber halo)
 * - Dual counter-rotating volumetric light rays
 * - Anamorphic horizontal cinema lens flare & brief blinding supernova birth flash
 */
export function BigBangTransition({ progress, reducedMotion }: BigBangTransitionProps) {
  const { collisionStart, collisionImpact, bigBangPeak, bigBangEnd } = TIMELINE_MARKERS;
  if (progress < collisionStart + 0.04 || progress > bigBangEnd + 0.04) {
    return null;
  }

  const buildT = smoothstep(collisionStart + 0.04, bigBangPeak, progress);
  const expandT = smoothstep(bigBangPeak, bigBangEnd + 0.02, progress);
  const overallFade =
    smoothstep(collisionStart + 0.04, collisionImpact, progress) *
    (1 - smoothstep(bigBangPeak + 0.02, bigBangEnd + 0.02, progress));

  // Intense full-screen blinding golden-white supernova detonation flash
  const flashPeak =
    Math.exp(-Math.pow((progress - bigBangPeak) / 0.028, 2)) * 1.0;

  // Triple expanding shockwave ring radii
  const ring1Scale = 0.08 + Math.pow(expandT, 0.65) * 5.2;
  const ring2Scale = 0.06 + Math.pow(Math.max(0, expandT - 0.04), 0.72) * 4.3;
  const ring3Scale = 0.05 + Math.pow(Math.max(0, expandT - 0.09), 0.78) * 3.6;

  const ringBaseOpacity =
    smoothstep(collisionImpact - 0.005, bigBangPeak + 0.01, progress) *
    (1 - smoothstep(0.18, 1.0, expandT));

  // Colossal horizontal anamorphic streak
  const streakScaleX = 0.25 + buildT * 1.1 + expandT * 2.2;
  const streakOpacity =
    smoothstep(collisionStart + 0.06, bigBangPeak, progress) *
    (1 - smoothstep(bigBangPeak + 0.015, bigBangEnd, progress));

  // Subtle brief impact tremor right on collision burst
  const shakeEnv = reducedMotion
    ? 0
    : Math.exp(-Math.pow((progress - bigBangPeak) / 0.016, 2));
  const shakeX = Math.sin(progress * 920) * 10 * shakeEnv;
  const shakeY = Math.cos(progress * 1140) * 7 * shakeEnv;

  return (
    <div
      className="fixed inset-0 z-[6] pointer-events-none overflow-hidden"
      style={{
        transform: `translate(${shakeX}px, ${shakeY}px)`,
        willChange: 'transform',
      }}
      aria-hidden="true"
    >
      {/* Volumetric golden-white light rays sweeping full screen */}
      <div
        className="absolute left-1/2 top-1/2 w-[180vmax] h-[180vmax]"
        style={{
          opacity: overallFade * (0.38 + expandT * 0.62),
          transform: `translate(-50%, -50%) scale(${0.5 + expandT * 1.1}) rotate(${expandT * 22}deg)`,
          background:
            'repeating-conic-gradient(from 0deg, rgba(255,244,214,0.34) 0deg 3.5deg, rgba(96,158,255,0.12) 3.5deg 7deg, rgba(0,0,0,0) 7deg 18deg)',
          maskImage:
            'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 32%, rgba(0,0,0,0) 68%)',
          WebkitMaskImage:
            'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 32%, rgba(0,0,0,0) 68%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Counter-rotating deep blue cosmic energy rays */}
      <div
        className="absolute left-1/2 top-1/2 w-[170vmax] h-[170vmax]"
        style={{
          opacity: overallFade * (0.28 + expandT * 0.48),
          transform: `translate(-50%, -50%) scale(${0.45 + expandT * 1.0}) rotate(${-expandT * 18}deg)`,
          background:
            'repeating-conic-gradient(from 12deg, rgba(105,168,255,0.28) 0deg 4deg, rgba(255,212,128,0.14) 4deg 8deg, rgba(0,0,0,0) 8deg 24deg)',
          maskImage:
            'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 38%, rgba(0,0,0,0) 72%)',
          WebkitMaskImage:
            'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 38%, rgba(0,0,0,0) 72%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Shockwave Ring 1: Blazing Golden-White Leading Blast Front */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{
          width: '44vmin',
          height: '44vmin',
          opacity: ringBaseOpacity * 0.96,
          transform: `translate(-50%, -50%) scale(${ring1Scale})`,
          border: '3px solid rgba(255,247,224,0.95)',
          boxShadow:
            '0 0 68px rgba(255,204,108,0.85), inset 0 0 54px rgba(255,232,174,0.62)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Shockwave Ring 2: Deep Electric Sapphire Cosmic Energy Wave */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{
          width: '42vmin',
          height: '42vmin',
          opacity: ringBaseOpacity * 0.85,
          transform: `translate(-50%, -50%) scale(${ring2Scale})`,
          border: '2.5px solid rgba(110,178,255,0.9)',
          boxShadow:
            '0 0 72px rgba(64,132,255,0.75), inset 0 0 48px rgba(118,184,255,0.45)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Shockwave Ring 3: Fiery Molten Atmospheric Energy Echo */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{
          width: '38vmin',
          height: '38vmin',
          opacity: ringBaseOpacity * 0.78,
          transform: `translate(-50%, -50%) scale(${ring3Scale})`,
          border: '2.5px solid rgba(255,148,54,0.88)',
          boxShadow: '0 0 68px rgba(255,108,32,0.72), inset 0 0 42px rgba(255,168,72,0.42)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Colossal horizontal anamorphic cinema lens flare */}
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: '100vw',
          height: '22vh',
          opacity: streakOpacity * 0.92,
          transform: `translate(-50%, -50%) scaleX(${streakScaleX})`,
          background:
            'radial-gradient(ellipse at center, rgba(255,253,245,0.98) 0%, rgba(255,212,126,0.74) 18%, rgba(255,124,48,0.34) 36%, rgba(86,154,255,0.3) 56%, rgba(0,0,0,0) 78%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Singularity detonation core */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{
          width: '28vmin',
          height: '28vmin',
          opacity: overallFade,
          transform: `translate(-50%, -50%) scale(${0.35 + Math.pow(buildT, 2) * 1.45 + expandT * 5.5})`,
          background:
            'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,232,178,0.95) 22%, rgba(255,136,52,0.52) 42%, rgba(92,158,255,0.42) 60%, rgba(12,18,38,0) 80%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Full-screen blinding golden-white supernova flash dissolving into the newly born universe */}
      <div
        className="absolute inset-0"
        style={{
          opacity: flashPeak * 0.92,
          background:
            'radial-gradient(circle at 50% 50%, #FFFFFF 0%, rgba(255,236,196,0.94) 32%, rgba(255,152,68,0.56) 60%, rgba(120,178,255,0.42) 82%, rgba(22,34,74,0.32) 100%)',
        }}
      />
    </div>
  );
}
