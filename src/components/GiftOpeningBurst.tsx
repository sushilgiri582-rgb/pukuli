import { CSSProperties, useMemo } from 'react';

interface GiftOpeningBurstProps {
  /** Changes on each gift open to trigger a fresh celebration fountain burst */
  burstKey: number;
  active: boolean;
  reducedMotion: boolean;
}

interface BurstPiece {
  bx: number;
  by: number;
  br: number;
  delay: number;
  duration: number;
  kind: 'petal' | 'pine' | 'heart' | 'sparkle';
  size: number;
  color: string;
}

/**
 * Layered celebratory burst released from inside each opened gift, letter, or coffee invitation.
 * Stays cleanly around the card margins so all reading content remains crisp and completely clear.
 */
export function GiftOpeningBurst({ burstKey, active, reducedMotion }: GiftOpeningBurstProps) {
  const burstPieces = useMemo<BurstPiece[]>(() => {
    const out: BurstPiece[] = [];
    for (let i = 0; i < 34; i++) {
      // Spread radially outward & upward around the gift card
      const angle = (-Math.PI * 0.92) + (i / 33) * Math.PI * 0.84;
      const dist = 175 + ((i * 73) % 210);
      const bx = Math.cos(angle) * dist * (i % 2 === 0 ? 1.25 : 0.95);
      const by = Math.sin(angle) * dist - 45;
      const kind: BurstPiece['kind'] =
        i % 7 === 0 ? 'heart' : i % 5 === 0 ? 'pine' : i % 3 === 0 ? 'sparkle' : 'petal';
      const color =
        kind === 'heart'
          ? '#F6A8BA'
          : kind === 'sparkle'
          ? '#FFE8A8'
          : i % 2 === 0
          ? '#FFD7E2'
          : '#FFF3E8';
      out.push({
        bx,
        by,
        br: (i % 2 === 0 ? 1 : -1) * (140 + ((i * 37) % 180)),
        delay: (i % 6) * 0.06,
        duration: 2.9 + (i % 5) * 0.45,
        kind,
        size: kind === 'sparkle' ? 6 + (i % 3) * 2 : kind === 'heart' ? 13 : 11 + (i % 3) * 3,
        color,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burstKey]);

  const lingeringPetals = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        left: i % 2 === 0 ? 2 + ((i * 7) % 16) : 82 + ((i * 9) % 15),
        duration: 9.5 + (i % 4) * 2.2,
        delay: -((i * 1.4) % 9),
        sway: i % 2 === 0 ? 20 : -20,
        size: 9 + (i % 3) * 3,
        isHeart: i === 3 || i === 8,
      })),
    []
  );

  if (!active || reducedMotion) return null;

  return (
    <div
      key={burstKey}
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Initial celebratory fountain bursting from center-behind the opened gift card */}
      <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2">
        {burstPieces.map((p, idx) => {
          const style = {
            '--bx': `${p.bx}px`,
            '--by': `${p.by}px`,
            '--br': `${p.br}deg`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          } as CSSProperties;

          if (p.kind === 'pine') {
            return (
              <svg
                key={`b-${idx}`}
                viewBox="0 0 24 24"
                className="animate-gift-burst absolute"
                style={{ ...style, width: `${p.size + 4}px`, height: `${p.size + 4}px` }}
                fill="none"
              >
                <path d="M12 3 L12 21" stroke="#6E9E75" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M12 7 L6 11 M12 7 L18 11 M12 13 L5 17 M12 13 L19 17" stroke="#8BC292" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            );
          }

          if (p.kind === 'heart') {
            return (
              <svg
                key={`b-${idx}`}
                viewBox="0 0 24 24"
                className="animate-gift-burst absolute"
                style={{ ...style, width: `${p.size}px`, height: `${p.size}px` }}
              >
                <path
                  d="M12 20.5s-7.5-4.7-9.6-9C.9 8.2 2.7 4.5 6.4 4.5c2.1 0 3.7 1.1 4.6 2.5.9-1.4 2.5-2.5 4.6-2.5 3.7 0 5.5 3.7 4 7-2.1 4.3-9.6 9-9.6 9z"
                  fill={p.color}
                />
              </svg>
            );
          }

          if (p.kind === 'sparkle') {
            return (
              <span
                key={`b-${idx}`}
                className="animate-gift-burst absolute rounded-full"
                style={{
                  ...style,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: '0 0 10px rgba(255,222,136,0.9)',
                }}
              />
            );
          }

          return (
            <span
              key={`b-${idx}`}
              className="animate-gift-burst absolute"
              style={{
                ...style,
                width: `${p.size}px`,
                height: `${p.size * 0.64}px`,
                background: `linear-gradient(135deg, ${p.color} 0%, #F4B0C4 100%)`,
                borderRadius: '75% 15% 75% 15%',
                boxShadow: '0 0 8px rgba(255,208,222,0.35)',
              }}
            />
          );
        })}
      </div>

      {/* Continuous gentle edge petals & occasional hearts lingering while reading */}
      {lingeringPetals.map((lp, idx) =>
        lp.isHeart ? (
          <svg
            key={`lp-${idx}`}
            viewBox="0 0 24 24"
            className="animate-heart-rise absolute bottom-0"
            style={
              {
                left: `${lp.left}%`,
                width: '12px',
                height: '12px',
                animationDuration: `${lp.duration + 3}s`,
                animationDelay: `${lp.delay}s`,
                '--p-opacity': 0.48,
              } as CSSProperties
            }
          >
            <path
              d="M12 20.5s-7.5-4.7-9.6-9C.9 8.2 2.7 4.5 6.4 4.5c2.1 0 3.7 1.1 4.6 2.5.9-1.4 2.5-2.5 4.6-2.5 3.7 0 5.5 3.7 4 7-2.1 4.3-9.6 9-9.6 9z"
              fill="#F6A8BA"
              fillOpacity="0.82"
            />
          </svg>
        ) : (
          <span
            key={`lp-${idx}`}
            className="animate-petal-drift absolute top-0"
            style={
              {
                left: `${lp.left}%`,
                width: `${lp.size}px`,
                height: `${lp.size * 0.62}px`,
                background: 'linear-gradient(135deg, #FFE4EC 0%, #F4B2C5 100%)',
                borderRadius: '75% 15% 75% 15%',
                animationDuration: `${lp.duration}s`,
                animationDelay: `${lp.delay}s`,
                '--p-sway': `${lp.sway}px`,
                '--p-opacity': 0.56,
              } as CSSProperties
            }
          />
        )
      )}
    </div>
  );
}
