import { CSSProperties, useMemo } from 'react';

interface AmbientChristmasAtmosphereProps {
  active: boolean;
  reducedMotion: boolean;
}

interface PetalSpec {
  left: number;
  width: number;
  height: number;
  duration: number;
  delay: number;
  sway: number;
  opacity: number;
  color: string;
}

interface PineSpec {
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  opacity: number;
}

interface HeartSpec {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

interface SparkleSpec {
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
}

/**
 * Continuous website-wide atmospheric animation active across the village, gardens,
 * gift gallery, and opened letters — keeping particles gracefully biased toward the margins
 * so text, letters, buttons, and photographs remain effortlessly readable.
 */
export function AmbientChristmasAtmosphere({
  active,
  reducedMotion,
}: AmbientChristmasAtmosphereProps) {
  // Helper biases positions toward scenic outer zones so center copy stays crystal clear
  const edgeLeft = (idx: number, seed: number): number => {
    const band = idx % 2 === 0 ? (seed * 21) % 24 : 76 + ((seed * 21) % 22);
    return Number(band.toFixed(1));
  };

  const petals = useMemo<PetalSpec[]>(
    () => [
      ...Array.from({ length: 14 }, (_, i) => ({
        left: edgeLeft(i, (i * 0.37 + 0.14) % 1),
        width: 10 + (i % 3) * 4,
        height: 6 + (i % 3) * 2.5,
        duration: 13 + (i % 5) * 2.8,
        delay: -((i * 2.1) % 16),
        sway: i % 2 === 0 ? 32 + (i % 4) * 8 : -(28 + (i % 4) * 8),
        opacity: 0.42 + (i % 3) * 0.12,
        color:
          i % 3 === 0
            ? 'linear-gradient(135deg, #FFD8E2 0%, #F7B6C8 100%)' // soft cherry blossom
            : i % 3 === 1
            ? 'linear-gradient(135deg, #FFF4EC 0%, #F8D9E2 100%)' // blush ivory petal
            : 'linear-gradient(135deg, #FFE4EC 0%, #EFA6BC 100%)', // delicate rose petal
      })),
    ],
    []
  );

  const pineLeaves = useMemo<PineSpec[]>(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        left: edgeLeft(i + 1, (i * 0.43 + 0.27) % 1),
        size: 16 + (i % 3) * 4,
        duration: 16 + (i % 4) * 3.2,
        delay: -((i * 3.1) % 18),
        sway: i % 2 === 0 ? -34 : 30,
        opacity: 0.44 + (i % 3) * 0.1,
      })),
    []
  );

  const hearts = useMemo<HeartSpec[]>(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        left: edgeLeft(i, (i * 0.57 + 0.31) % 1),
        size: 11 + (i % 2) * 3,
        duration: 15 + (i % 3) * 4,
        delay: -((i * 4.7) % 15),
        opacity: 0.38 + (i % 2) * 0.14,
      })),
    []
  );

  const sparkles = useMemo<SparkleSpec[]>(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: edgeLeft(i, (i * 0.61 + 0.18) % 1),
        top: 6 + ((i * 19.7) % 86),
        size: 3 + (i % 3) * 1.5,
        duration: 2.8 + (i % 5) * 0.7,
        delay: -((i * 1.3) % 4),
      })),
    []
  );

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: (i * 19.7 + 3) % 97,
        size: 1.8 + (i % 3) * 1.1,
        duration: 9.5 + (i % 5) * 2.1,
        delay: -((i * 1.6) % 11),
        opacity: 0.32 + (i % 3) * 0.12,
      })),
    []
  );

  if (!active || reducedMotion) return null;

  return (
    <div
      className="fixed inset-0 z-[14] pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Gentle snowflakes spanning the entire experience */}
      {snowflakes.map((f, idx) => (
        <span
          key={`amb-snow-${idx}`}
          className="window-flake absolute rounded-full bg-white/85"
          style={{
            left: `${f.left}%`,
            top: 0,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animation: `windowSnowDrift ${f.duration}s linear ${f.delay}s infinite`,
          }}
        />
      ))}

      {/* Soft cherry blossom & flower petals */}
      {petals.map((p, idx) => (
        <span
          key={`petal-${idx}`}
          className="animate-petal-drift absolute top-0"
          style={
            {
              left: `${p.left}%`,
              width: `${p.width}px`,
              height: `${p.height}px`,
              background: p.color,
              borderRadius: '75% 15% 75% 15%',
              boxShadow: '0 0 8px rgba(255, 206, 220, 0.25)',
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--p-sway': `${p.sway}px`,
              '--p-opacity': p.opacity,
            } as CSSProperties
          }
        />
      ))}

      {/* Delicate evergreen pine needle sprigs */}
      {pineLeaves.map((pl, idx) => (
        <svg
          key={`pine-${idx}`}
          viewBox="0 0 24 24"
          className="animate-pine-drift absolute top-0"
          fill="none"
          style={
            {
              left: `${pl.left}%`,
              width: `${pl.size}px`,
              height: `${pl.size}px`,
              animationDuration: `${pl.duration}s`,
              animationDelay: `${pl.delay}s`,
              '--p-sway': `${pl.sway}px`,
              '--p-opacity': pl.opacity,
            } as CSSProperties
          }
        >
          <path d="M12 3 L12 21" stroke="#6E9E75" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M12 6 L6 10 M12 6 L18 10 M12 11 L5 15 M12 11 L19 15 M12 16 L7 19 M12 16 L17 19" stroke="#85B88B" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      ))}

      {/* Subtle golden sparkles */}
      {sparkles.map((sp, idx) => (
        <span
          key={`spark-${idx}`}
          className="animate-sparkle-pulse absolute rounded-full"
          style={{
            left: `${sp.left}%`,
            top: `${sp.top}%`,
            width: `${sp.size}px`,
            height: `${sp.size}px`,
            backgroundColor: '#FFF0C6',
            boxShadow: '0 0 8px rgba(255,214,126,0.75)',
            animationDuration: `${sp.duration}s`,
            animationDelay: `${sp.delay}s`,
          }}
        />
      ))}

      {/* Occasional delicate little love hearts drifting softly upward along margins */}
      {hearts.map((h, idx) => (
        <svg
          key={`heart-${idx}`}
          viewBox="0 0 24 24"
          className="animate-heart-rise absolute bottom-0"
          style={
            {
              left: `${h.left}%`,
              width: `${h.size}px`,
              height: `${h.size}px`,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
              '--p-opacity': h.opacity,
            } as CSSProperties
          }
        >
          <path
            d="M12 20.5s-7.5-4.7-9.6-9C.9 8.2 2.7 4.5 6.4 4.5c2.1 0 3.7 1.1 4.6 2.5.9-1.4 2.5-2.5 4.6-2.5 3.7 0 5.5 3.7 4 7-2.1 4.3-9.6 9-9.6 9z"
            fill="#F4A6B8"
            fillOpacity="0.82"
          />
        </svg>
      ))}
    </div>
  );
}
