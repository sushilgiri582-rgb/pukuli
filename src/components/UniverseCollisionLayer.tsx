import { SCENE_ASSETS, TIMELINE_MARKERS } from '../data/scenes';

interface UniverseCollisionLayerProps {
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
 * Hollywood-grade photorealistic Planetary Collision & Hyper-Flight sequence:
 * - Deep background with existing cosmic galaxies & a majestic drifting ringed gas giant.
 * - Two colossal astronomical worlds (Earth-like ocean planet + molten amber rocky planet)
 *   approaching from opposite sides with igniting atmospheres as the camera pushes in close.
 * - At exact impact, erupts into photorealistic shattering collision ejecta, fiery corona,
 *   and glowing debris before launching into high-speed hyper-flight into the new universe.
 */
export function UniverseCollisionLayer({ progress, reducedMotion }: UniverseCollisionLayerProps) {
  const { collisionStart, collisionImpact, bigBangPeak, bigBangEnd, flightStart, flightEnd, interiorFadeEnd } =
    TIMELINE_MARKERS;

  if (progress < collisionStart - 0.02 || progress > interiorFadeEnd + 0.02) {
    return null;
  }

  // --- Phase 1: Deep Space Stage & Approaching Planetary Worlds ---
  const approachT = smoothstep(collisionStart, collisionImpact, progress);
  const approachAccel = Math.pow(approachT, 1.48);
  const stageVis =
    smoothstep(collisionStart, collisionStart + 0.03, progress) *
    (1 - smoothstep(collisionImpact + 0.012, bigBangEnd - 0.01, progress));

  // Camera pushes right toward the impending planetary collision
  const camZoom = 1.0 + Math.pow(approachT, 1.65) * 0.34;

  // Horizontal separation of the two hero planets: wide apart -> direct impact at center
  const sepVw = (1 - approachAccel) * 41;
  const earthScale = 0.88 + approachAccel * 0.44;
  const amberScale = 0.86 + approachAccel * 0.48;

  // Slight atmospheric spin for realism
  const earthSpin = reducedMotion ? 0 : approachT * 7;
  const amberSpin = reducedMotion ? 0 : approachT * -8.5;

  // Igniting atmospheric plasma bridge & corona glow right before impact
  const bridgeIntensity = smoothstep(collisionStart + 0.055, collisionImpact, progress);

  // Shattering collision burst photograph erupts right at impact and expands outward
  const burstVis =
    smoothstep(collisionImpact - 0.008, bigBangPeak + 0.004, progress) *
    (1 - smoothstep(bigBangPeak + 0.024, bigBangEnd + 0.01, progress));
  const burstExpandT = smoothstep(collisionImpact - 0.008, bigBangEnd, progress);
  const burstScale = 1.18 + Math.pow(burstExpandT, 0.72) * 1.45;

  // Background ringed gas giant drifts peacefully in deep parallax
  const giantDriftX = reducedMotion ? 0 : approachT * -3.8;
  const giantScale = 0.94 + approachT * 0.22;

  // --- Phase 2: Flying Deep Into the Newly Born Universe ---
  const flightT = clamp01((progress - flightStart) / (flightEnd - flightStart));
  const flightVis =
    smoothstep(collisionImpact + 0.01, flightStart + 0.03, progress) *
    (1 - smoothstep(TIMELINE_MARKERS.interiorFadeStart, interiorFadeEnd, progress));

  // Multi-layer cosmic nebula tunnel streaming past
  const neb1Scale = 1.0 + Math.pow(flightT, 1.15) * 1.48;
  const neb2Scale = 0.94 + Math.pow(Math.max(0, flightT - 0.12), 1.08) * 1.78;
  const neb2Alpha = smoothstep(0.18, 0.52, flightT);

  // Distant ringed world glides past in peripheral view during early flight
  const flightGiantVis = flightVis * (1 - smoothstep(0.0, 0.65, flightT));

  return (
    <div
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden bg-[#020308]"
      aria-hidden="true"
    >
      {/* Solid deep cosmic darkness backing during collision & flight */}
      <div
        className="absolute inset-0 bg-[#02030A]"
        style={{
          opacity: Math.max(stageVis, burstVis, flightVis),
        }}
      />

      {/* Deep background galaxies & starfield plate (preserved asset) */}
      {stageVis > 0.005 && (
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{
            opacity: stageVis * 0.88,
            transform: `scale(${1.04 + approachT * 0.18})`,
            transformOrigin: '50% 50%',
            willChange: 'transform, opacity',
          }}
        >
          <img
            src={SCENE_ASSETS.deepSpace}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{ filter: 'contrast(1.16) saturate(1.22) brightness(0.92)' }}
          />
        </div>
      )}

      {/* --- Distant Background Worlds (Ringed Gas Giant + Subtle Distant Moon) --- */}
      {stageVis > 0.005 && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: '6%',
            top: '8%',
            width: 'clamp(220px, 34vw, 520px)',
            aspectRatio: '16 / 9',
            opacity: stageVis * (0.76 - approachT * 0.25),
            transform: `translateX(${giantDriftX}vw) scale(${giantScale}) rotate(-6deg)`,
            mixBlendMode: 'screen',
            maskImage:
              'radial-gradient(ellipse 48% 46% at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 98%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 48% 46% at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 98%)',
            willChange: 'transform, opacity',
          }}
        >
          <img
            src={SCENE_ASSETS.planetRingedGiant}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{ filter: 'contrast(1.08) brightness(0.96)' }}
          />
        </div>
      )}

      {/* Secondary distant pale crescent planet in upper-right parallax */}
      {stageVis > 0.005 && (
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            right: '9%',
            top: '14%',
            width: 'clamp(56px, 7.5vw, 118px)',
            height: 'clamp(56px, 7.5vw, 118px)',
            opacity: stageVis * (0.58 - approachT * 0.16),
            transform: `translateX(${reducedMotion ? 0 : approachT * 2.4}vw)`,
            background:
              'radial-gradient(circle at 28% 36%, rgba(196,214,242,0.72) 0%, rgba(84,108,148,0.46) 28%, rgba(14,20,34,0.85) 68%, rgba(2,3,8,0) 100%)',
            boxShadow: '-12px -4px 36px rgba(132,178,255,0.22)',
          }}
        />
      )}

      {/* --- Two Colossal Planets Approaching Head-On --- */}
      {stageVis > 0.005 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            transform: `scale(${camZoom})`,
            transformOrigin: '50% 52%',
            willChange: 'transform',
          }}
        >
          {/* Left Hero Planet: Photorealistic Earth-Like Ocean World */}
          <div
            className="absolute left-1/2 top-1/2 pointer-events-none"
            style={{
              width: 'clamp(220px, 40vmin, 560px)',
              aspectRatio: '1 / 1',
              opacity: stageVis * (1 - smoothstep(0.02, 0.25, burstVis)),
              transform: `translate(calc(-50% - ${sepVw}vw), -48%) scale(${earthScale}) rotate(${earthSpin}deg)`,
              mixBlendMode: 'screen',
              maskImage:
                'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.86) 66%, rgba(0,0,0,0) 76%)',
              WebkitMaskImage:
                'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.86) 66%, rgba(0,0,0,0) 76%)',
              willChange: 'transform, opacity',
            }}
          >
            <img
              src={SCENE_ASSETS.planetEarthExo}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{
                filter: `contrast(1.1) brightness(${1.0 + bridgeIntensity * 0.28}) saturate(1.12)`,
              }}
            />
            {/* Igniting blue-white atmospheric corona along approaching limb */}
            {bridgeIntensity > 0.02 && (
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  opacity: bridgeIntensity * 0.9,
                  background:
                    'radial-gradient(circle at 86% 50%, rgba(255,248,224,0.92) 0%, rgba(110,186,255,0.68) 20%, rgba(255,156,64,0.22) 44%, rgba(0,0,0,0) 68%)',
                  mixBlendMode: 'screen',
                }}
              />
            )}
          </div>

          {/* Right Hero Planet: Photorealistic Molten Amber Rocky World */}
          <div
            className="absolute left-1/2 top-1/2 pointer-events-none"
            style={{
              width: 'clamp(220px, 41vmin, 575px)',
              aspectRatio: '1 / 1',
              opacity: stageVis * (1 - smoothstep(0.02, 0.25, burstVis)),
              transform: `translate(calc(-50% + ${sepVw}vw), -48%) scale(${amberScale}) rotate(${amberSpin}deg)`,
              mixBlendMode: 'screen',
              maskImage:
                'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.86) 66%, rgba(0,0,0,0) 76%)',
              WebkitMaskImage:
                'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.86) 66%, rgba(0,0,0,0) 76%)',
              willChange: 'transform, opacity',
            }}
          >
            <img
              src={SCENE_ASSETS.planetAmberWorld}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{
                filter: `contrast(1.14) brightness(${1.02 + bridgeIntensity * 0.34}) saturate(1.24)`,
              }}
            />
            {/* Igniting molten golden-orange atmospheric fire along approaching limb */}
            {bridgeIntensity > 0.02 && (
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  opacity: bridgeIntensity * 0.92,
                  background:
                    'radial-gradient(circle at 14% 50%, rgba(255,252,232,0.94) 0%, rgba(255,172,72,0.72) 22%, rgba(255,98,32,0.28) 46%, rgba(0,0,0,0) 68%)',
                  mixBlendMode: 'screen',
                }}
              />
            )}
          </div>

          {/* Fiery Tidal Atmospheric Ignition Bridge between the converging worlds */}
          {bridgeIntensity > 0.02 && (
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                width: `${8 + bridgeIntensity * 54}vw`,
                height: `${10 + bridgeIntensity * 26}vh`,
                opacity: stageVis * Math.pow(bridgeIntensity, 1.35),
                background:
                  'radial-gradient(ellipse at center, rgba(255,255,246,0.98) 0%, rgba(255,204,112,0.78) 24%, rgba(255,112,38,0.44) 48%, rgba(88,162,255,0.28) 66%, rgba(0,0,0,0) 82%)',
                mixBlendMode: 'screen',
              }}
            />
          )}
        </div>
      )}

      {/* --- Photorealistic Shattering Planetary Collision Ejecta Burst --- */}
      {burstVis > 0.005 && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
          style={{
            opacity: burstVis,
            transform: `scale(${burstScale}) rotate(${reducedMotion ? 0 : burstExpandT * 6}deg)`,
            mixBlendMode: 'screen',
            maskImage:
              'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(0,0,0,1) 46%, rgba(0,0,0,0.68) 72%, rgba(0,0,0,0) 96%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(0,0,0,1) 46%, rgba(0,0,0,0.68) 72%, rgba(0,0,0,0) 96%)',
            willChange: 'transform, opacity',
          }}
        >
          <img
            src={SCENE_ASSETS.planetCollisionBurst}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              filter: 'contrast(1.16) saturate(1.26) brightness(1.16)',
            }}
          />
        </div>
      )}

      {/* --- Newly Born Universe Hyper-Flight Nebulae --- */}
      {flightVis > 0.005 && (
        <>
          {/* Deep cosmic nebula tunnel layer 1 */}
          <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            style={{
              opacity: flightVis * (1 - neb2Alpha * 0.45),
              transform: `scale(${neb1Scale}) rotate(${reducedMotion ? 0 : flightT * -14}deg)`,
              transformOrigin: '52% 48%',
              willChange: 'transform, opacity',
            }}
          >
            <img
              src={SCENE_ASSETS.deepSpace}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{ filter: 'saturate(1.32) contrast(1.15) brightness(1.12)' }}
            />
          </div>

          {/* Overlapping sapphire-gold celestial cloud layer 2 streaming past */}
          <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            style={{
              opacity: flightVis * (0.28 + neb2Alpha * 0.72),
              transform: `scale(${neb2Scale}) rotate(${reducedMotion ? 0 : flightT * 18}deg)`,
              transformOrigin: '48% 52%',
              mixBlendMode: 'screen',
              willChange: 'transform, opacity',
            }}
          >
            <img
              src={SCENE_ASSETS.deepSpace}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              style={{ filter: 'hue-rotate(15deg) saturate(1.4) brightness(1.18)' }}
            />
          </div>

          {/* Distant ringed giant sweeping gracefully past viewport edge during flight */}
          {flightGiantVis > 0.01 && (
            <div
              className="absolute pointer-events-none"
              style={{
                right: '-6%',
                bottom: '10%',
                width: 'clamp(240px, 38vw, 560px)',
                aspectRatio: '16 / 9',
                opacity: flightGiantVis * 0.56,
                transform: `scale(${0.8 + flightT * 1.4}) translate(${flightT * 14}vw, ${flightT * 8}vh)`,
                mixBlendMode: 'screen',
                maskImage:
                  'radial-gradient(ellipse 46% 44% at 50% 50%, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 96%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 46% 44% at 50% 50%, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 96%)',
              }}
            >
              <img
                src={SCENE_ASSETS.planetRingedGiant}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.88)' }}
              />
            </div>
          )}

          {/* Luminous golden portal glow guiding camera smoothly into the Christmas cottage */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: flightVis * smoothstep(0.55, 1.0, flightT) * 0.72,
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,244,214,0.92) 0%, rgba(235,172,78,0.48) 38%, rgba(16,12,24,0) 74%)',
              mixBlendMode: 'screen',
            }}
          />
        </>
      )}
    </div>
  );
}
