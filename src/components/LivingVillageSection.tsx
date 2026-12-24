import { useMemo } from 'react';
import { Language } from '../data/gifts';
import { SCENE_ASSETS } from '../data/scenes';

interface LivingVillageSectionProps {
  language: Language;
  reducedMotion: boolean;
}

/**
 * Bright, warmly illuminated outdoor winter Christmas garden courtyard with glowing overhead light arches,
 * four decorated Christmas trees, red poinsettia planters, benches, glowing cottages & Santa Claus.
 */
export function LivingVillageSection({ language, reducedMotion }: LivingVillageSectionProps) {
  const isNe = language === 'ne';
  const displayFont = isNe ? 'font-display-ne' : 'font-display-en';

  const lampHalos = useMemo(
    () => [
      { x: 21.8, y: 40.5, size: 78, delay: -0.3, duration: 3.1 },
      { x: 29.8, y: 40.8, size: 78, delay: -1.4, duration: 2.9 },
      { x: 55.6, y: 43.2, size: 74, delay: -0.8, duration: 3.4 },
      { x: 71.5, y: 39.2, size: 80, delay: -1.9, duration: 3.0 },
      { x: 96.2, y: 49.0, size: 82, delay: -0.6, duration: 2.5 },
    ],
    []
  );

  const glowPools = useMemo(
    () => [
      { x: 12.0, y: 50.0, w: 20, h: 30, color: 'rgba(255,204,108,0.44)' },
      { x: 46.5, y: 36.0, w: 34, h: 38, color: 'rgba(255,212,126,0.38)' },
      { x: 64.5, y: 46.0, w: 22, h: 36, color: 'rgba(255,202,102,0.46)' },
      { x: 26.0, y: 44.0, w: 22, h: 26, color: 'rgba(255,196,96,0.4)' },
      { x: 88.0, y: 44.0, w: 24, h: 34, color: 'rgba(255,198,98,0.42)' },
    ],
    []
  );

  const twinklePoints = useMemo(
    () => [
      // Left decorated tree
      { x: 11.4, y: 41.2 }, { x: 9.0, y: 50.4 }, { x: 13.8, y: 52.8 }, { x: 11.2, y: 58.2 },
      // Mid distant trees
      { x: 39.2, y: 43.2 }, { x: 49.8, y: 41.6 }, { x: 51.8, y: 50.8 },
      // Foreground right hero garden tree
      { x: 64.5, y: 33.8 }, { x: 62.0, y: 44.8 }, { x: 67.2, y: 46.6 }, { x: 63.8, y: 56.2 }, { x: 66.8, y: 59.5 },
      // Overhead golden garden arch lights
      { x: 32.0, y: 39.0 }, { x: 36.2, y: 29.8 }, { x: 40.8, y: 24.0 }, { x: 46.8, y: 19.6 },
      { x: 53.6, y: 21.0 }, { x: 59.6, y: 26.8 },
    ],
    []
  );

  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 19.3 + 3) % 95,
        size: 1.5 + (i % 3) * 1.1,
        duration: 8.2 + (i % 5) * 1.8,
        delay: -((i * 1.5) % 10),
        opacity: 0.38 + (i % 4) * 0.14,
      })),
    []
  );

  return (
    <section
      aria-label={isNe ? 'हिउँदे क्रिसमस बगैँचा' : 'Winter Christmas Garden'}
      className="relative z-10 w-full px-5 sm:px-10 lg:px-16 pt-16 sm:pt-24 pb-10 sm:pb-16"
    >
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,12,24,0.08) 0%, rgba(6,12,24,0.82) 16%, rgba(7,12,22,0.92) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1160px]">
        <header className="text-center max-w-[580px] mx-auto mb-8 sm:mb-10">
          <h2
            className={`${displayFont} text-[clamp(1.75rem,3.4vw,2.65rem)] font-medium leading-[1.15] text-[#F9F2E6]`}
            style={{ textWrap: 'balance' }}
          >
            {isNe ? 'हिउँदे बगैँचा र क्रिसमस गाउँ' : 'The Winter Garden'}
          </h2>
          <div
            className="mx-auto mt-3.5 h-px w-24"
            style={{
              background:
                'linear-gradient(90deg, rgba(201,169,110,0) 0%, rgba(235,202,138,0.78) 50%, rgba(201,169,110,0) 100%)',
            }}
            aria-hidden="true"
          />
        </header>

        <div className="relative overflow-hidden rounded-3xl border border-[#C9A96E]/32 shadow-[0_32px_90px_rgba(0,0,0,0.68)] bg-[#080F1E]">
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <img
              src={SCENE_ASSETS.outdoorVillageGarden}
              alt={
                isNe
                  ? 'हिउँले ढाकिएको बाटो, सुनौला बत्तीका चाप, पोइन्सेटिया फूल, सजिएका चार क्रिसमस रुख, कोटेज र सान्ता क्लज सहितको हिउँदे बगैँचा'
                  : 'Brightly lit snow-covered outdoor Christmas village garden courtyard with glowing golden light arches, four decorated Christmas trees, poinsettia planters, wooden benches, glowing cottages, and classic Santa Claus figure'
              }
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover select-none"
              style={{ filter: 'brightness(1.1) saturate(1.08) contrast(1.03)' }}
            />

            {/* Broad warm illumination pools reflecting off snow & trees */}
            {glowPools.map((pool, idx) => (
              <div
                key={`pool-${idx}`}
                className="animate-hearth absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
                style={{
                  left: `${pool.x}%`,
                  top: `${pool.y}%`,
                  width: `${pool.w}%`,
                  height: `${pool.h}%`,
                  opacity: 0.48,
                  background: `radial-gradient(ellipse at center, ${pool.color} 0%, rgba(255,180,76,0.12) 50%, rgba(0,0,0,0) 76%)`,
                  mixBlendMode: 'screen',
                  animationDuration: `${4.0 + (idx % 3) * 0.8}s`,
                  animationDelay: `${-(idx * 0.7)}s`,
                }}
                aria-hidden="true"
              />
            ))}

            {/* Warm glowing porch lanterns & window candles */}
            {lampHalos.map((l, idx) => (
              <div
                key={idx}
                className="animate-candle absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
                style={{
                  left: `${l.x}%`,
                  top: `${l.y}%`,
                  width: `${l.size}px`,
                  height: `${l.size}px`,
                  background:
                    'radial-gradient(circle, rgba(255,248,218,0.9) 0%, rgba(255,198,92,0.46) 36%, rgba(255,140,36,0) 76%)',
                  mixBlendMode: 'screen',
                  animationDuration: `${l.duration}s`,
                  animationDelay: `${l.delay}s`,
                }}
                aria-hidden="true"
              />
            ))}

            {/* Crisp twinkling golden & soft-white bulbs */}
            {twinklePoints.map((pt, idx) => {
              const anim = idx % 3 === 0 ? 'bulbTwinkleA' : idx % 3 === 1 ? 'bulbTwinkleB' : 'bulbTwinkleC';
              const sz = 24 + (idx % 3) * 8;
              return (
                <div
                  key={idx}
                  className="bulb-light absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none flex items-center justify-center"
                  style={{
                    left: `${pt.x}%`,
                    top: `${pt.y}%`,
                    width: `${sz}px`,
                    height: `${sz}px`,
                    background:
                      'radial-gradient(circle, rgba(255,254,246,0.94) 0%, rgba(255,212,116,0.68) 32%, rgba(255,170,64,0) 76%)',
                    mixBlendMode: 'screen',
                    animation: reducedMotion
                      ? 'none'
                      : `${anim} ${2.0 + (idx % 5) * 0.4}s ease-in-out ${-(idx * 0.65)}s infinite`,
                  }}
                  aria-hidden="true"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#FFFDF5]"
                    style={{ boxShadow: '0 0 8px #FFD178' }}
                  />
                </div>
              );
            })}

            {/* Continuous gentle falling snow across the garden courtyard */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
              {flakes.map((f, idx) => (
                <span
                  key={idx}
                  className="window-flake absolute rounded-full bg-white/90"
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
          </div>
        </div>
      </div>
    </section>
  );
}
