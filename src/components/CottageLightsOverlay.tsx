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
  color: string;
}

const MANTEL_CANDLES = [
  { x: 12.6, y: 7.4, size: 32, delay: -0.4, duration: 2.1 },
  { x: 15.2, y: 12.8, size: 26, delay: -1.3, duration: 1.85 },
  { x: 30.6, y: 24.4, size: 24, delay: -0.8, duration: 2.35 },
  { x: 31.8, y: 26.2, size: 22, delay: -1.7, duration: 1.95 },
  { x: 63.7, y: 54.4, size: 22, delay: -0.5, duration: 2.6 }, // Lantern candle on right side table
];

export function CottageLightsOverlay({
  opacity,
  scale,
  reducedMotion,
}: CottageLightsOverlayProps) {
  // Hand-mapped bulbs hugging the upper pine garland, side garlands, and mantel greenery
  const bulbs = useMemo<BulbSpec[]>(() => {
    const anchors: Array<[number, number]> = [
      // Left-to-center main beam garland arch
      [29.5, 11.2], [31.5, 13.8], [33.8, 16.5], [36.2, 18.8], [38.9, 20.1],
      [41.4, 19.6], [43.8, 18.2], [46.2, 16.1], [48.7, 13.5], [50.4, 11.4],
      // Center-to-right main beam garland arch
      [52.6, 12.4], [55.1, 14.5], [57.8, 16.7], [60.6, 18.9], [63.5, 20.2],
      [66.4, 20.0], [69.4, 18.6], [72.6, 16.4], [75.8, 13.6], [78.6, 11.0],
      // Right window vertical garland drape
      [69.8, 25.0], [70.2, 29.8], [69.9, 34.8], [69.7, 39.8], [69.4, 44.8], [69.1, 49.4],
      // Left window vertical garland drape
      [35.2, 27.6], [34.9, 32.8], [34.7, 38.0], [34.5, 43.2], [34.4, 48.2],
      // Stone fireplace mantel garland
      [6.4, 24.8], [10.4, 25.8], [14.8, 26.8], [19.2, 28.0], [23.8, 29.4], [28.0, 31.2], [32.4, 34.8],
      // Subtle lower mantel edge fairy lights
      [12.2, 27.8], [21.5, 29.8], [26.0, 31.8],
    ];

    const anims: BulbSpec['anim'][] = ['bulbTwinkleA', 'bulbTwinkleB', 'bulbTwinkleC'];
    const colors = ['#FFF5D6', '#FFE2A1', '#FFD27A', '#FFF9EB', '#F6B85E'];

    return anchors.map(([x, y], i) => {
      // Deterministic pseudo-random spread across 3 distinct sizes & asynchronous rhythms
      const seed = (i * 73 + 19) % 100;
      const size: BulbSpec['size'] =
        seed < 48 ? 'tiny' : seed < 80 ? 'medium' : 'large';
      const duration = Number((1.75 + ((i * 37) % 39) * 0.1).toFixed(2));
      const delay = Number((-((i * 1.37) % 5.2)).toFixed(2));
      return {
        x,
        y,
        size,
        anim: anims[(i * 7 + (seed % 3)) % 3],
        duration,
        delay,
        color: colors[i % colors.length],
      };
    });
  }, []);

  const windowFlakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 23.7 + 5) % 96,
        size: 1.5 + (i % 3) * 1.1,
        duration: 7.5 + (i % 6) * 1.6,
        delay: -((i * 1.9) % 10),
        opacity: 0.35 + (i % 4) * 0.14,
      })),
    []
  );

  if (opacity <= 0.004) return null;

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center bg-[#060403]"
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* Aspect-ratio synced frame so lights stay pinned to garlands across all screens */}
      <div
        className="relative flex-none"
        style={{
          width: 'max(100vw, 177.78vh)',
          height: 'max(56.25vw, 100vh)',
          transform: `scale(${scale})`,
          transformOrigin: '50% 52%',
          willChange: 'transform',
        }}
      >
        <img
          src={SCENE_ASSETS.cottageInterior}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover select-none"
        />

        {/* Soft snow drifting outside the tall arched winter window */}
        <div
          className="absolute overflow-hidden pointer-events-none"
          style={{ left: '36.2%', top: '21%', width: '32%', height: '41%' }}
        >
          {windowFlakes.map((f, idx) => (
            <span
              key={idx}
              className="window-flake absolute rounded-full bg-white/85"
              style={{
                left: `${f.left}%`,
                top: 0,
                width: `${f.size}px`,
                height: `${f.size}px`,
                opacity: f.opacity,
                animation: reducedMotion
                  ? 'none'
                  : `windowSnowDrift ${f.duration}s linear ${f.delay}s infinite`,
              }}
            />
          ))}
        </div>

        {/* Warm fireplace hearth breathing amber light */}
        <div
          className="animate-hearth absolute rounded-full pointer-events-none"
          style={{
            left: '21%',
            top: '61%',
            width: '32%',
            height: '44%',
            background:
              'radial-gradient(circle, rgba(255,168,72,0.42) 0%, rgba(232,102,28,0.18) 42%, rgba(232,102,28,0) 72%)',
            mixBlendMode: 'screen',
          }}
        />
        <div
          className="animate-hearth absolute rounded-full pointer-events-none"
          style={{
            left: '20%',
            top: '75%',
            width: '40%',
            height: '28%',
            background:
              'radial-gradient(ellipse, rgba(255,155,60,0.28) 0%, rgba(255,120,30,0) 70%)',
            mixBlendMode: 'screen',
            animationDuration: '4.6s',
          }}
        />

        {/* Independent flickering beeswax candle halos on stone mantel & lantern */}
        {MANTEL_CANDLES.map((c, idx) => (
          <div
            key={idx}
            className="animate-candle absolute rounded-full pointer-events-none"
            style={{
              left: `${c.x}%`,
              top: `${c.y}%`,
              width: `${c.size * 2.2}px`,
              height: `${c.size * 2.4}px`,
              background:
                'radial-gradient(circle, rgba(255,244,204,0.88) 0%, rgba(255,176,68,0.45) 32%, rgba(255,136,28,0) 72%)',
              mixBlendMode: 'screen',
              animationDuration: `${c.duration}s`,
              animationDelay: `${c.delay}s`,
            }}
          />
        ))}

        {/* Three distinct sizes of Christmas bulbs twinkling asynchronously */}
        {bulbs.map((b, idx) => {
          const corePx = b.size === 'tiny' ? 4 : b.size === 'medium' ? 7 : 10;
          const haloPx = b.size === 'tiny' ? 18 : b.size === 'medium' ? 30 : 44;
          return (
            <div
              key={idx}
              className="bulb-light absolute pointer-events-none"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${haloPx}px`,
                height: `${haloPx}px`,
                transform: 'translate(-50%, -50%)',
                animation: reducedMotion
                  ? 'none'
                  : `${b.anim} ${b.duration}s ease-in-out ${b.delay}s infinite`,
                willChange: 'opacity, transform',
              }}
            >
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `radial-gradient(circle, #FFFFFF 0%, ${b.color} 18%, rgba(255,192,88,0.42) 42%, rgba(255,165,64,0) 74%)`,
                  mixBlendMode: 'screen',
                }}
              />
              <span
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  width: `${corePx}px`,
                  height: `${corePx}px`,
                  backgroundColor: '#FFFDF5',
                  boxShadow: `0 0 ${corePx * 1.4}px ${b.color}`,
                }}
              />
            </div>
          );
        })}

        {/* Gentle warm film vignette for cinematic contrast with tree & gifts */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 54%, rgba(0,0,0,0) 44%, rgba(5,3,2,0.52) 100%)',
          }}
        />
      </div>

      {/* Photorealistic luxury pine garland swag with silk gold ribbons, crimson baubles & fairy lights draped across top */}
      <div
        className="fixed inset-x-0 top-0 pointer-events-none flex justify-center overflow-hidden"
        style={{
          height: 'clamp(140px, 26vh, 300px)',
          opacity: Math.min(1, opacity * 0.94),
        }}
      >
        <img
          src={SCENE_ASSETS.festiveGarlandSwag}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-top select-none"
          style={{
            mixBlendMode: 'lighten',
            filter: 'brightness(0.95) contrast(1.06)',
            maskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.78) 52%, rgba(0,0,0,0) 100%)',
            WebkitMaskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.78) 52%, rgba(0,0,0,0) 100%)',
          }}
        />
      </div>
    </div>
  );
}
