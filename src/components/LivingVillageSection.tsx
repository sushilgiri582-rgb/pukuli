import { useMemo } from 'react';
import { Language } from '../data/gifts';
import { SCENE_ASSETS } from '../data/scenes';

interface LivingVillageSectionProps {
  language: Language;
  reducedMotion: boolean;
}

/**
 * Expansive outdoor winter Christmas garden courtyard featuring a curved snowy stone pathway,
 * glowing overhead light arches, four decorated evergreen trees, red poinsettia planters,
 * wooden benches, glowing cottages, and a realistic classic Santa Claus figure beside wrapped gifts.
 */
export function LivingVillageSection({ language, reducedMotion }: LivingVillageSectionProps) {
  const isNe = language === 'ne';
  const displayFont = isNe ? 'font-display-ne' : 'font-display-en';

  const lampHalos = useMemo(
    () => [
      { x: 21.8, y: 40.5, size: 54, delay: -0.3, duration: 3.1 }, // left cottage porch left
      { x: 29.8, y: 40.8, size: 54, delay: -1.4, duration: 2.9 }, // left cottage porch right
      { x: 55.6, y: 43.2, size: 52, delay: -0.8, duration: 3.4 }, // garden post lamp
      { x: 71.5, y: 39.2, size: 56, delay: -1.9, duration: 3.0 }, // right cottage porch
      { x: 96.2, y: 49.0, size: 58, delay: -0.6, duration: 2.5 }, // cottage window candles
    ],
    []
  );

  const twinklePoints = useMemo(
    () => [
      // Left tree
      { x: 11.4, y: 42.0 }, { x: 9.2, y: 50.8 }, { x: 13.8, y: 53.5 },
      // Mid distant trees
      { x: 39.2, y: 43.5 }, { x: 50.0, y: 42.0 }, { x: 51.8, y: 51.0 },
      // Foreground right hero tree
      { x: 64.5, y: 34.5 }, { x: 62.2, y: 45.2 }, { x: 67.2, y: 47.0 }, { x: 64.0, y: 56.8 },
      // Overhead golden garden arch lights
      { x: 34.0, y: 33.8 }, { x: 40.2, y: 24.4 }, { x: 46.8, y: 19.6 }, { x: 54.0, y: 21.2 }, { x: 60.4, y: 27.6 },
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
        opacity: 0.36 + (i % 4) * 0.14,
      })),
    []
  );

  return (
    <section
      aria-label={isNe ? 'हिउँदे क्रिसमस बगैँचा' : 'Winter Christmas Garden'}
      className="relative z-10 w-full px-5 sm:px-10 lg:px-16 pt-16 sm:pt-24 pb-10 sm:pb-16"
    >
      {/* Seamless twilight backdrop blend from the outdoor village hero */}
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

        {/* Razor-sharp crisp outdoor garden courtyard frame — zero watery distortion */}
        <div className="relative overflow-hidden rounded-3xl border border-[#C9A96E]/28 shadow-[0_32px_90px_rgba(0,0,0,0.68)] bg-[#080F1E]">
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <img
              src={SCENE_ASSETS.outdoorVillageGarden}
              alt={
                isNe
                  ? 'हिउँले ढाकिएको बाटो, सुनौला बत्तीका चाप, पोइन्सेटिया फूल, सजिएका चार क्रिसमस रुख, कोटेज र सान्ता क्लज सहितको हिउँदे बगैँचा'
                  : 'Snow-covered outdoor Christmas village garden courtyard with glowing golden light arches, four decorated Christmas trees, poinsettia planters, wooden benches, glowing cottages, and classic Santa Claus figure'
              }
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover select-none"
            />

            {/* Soft warm lantern & candle halos */}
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
                    'radial-gradient(circle, rgba(255,228,158,0.5) 0%, rgba(255,168,68,0.18) 44%, rgba(255,140,36,0) 76%)',
                  mixBlendMode: 'screen',
                  animationDuration: `${l.duration}s`,
                  animationDelay: `${l.delay}s`,
                }}
                aria-hidden="true"
              />
            ))}

            {/* Naturally twinkling tree & garden arch lights */}
            {twinklePoints.map((pt, idx) => {
              const anim = idx % 3 === 0 ? 'bulbTwinkleA' : idx % 3 === 1 ? 'bulbTwinkleB' : 'bulbTwinkleC';
              const sz = 14 + (idx % 3) * 5;
              return (
                <div
                  key={idx}
                  className="bulb-light absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
                  style={{
                    left: `${pt.x}%`,
                    top: `${pt.y}%`,
                    width: `${sz}px`,
                    height: `${sz}px`,
                    background:
                      'radial-gradient(circle, rgba(255,253,242,0.92) 0%, rgba(255,214,128,0.52) 38%, rgba(255,176,68,0) 76%)',
                    mixBlendMode: 'screen',
                    animation: reducedMotion
                      ? 'none'
                      : `${anim} ${2.1 + (idx % 5) * 0.45}s ease-in-out ${-(idx * 0.65)}s infinite`,
                  }}
                  aria-hidden="true"
                />
              );
            })}

            {/* Continuous gentle falling snow across the garden courtyard */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
              {flakes.map((f, idx) => (
                <span
                  key={idx}
                  className="window-flake absolute rounded-full bg-white/88"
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
