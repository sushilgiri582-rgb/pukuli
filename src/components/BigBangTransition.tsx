import { TIMELINE_MARKERS } from '../data/scenes';

interface BigBangTransitionProps {
  progress: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Optical cinema layer accompanying the 3D WebGL Big Bang particle explosion:
 * 1) Cosmic light convergence into a luminous pinpoint singularity
 * 2) Expanding warm-gold shockwave ring + anamorphic horizontal lens flare
 * 3) Soft golden wash opening smoothly into the illuminated Christmas cottage
 */
export function BigBangTransition({ progress }: BigBangTransitionProps) {
  const { bigBangConvergeStart, bigBangBurstPeak, bigBangEnd } = TIMELINE_MARKERS;
  if (progress < bigBangConvergeStart - 0.01 || progress > bigBangEnd + 0.03) {
    return null;
  }

  // Phase 1: Inward convergence toward singularity
  const convergeT = smoothstep(bigBangConvergeStart, bigBangBurstPeak, progress);
  // Phase 2: Outward burst & golden wash fade into cottage sanctuary
  const expandT = smoothstep(bigBangBurstPeak, bigBangEnd, progress);
  const overallFade =
    smoothstep(bigBangConvergeStart, bigBangConvergeStart + 0.02, progress) *
    (1 - smoothstep(bigBangBurstPeak + 0.015, bigBangEnd + 0.015, progress));

  // Sharp brilliant flash right at peak burst
  const flashPeak =
    Math.exp(-Math.pow((progress - bigBangBurstPeak) / 0.022, 2)) * 0.96;

  // Expanding shockwave ring diameter & thinness
  const ringScale = 0.08 + Math.pow(expandT, 0.72) * 3.8;
  const ringOpacity = (1 - smoothstep(0.05, 0.95, expandT)) * smoothstep(bigBangBurstPeak - 0.008, bigBangBurstPeak + 0.01, progress);

  // Singularity core size grows tightly during convergence then blooms outward
  const coreScale = progress < bigBangBurstPeak
    ? 0.25 + Math.pow(convergeT, 2) * 1.15
    : 1.4 + expandT * 5.2;

  // Anamorphic cinema light streak
  const streakScaleX = 0.12 + convergeT * 0.9 + expandT * 1.9;
  const streakOpacity =
    smoothstep(bigBangConvergeStart + 0.015, bigBangBurstPeak, progress) *
    (1 - smoothstep(bigBangBurstPeak + 0.005, bigBangEnd - 0.005, progress));

  return (
    <div
      className="fixed inset-0 z-[5] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle dark cosmic pinch right before singularity burst */}
      <div
        className="absolute inset-0"
        style={{
          opacity: convergeT * (1 - expandT) * 0.45,
          background:
            'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 14%, rgba(3,4,10,0.88) 78%)',
        }}
      />

      {/* Luminous expanding cosmic rays */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160vmax] h-[160vmax]"
        style={{
          opacity: overallFade * (0.28 + expandT * 0.45),
          transform: `translate(-50%, -50%) scale(${0.45 + expandT * 0.9}) rotate(${expandT * 14}deg)`,
          background:
            'repeating-conic-gradient(from 0deg, rgba(255,232,182,0.22) 0deg 3deg, rgba(255,205,120,0.03) 3deg 11deg, rgba(255,245,220,0.16) 11deg 13deg, rgba(0,0,0,0) 13deg 24deg)',
          maskImage:
            'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 28%, rgba(0,0,0,0) 64%)',
          WebkitMaskImage:
            'radial-gradient(circle, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 28%, rgba(0,0,0,0) 64%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Primary champagne-gold expanding shockwave ring */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{
          width: '48vmin',
          height: '48vmin',
          opacity: ringOpacity * 0.88,
          transform: `translate(-50%, -50%) scale(${ringScale})`,
          border: '2px solid rgba(255,238,200,0.82)',
          boxShadow:
            '0 0 42px rgba(240,185,96,0.68), inset 0 0 36px rgba(255,220,152,0.45)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Secondary soft sapphire-gold cosmic wave trailing behind */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{
          width: '40vmin',
          height: '40vmin',
          opacity: ringOpacity * 0.56,
          transform: `translate(-50%, -50%) scale(${Math.max(0.05, ringScale * 0.72)})`,
          border: '1.5px solid rgba(205,226,255,0.65)',
          boxShadow: '0 0 32px rgba(155,198,255,0.38)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Anamorphic cinema horizontal lens streak */}
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: '90vw',
          height: '18vh',
          opacity: streakOpacity * 0.82,
          transform: `translate(-50%, -50%) scaleX(${streakScaleX})`,
          background:
            'radial-gradient(ellipse at center, rgba(255,250,238,0.92) 0%, rgba(255,212,138,0.52) 22%, rgba(220,158,68,0.14) 55%, rgba(0,0,0,0) 78%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Brilliant singularity core */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{
          width: '18vmin',
          height: '18vmin',
          opacity: overallFade,
          transform: `translate(-50%, -50%) scale(${coreScale})`,
          background:
            'radial-gradient(circle, rgba(255,255,250,1) 0%, rgba(255,234,188,0.88) 20%, rgba(235,172,82,0.44) 48%, rgba(18,12,8,0) 76%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Full-frame golden-ivory burst peak dissolving seamlessly into the cottage */}
      <div
        className="absolute inset-0"
        style={{
          opacity: flashPeak,
          background:
            'radial-gradient(circle at 50% 50%, #FFFDF8 0%, rgba(255,234,192,0.92) 38%, rgba(212,154,72,0.55) 78%, rgba(26,15,8,0.22) 100%)',
        }}
      />
    </div>
  );
}
