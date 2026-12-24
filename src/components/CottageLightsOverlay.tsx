import { useMemo } from 'react';
import { SCENE_ASSETS } from '../data/scenes';

interface CottageLightsOverlayProps {
  opacity: number;
  scale: number;
  reducedMotion: boolean;
}

interface BulbSpec {
  x: number;
  y: number;
  size: 'small' | 'medium' | 'large';
  anim: 'bulbTwinkleA' | 'bulbTwinkleB' | 'bulbTwinkleC';
  duration: number;
  delay: number;
  tint: 'gold' | 'warmWhite';
}

interface GlowPool {
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  color: string;
}

interface FlakeSpec {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  layer: 'far' | 'mid' | 'near';
}

/**
 * Bright, warmly illuminated outdoor winter Christmas village hero:
 * - Rich glowing ambient pools illuminating snow, cottages, roofs, windows & garden trees
 * - Crisp twinkling golden & soft-white bulb cores + lush halos across all 5 cottages & 5 trees
 * - Flickering garden & pathway lanterns
 * - Multi-depth continuous snowfall
 */
export function CottageLightsOverlay({
  opacity,
  scale,
  reducedMotion,
}: CottageLightsOverlayProps) {
  // Broad warm pools casting light onto snow, cottage facades, windows, trees & garden pathways
  const glowPools = useMemo<GlowPool[]>(
    () => [
      // Magnificent central Christmas tree radiance lighting surrounding snow
      { x: 50.0, y: 42.0, w: 26, h: 48, opacity: 0.56, color: 'rgba(255,210,118,0.5)' },
      // Left foreground cottage windows, doorway & snow roof glow
      { x: 15.5, y: 46.0, w: 20, h: 28, opacity: 0.48, color: 'rgba(255,196,98,0.48)' },
      // Mid-left cottage warm glow
      { x: 35.8, y: 44.0, w: 14, h: 20, opacity: 0.42, color: 'rgba(255,204,112,0.42)' },
      // Mid-right cottage warm glow
      { x: 64.5, y: 40.0, w: 16, h: 24, opacity: 0.44, color: 'rgba(255,202,108,0.44)' },
      // Far-right cottage warm glow
      { x: 84.5, y: 44.0, w: 18, h: 28, opacity: 0.48, color: 'rgba(255,194,96,0.46)' },
      // Left foreground garden tree & pathway light pool
      { x: 9.0, y: 74.0, w: 18, h: 26, opacity: 0.44, color: 'rgba(255,212,126,0.42)' },
      // Right foreground garden tree & festoon bench pool
      { x: 68.5, y: 70.0, w: 24, h: 30, opacity: 0.46, color: 'rgba(255,210,122,0.44)' },
      // Stone garden archway pool
      { x: 34.5, y: 66.0, w: 14, h: 18, opacity: 0.42, color: 'rgba(255,216,138,0.42)' },
    ],
    []
  );

  // Crisp glowing bulbs across the main tree, all 4 smaller trees, all 5 cottages, roofs, windows, festoons & archway
  const lights = useMemo<BulbSpec[]>(() => {
    const anchors: Array<[number, number, 'gold' | 'warmWhite']> = [
      // Main tree star & boughs (dense joyful sparkle)
      [50.0, 17.4, 'warmWhite'],
      [48.2, 24.5, 'gold'], [51.8, 25.4, 'warmWhite'], [49.8, 29.8, 'gold'],
      [46.8, 33.4, 'warmWhite'], [53.2, 34.2, 'gold'], [49.2, 38.6, 'warmWhite'],
      [45.0, 42.2, 'gold'], [54.6, 43.0, 'warmWhite'], [48.2, 47.2, 'gold'], [52.4, 48.0, 'gold'],
      [43.8, 52.8, 'warmWhite'], [49.8, 54.5, 'gold'], [56.2, 54.2, 'warmWhite'],
      [45.6, 59.0, 'gold'], [53.6, 59.6, 'warmWhite'],
      // Left foreground cottage roofline & glowing windows
      [9.4, 34.0, 'warmWhite'], [13.2, 28.2, 'gold'], [19.4, 24.2, 'warmWhite'], [22.8, 31.8, 'gold'],
      [26.2, 41.2, 'warmWhite'], [14.2, 49.0, 'gold'], [19.4, 52.0, 'gold'],
      // Mid-left cottage roofline & window
      [31.0, 39.2, 'warmWhite'], [36.2, 30.8, 'gold'], [40.8, 37.8, 'warmWhite'], [37.4, 47.8, 'gold'],
      // Mid-right cottage roofline & windows
      [60.2, 36.2, 'warmWhite'], [64.6, 26.8, 'gold'], [69.8, 35.8, 'warmWhite'],
      [62.2, 45.2, 'gold'], [67.4, 46.0, 'gold'],
      // Far-right cottage roofline & glowing windows
      [78.0, 36.8, 'warmWhite'], [84.4, 25.0, 'gold'], [91.4, 36.4, 'warmWhite'],
      [81.8, 49.2, 'gold'], [88.6, 50.2, 'gold'],
      // Left foreground decorated garden tree
      [8.6, 61.8, 'warmWhite'], [6.4, 70.8, 'gold'], [11.4, 73.2, 'warmWhite'],
      [5.4, 80.5, 'gold'], [9.8, 82.0, 'warmWhite'], [13.6, 84.8, 'gold'],
      // Mid-right decorated garden tree
      [66.2, 61.6, 'warmWhite'], [63.8, 70.2, 'gold'], [68.8, 72.2, 'warmWhite'],
      [64.8, 79.8, 'gold'], [69.4, 80.6, 'gold'],
      // Festoon lights draped between trees on right garden
      [72.6, 56.2, 'gold'], [76.2, 57.6, 'warmWhite'], [80.0, 58.6, 'gold'],
      [83.8, 58.8, 'warmWhite'], [87.6, 57.6, 'gold'], [91.4, 55.2, 'warmWhite'], [95.0, 53.6, 'gold'],
      // Stone garden archway lights
      [30.2, 58.8, 'warmWhite'], [32.6, 56.6, 'gold'], [35.4, 56.0, 'warmWhite'], [37.8, 57.6, 'gold'],
    ];

    const anims: BulbSpec['anim'][] = ['bulbTwinkleA', 'bulbTwinkleB', 'bulbTwinkleC'];
    return anchors.map(([x, y, tint], i) => {
      const seed = (i * 59 + 19) % 100;
      return {
        x,
        y,
        tint,
        size: i === 0 ? 'large' : seed < 40 ? 'small' : seed < 78 ? 'medium' : 'large',
        anim: anims[(i * 5 + (seed % 3)) % 3],
        duration: Number((1.9 + ((i * 23) % 30) * 0.1).toFixed(2)),
        delay: Number((-((i * 1.13) % 4.5)).toFixed(2)),
      };
    });
  }, []);

  // Warm flickering path lanterns, porch lamps & garden candle halos
  const lanterns = useMemo(
    () => [
      { x: 29.8, y: 92.2, size: 78, dur: 2.8, delay: -0.4 },
      { x: 74.2, y: 94.5, size: 74, dur: 3.1, delay: -1.3 },
      { x: 49.8, y: 70.5, size: 68, dur: 2.6, delay: -0.9 },
      { x: 86.2, y: 88.2, size: 72, dur: 3.3, delay: -1.7 },
      { x: 20.6, y: 50.8, size: 76, dur: 2.9, delay: -0.2 },
      { x: 30.2, y: 69.2, size: 64, dur: 2.5, delay: -1.1 },
      { x: 39.2, y: 70.2, size: 64, dur: 2.7, delay: -2.0 },
    ],
    []
  );

  // Three depth layers of continuous falling snow
  const snowFlakes = useMemo<FlakeSpec[]>(() => {
    const out: FlakeSpec[] = [];
    for (let i = 0; i < 30; i++) {
      out.push({
        left: (i * 17.9 + 2) % 98,
        size: 1.4 + (i % 2) * 0.8,
        duration: 12 + (i % 6) * 2.1,
        delay: -((i * 1.9) % 14),
        opacity: 0.36 + (i % 3) * 0.1,
        layer: 'far',
      });
    }
    for (let i = 0; i < 20; i++) {
      out.push({
        left: (i * 23.3 + 5) % 97,
        size: 2.4 + (i % 3) * 0.9,
        duration: 8.2 + (i % 5) * 1.6,
        delay: -((i * 1.4) % 10),
        opacity: 0.56 + (i % 3) * 0.12,
        layer: 'mid',
      });
    }
    for (let i = 0; i < 8; i++) {
      out.push({
        left: (i * 31.7 + 7) % 95,
        size: 4.0 + (i % 2) * 1.4,
        duration: 6.2 + (i % 4) * 1.2,
        delay: -((i * 1.1) % 7),
        opacity: 0.44 + (i % 3) * 0.1,
        layer: 'near',
      });
    }
    return out;
  }, []);

  if (opacity <= 0.004) return null;

  const groundedScale = Math.min(1.04, Math.max(1.0, scale));

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center bg-[#060B18]"
      style={{ opacity }}
      aria-hidden="true"
    >
      <div
        className="relative flex-none"
        style={{
          width: 'max(100vw, 177.78vh)',
          height: 'max(56.25vw, 100vh)',
          transform: `scale(${groundedScale})`,
          transformOrigin: '50% 48%',
        }}
      >
        <img
          src={SCENE_ASSETS.outdoorVillageHero}
          alt="Brightly illuminated snow-covered outdoor winter Christmas village with five glowing cottages, five decorated Christmas trees, gardens, lanterns, and classic Santa Claus figures"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none"
          style={{ filter: 'brightness(1.09) saturate(1.08) contrast(1.03)' }}
        />

        {/* Broad warm glowing light pools illuminating snow, trees, windows & cottages */}
        {glowPools.map((pool, idx) => (
          <div
            key={`pool-${idx}`}
            className="animate-hearth absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
            style={{
              left: `${pool.x}%`,
              top: `${pool.y}%`,
              width: `${pool.w}%`,
              height: `${pool.h}%`,
              opacity: pool.opacity,
              background: `radial-gradient(ellipse at center, ${pool.color} 0%, rgba(255,180,76,0.16) 48%, rgba(0,0,0,0) 76%)`,
              mixBlendMode: 'screen',
              animationDuration: `${4.2 + (idx % 3) * 0.9}s`,
              animationDelay: `${-(idx * 0.8)}s`,
            }}
          />
        ))}

        {/* Warm flickering garden & pathway lantern halos */}
        {lanterns.map((l, idx) => (
          <div
            key={`lantern-${idx}`}
            className="animate-candle absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
            style={{
              left: `${l.x}%`,
              top: `${l.y}%`,
              width: `${l.size}px`,
              height: `${l.size}px`,
              background:
                'radial-gradient(circle, rgba(255,248,220,0.92) 0%, rgba(255,204,96,0.52) 32%, rgba(255,148,42,0) 74%)',
              mixBlendMode: 'screen',
              animationDuration: `${l.dur}s`,
              animationDelay: `${l.delay}s`,
            }}
          />
        ))}

        {/* Crisp bright warm-golden & soft-white twinkling Christmas bulbs */}
        {lights.map((b, idx) => {
          const haloPx = idx === 0 ? 74 : b.size === 'small' ? 22 : b.size === 'medium' ? 32 : 46;
          const corePx = idx === 0 ? 11 : b.size === 'small' ? 4 : b.size === 'medium' ? 6 : 8;
          const rim = b.tint === 'warmWhite' ? 'rgba(255,244,214,0.72)' : 'rgba(255,202,94,0.76)';
          return (
            <div
              key={`light-${idx}`}
              className="bulb-light absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center rounded-full"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${haloPx}px`,
                height: `${haloPx}px`,
                background: `radial-gradient(circle, rgba(255,255,250,0.95) 0%, ${rim} 28%, rgba(255,168,58,0) 74%)`,
                mixBlendMode: 'screen',
                animation: reducedMotion
                  ? 'none'
                  : `${b.anim} ${b.duration}s ease-in-out ${b.delay}s infinite`,
              }}
            >
              <span
                className="rounded-full"
                style={{
                  width: `${corePx}px`,
                  height: `${corePx}px`,
                  backgroundColor: '#FFFDF5',
                  boxShadow: `0 0 ${corePx * 2}px ${b.tint === 'warmWhite' ? '#FFF4D8' : '#FFC65C'}`,
                }}
              />
            </div>
          );
        })}

        {/* Multi-depth continuous snowfall catching warm village light */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          {snowFlakes.map((f, idx) => (
            <span
              key={`flake-${idx}`}
              className="window-flake absolute rounded-full"
              style={{
                left: `${f.left}%`,
                top: 0,
                width: `${f.size}px`,
                height: `${f.size}px`,
                backgroundColor: f.layer === 'near' ? '#FFF8EB' : '#F4F8FF',
                opacity: f.opacity,
                boxShadow:
                  f.layer === 'near' ? '0 0 7px rgba(255,228,176,0.55)' : 'none',
                animation: reducedMotion
                  ? 'none'
                  : `windowSnowDrift ${f.duration}s linear ${f.delay}s infinite`,
              }}
            />
          ))}
        </div>

        {/* Gentle sky-only contrast veil for golden hero title — keeps village bright & clear */}
        <div
          className="fixed inset-x-0 top-0 h-[30vh] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,9,22,0.46) 0%, rgba(4,9,22,0.12) 60%, rgba(4,9,22,0) 100%)',
          }}
        />
      </div>
    </div>
  );
}
