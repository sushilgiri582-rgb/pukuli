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
  size: 'tiny' | 'medium' | 'large';
  anim: 'bulbTwinkleA' | 'bulbTwinkleB' | 'bulbTwinkleC';
  duration: number;
  delay: number;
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
 * Expansive, crisp outdoor winter Christmas village sanctuary backdrop:
 * - Multiple snow-covered alpine cottages with warm glowing windows & wreaths
 * - One magnificent central Christmas tree + several smaller decorated trees
 * - Spacious snow-covered winter gardens, stone archway, benches, lanterns & Santa figures
 * - Multi-depth continuous falling snow & naturally twinkling outdoor Christmas lights
 *
 * Crisp, grounded photographic clarity — zero watery distortion or blurry overlays.
 */
export function CottageLightsOverlay({
  opacity,
  scale,
  reducedMotion,
}: CottageLightsOverlayProps) {
  // Hand-mapped warm twinkling fairy lights across the main tree, garden trees, cottage roofs, arch & festoon strings
  const lights = useMemo<BulbSpec[]>(() => {
    const anchors: Array<[number, number]> = [
      // Magnificent main centerpiece tree star & boughs
      [50.0, 17.6], [48.2, 26.8], [52.0, 29.0], [46.5, 36.2], [53.2, 38.4],
      [44.6, 46.8], [50.4, 43.2], [55.4, 47.4], [43.8, 55.6], [51.8, 53.8], [56.8, 57.5],
      // Left foreground decorated garden tree
      [8.6, 62.5], [6.2, 72.0], [11.4, 74.5], [7.8, 82.8], [13.2, 85.2],
      // Mid-right decorated garden tree
      [66.2, 62.2], [63.8, 71.0], [68.8, 73.5], [65.4, 80.5],
      // Distant left & right cottage decorated pines
      [27.2, 52.5], [36.2, 48.0], [69.5, 48.2],
      // Festoon lights draped between trees on the right
      [73.2, 56.4], [76.8, 57.8], [80.6, 58.6], [84.4, 58.8], [88.2, 57.4], [91.8, 54.8],
      // Stone garden archway lights
      [30.5, 58.2], [33.8, 56.2], [37.4, 57.2],
      // Cottage eaves warm sparkles
      [12.5, 29.5], [19.4, 24.5], [24.2, 38.2], [39.0, 28.5], [66.2, 26.2], [84.8, 25.4],
    ];
    const anims: BulbSpec['anim'][] = ['bulbTwinkleA', 'bulbTwinkleB', 'bulbTwinkleC'];
    return anchors.map(([x, y], i) => {
      const seed = (i * 61 + 17) % 100;
      return {
        x,
        y,
        size: i === 0 ? 'large' : seed < 48 ? 'tiny' : seed < 82 ? 'medium' : 'large',
        anim: anims[(i * 5 + (seed % 3)) % 3],
        duration: Number((2.0 + ((i * 29) % 34) * 0.1).toFixed(2)),
        delay: Number((-((i * 1.17) % 4.8)).toFixed(2)),
      };
    });
  }, []);

  // Warm flickering garden & porch path lantern halos
  const lanterns = useMemo(
    () => [
      { x: 29.8, y: 92.2, size: 54, dur: 2.8, delay: -0.4 }, // foreground left path lantern
      { x: 74.2, y: 94.5, size: 52, dur: 3.1, delay: -1.3 }, // foreground right path lantern
      { x: 49.8, y: 70.5, size: 46, dur: 2.6, delay: -0.9 }, // square path lantern
      { x: 86.2, y: 88.2, size: 48, dur: 3.3, delay: -1.7 }, // bench lantern
      { x: 20.6, y: 50.8, size: 56, dur: 2.9, delay: -0.2 }, // left cottage door lantern
      { x: 30.2, y: 69.2, size: 44, dur: 2.5, delay: -1.1 }, // arch lantern left
      { x: 39.2, y: 70.2, size: 44, dur: 2.7, delay: -2.0 }, // arch lantern right
    ],
    []
  );

  // Three distinct depth layers of continuous realistic winter snowfall
  const snowFlakes = useMemo<FlakeSpec[]>(() => {
    const out: FlakeSpec[] = [];
    // Far gentle flakes
    for (let i = 0; i < 34; i++) {
      out.push({
        left: (i * 17.9 + 2) % 98,
        size: 1.4 + (i % 2) * 0.8,
        duration: 12 + (i % 6) * 2.1,
        delay: -((i * 1.9) % 14),
        opacity: 0.34 + (i % 3) * 0.1,
        layer: 'far',
      });
    }
    // Mid natural drifting flakes
    for (let i = 0; i < 22; i++) {
      out.push({
        left: (i * 23.3 + 5) % 97,
        size: 2.4 + (i % 3) * 0.9,
        duration: 8.2 + (i % 5) * 1.6,
        delay: -((i * 1.4) % 10),
        opacity: 0.52 + (i % 3) * 0.12,
        layer: 'mid',
      });
    }
    // Near soft crisp flakes catching warm Christmas light
    for (let i = 0; i < 9; i++) {
      out.push({
        left: (i * 31.7 + 7) % 95,
        size: 4.0 + (i % 2) * 1.4,
        duration: 6.2 + (i % 4) * 1.2,
        delay: -((i * 1.1) % 7),
        opacity: 0.42 + (i % 3) * 0.1,
        layer: 'near',
      });
    }
    return out;
  }, []);

  if (opacity <= 0.004) return null;

  // Keep subtle smooth arrival settle tightly clamped so image stays razor-sharp & grounded
  const groundedScale = Math.min(1.04, Math.max(1.0, scale));

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center bg-[#060B18]"
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* Aspect-synced razor-sharp outdoor village frame so lights stay accurately pinned */}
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
          alt="Expansive snow-covered outdoor winter Christmas village with five glowing cottages, five decorated Christmas trees, gardens, lanterns, and classic Santa Claus figures"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none"
        />

        {/* Warm flickering garden & doorway lantern halos */}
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
                'radial-gradient(circle, rgba(255,232,168,0.58) 0%, rgba(255,168,68,0.22) 42%, rgba(255,136,36,0) 74%)',
              mixBlendMode: 'screen',
              animationDuration: `${l.dur}s`,
              animationDelay: `${l.delay}s`,
            }}
          />
        ))}

        {/* Twinkling warm Christmas lights on trees, eaves, archway & festoon strings */}
        {lights.map((b, idx) => {
          const haloPx = b.size === 'tiny' ? 14 : b.size === 'medium' ? 22 : 42;
          return (
            <div
              key={`light-${idx}`}
              className="bulb-light absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${haloPx}px`,
                height: `${haloPx}px`,
                background:
                  idx === 0
                    ? 'radial-gradient(circle, rgba(255,255,246,0.92) 0%, rgba(255,220,128,0.56) 36%, rgba(255,180,72,0) 74%)'
                    : 'radial-gradient(circle, rgba(255,252,238,0.9) 0%, rgba(255,212,126,0.48) 38%, rgba(255,172,68,0) 76%)',
                mixBlendMode: 'screen',
                animation: reducedMotion
                  ? 'none'
                  : `${b.anim} ${b.duration}s ease-in-out ${b.delay}s infinite`,
              }}
            />
          );
        })}

        {/* Multi-depth continuous crisp winter snowfall */}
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
                  f.layer === 'near' ? '0 0 6px rgba(255,232,188,0.45)' : 'none',
                animation: reducedMotion
                  ? 'none'
                  : `windowSnowDrift ${f.duration}s linear ${f.delay}s infinite`,
              }}
            />
          ))}
        </div>

        {/* Clean subtle upper twilight darkening only behind the golden title text — village stays crystal clear */}
        <div
          className="fixed inset-x-0 top-0 h-[34vh] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,9,22,0.52) 0%, rgba(4,9,22,0.18) 58%, rgba(4,9,22,0) 100%)',
          }}
        />
      </div>
    </div>
  );
}
