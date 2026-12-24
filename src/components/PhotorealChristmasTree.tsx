import { useMemo } from 'react';
import { SCENE_ASSETS } from '../data/scenes';

interface PhotorealChristmasTreeProps {
  /** 0 = empty floor space, 1 = fully grown evergreen tree with star */
  growthProgress: number;
  /** 0 = bulbs off, 1 = all lights illuminated bottom-to-top and twinkling */
  lightWaveProgress: number;
  opacity: number;
  reducedMotion: boolean;
}

interface TreeBokehSpec {
  x: number;
  y: number;
  heightNorm: number; // 0 bottom .. 1 top for progressive wave
  size: 'tiny' | 'medium' | 'large';
  anim: 'bulbTwinkleA' | 'bulbTwinkleB' | 'bulbTwinkleC';
  duration: number;
  delay: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Displays the photorealistic studio-photographed natural Nordmann fir Christmas tree.
 * - Pure obsidian background blends seamlessly via lighten + soft feathered mask into the cottage.
 * - Grows strictly from floor level upwards, starting slow and gradually accelerating.
 * - Lights illuminate progressively from bottom to top and twinkle independently.
 * - Rotates with a gentle, regal slow perspective sway once completely grown.
 */
export function PhotorealChristmasTree({
  growthProgress,
  lightWaveProgress,
  opacity,
  reducedMotion,
}: PhotorealChristmasTreeProps) {
  const g = clamp01(growthProgress);
  const lw = clamp01(lightWaveProgress);

  // Accelerating upward growth curve (slow & gentle at bottom, smoothly faster toward top)
  const accelGrowth = g * g * 0.45 + g * 0.55;
  const revealTopPct = (1 - accelGrowth) * 100;

  // Floor seed light before/during initial emergence
  const seedOpacity = smoothstep(0.0, 0.08, g) * (1 - smoothstep(0.14, 0.42, g));

  // Star topper radiant bloom once top forms
  const starBloom = smoothstep(0.84, 1.0, g);

  const bokehLights = useMemo<TreeBokehSpec[]>(() => {
    const raw: Array<[number, number]> = [
      // Bottom broad boughs
      [28, 79], [38, 81], [49, 80], [60, 82], [71, 78],
      [24, 71], [35, 73], [46, 72], [58, 73], [69, 71], [77, 73],
      // Lower-mid boughs
      [31, 63], [42, 65], [53, 62], [65, 64], [73, 61],
      [34, 54], [45, 56], [56, 55], [67, 53],
      // Mid-upper boughs
      [38, 46], [49, 48], [61, 45],
      [40, 39], [51, 38], [60, 40],
      // Upper crown boughs
      [44, 31], [54, 32], [48, 25], [53, 24],
    ];
    const anims: TreeBokehSpec['anim'][] = ['bulbTwinkleA', 'bulbTwinkleB', 'bulbTwinkleC'];
    return raw.map(([x, y], i) => {
      const seed = (i * 59 + 13) % 100;
      const size: TreeBokehSpec['size'] = seed < 46 ? 'tiny' : seed < 80 ? 'medium' : 'large';
      return {
        x,
        y,
        heightNorm: clamp01((84 - y) / 62),
        size,
        anim: anims[(i * 5 + (seed % 3)) % 3],
        duration: Number((1.85 + ((i * 29) % 35) * 0.1).toFixed(2)),
        delay: Number((-((i * 1.13) % 4.8)).toFixed(2)),
      };
    });
  }, []);

  if (opacity <= 0.004) return null;

  const isComplete = g >= 0.96 && !reducedMotion;

  return (
    <div
      className="pointer-events-none relative flex items-end justify-center mx-auto select-none"
      style={{
        width: 'min(450px, 78vw, 52vh)',
        aspectRatio: '3 / 4',
        opacity,
      }}
    >
      {/* Warm golden atmospheric aura framing the decorated evergreen boughs */}
      <div
        className="absolute inset-x-[4%] bottom-[8%] top-[12%] rounded-full pointer-events-none"
        style={{
          opacity: smoothstep(0.18, 0.9, lw) * 0.42,
          background:
            'radial-gradient(ellipse at center, rgba(255,196,96,0.34) 0%, rgba(235,146,52,0.12) 48%, rgba(0,0,0,0) 76%)',
          mixBlendMode: 'screen',
        }}
      />
      {/* Subtle grounded golden floor contact glow */}
      <div
        className="absolute bottom-[1%] left-1/2 -translate-x-1/2 w-[78%] h-[12%] rounded-full"
        style={{
          opacity: smoothstep(0.02, 0.25, g) * 0.65,
          background:
            'radial-gradient(ellipse at center, rgba(255,186,88,0.34) 0%, rgba(16,8,3,0.45) 54%, rgba(0,0,0,0) 78%)',
        }}
      />

      {/* Tiny warm golden seed of light at floor level as tree begins to grow */}
      {seedOpacity > 0.01 && (
        <div
          className="absolute bottom-[6%] left-1/2 -translate-x-1/2 w-24 h-24 rounded-full"
          style={{
            opacity: seedOpacity,
            background:
              'radial-gradient(circle, rgba(255,250,232,0.95) 0%, rgba(242,188,92,0.6) 34%, rgba(242,168,68,0) 72%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Gentle slow 3D perspective rotation container active after tree fully forms */}
      <div
        className={`relative w-full h-full ${isComplete ? 'animate-tree-regal-turn' : ''}`}
        style={{
          transformOrigin: '50% 92%',
          willChange: 'transform',
        }}
      >
        {/* Progressive bottom-to-top feathered growth reveal mask */}
        <div
          className="relative w-full h-full"
          style={{
            clipPath: `inset(${revealTopPct}% 0% 0% 0%)`,
            WebkitClipPath: `inset(${revealTopPct}% 0% 0% 0%)`,
            transition: 'clip-path 120ms linear',
          }}
        >
          <img
            src={SCENE_ASSETS.christmasTree}
            alt="Natural decorated Christmas evergreen tree"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain object-bottom"
            style={{
              mixBlendMode: 'lighten',
              filter: `brightness(${0.92 + lw * 0.16}) contrast(1.06)`,
              maskImage:
                'radial-gradient(ellipse 46% 49% at 50% 51%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 46% 49% at 50% 51%, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)',
            }}
          />

          {/* Soft golden advancing growth rim tracing upward edge */}
          {g > 0.04 && g < 0.96 && (
            <div
              className="absolute inset-x-[12%] h-12 pointer-events-none"
              style={{
                top: `calc(${revealTopPct}% - 18px)`,
                background:
                  'radial-gradient(ellipse at center, rgba(255,226,158,0.52) 0%, rgba(255,190,92,0.16) 48%, rgba(0,0,0,0) 76%)',
                mixBlendMode: 'screen',
              }}
            />
          )}

          {/* Independently twinkling warm Christmas lights illuminating bottom-to-top */}
          {bokehLights.map((b, idx) => {
            const bulbThreshold = b.heightNorm * 0.84;
            const waveOn = smoothstep(bulbThreshold, bulbThreshold + 0.18, lw);
            if (waveOn <= 0.01) return null;
            const sizePx = b.size === 'tiny' ? 14 : b.size === 'medium' ? 22 : 30;
            return (
              <div
                key={idx}
                className="bulb-light absolute pointer-events-none"
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  width: `${sizePx}px`,
                  height: `${sizePx}px`,
                  opacity: waveOn,
                  transform: 'translate(-50%, -50%)',
                  animation: reducedMotion
                    ? 'none'
                    : `${b.anim} ${b.duration}s ease-in-out ${b.delay}s infinite`,
                }}
              >
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,253,242,0.95) 0%, rgba(255,214,132,0.58) 30%, rgba(255,176,72,0) 72%)',
                    mixBlendMode: 'screen',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Radiant star bloom crowning the golden Bethlehem star at top */}
        {starBloom > 0.01 && (
          <div
            className="animate-hearth absolute pointer-events-none rounded-full"
            style={{
              left: '50%',
              top: '11.5%',
              width: '32%',
              height: '24%',
              opacity: starBloom * 0.88,
              background:
                'radial-gradient(circle, rgba(255,252,238,0.85) 0%, rgba(248,204,114,0.38) 36%, rgba(248,186,88,0) 72%)',
              mixBlendMode: 'screen',
              animationDuration: '4.4s',
            }}
          />
        )}
      </div>
    </div>
  );
}
