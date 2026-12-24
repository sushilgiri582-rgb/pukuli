import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { BigBangTransition } from './components/BigBangTransition';
import { ChristmasSceneCanvas } from './components/ChristmasSceneCanvas';
import { CottageLightsOverlay } from './components/CottageLightsOverlay';
import { GiftModal } from './components/GiftModal';
import { GIFTS, Language, UI_COPY } from './data/gifts';
import { AUTO_PLAY_DURATION_SEC, SCENE_ASSETS, TIMELINE_MARKERS } from './data/scenes';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Calculates opacity & cinematic Ken Burns zoom for each continuous film chapter */
function getLayerTransform(
  progress: number,
  fadeInStart: number,
  fadeInEnd: number,
  fadeOutStart: number,
  fadeOutEnd: number,
  scaleStart: number,
  scaleEnd: number
) {
  const enter = fadeInStart === fadeInEnd ? 1 : smoothstep(fadeInStart, fadeInEnd, progress);
  const exit = fadeOutStart === fadeOutEnd ? 1 : 1 - smoothstep(fadeOutStart, fadeOutEnd, progress);
  const opacity = clamp01(enter * exit);
  const spanT = clamp01((progress - fadeInStart) / Math.max(0.001, fadeOutEnd - fadeInStart));
  const scale = scaleStart + (scaleEnd - scaleStart) * spanT;
  return { opacity, scale };
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [progressUI, setProgressUI] = useState(0);
  const [selectedGiftId, setSelectedGiftId] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [openedGiftIds, setOpenedGiftIds] = useState<Set<number>>(() => new Set());
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetProgressRef = useRef(0);
  const progressRef = useRef(0);
  const autoPlayingRef = useRef(true);
  const modalTimerRef = useRef<number | null>(null);
  const touchYRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // Preload all preserved cinematic plates immediately
  useEffect(() => {
    Object.values(SCENE_ASSETS).forEach((src) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = src;
    });
  }, []);

  // Continuous single-take timeline loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastUIUpdate = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (autoPlayingRef.current) {
        const speedMult = reducedMotion ? 2.4 : 1.0;
        targetProgressRef.current += (dt * speedMult) / AUTO_PLAY_DURATION_SEC;
        if (targetProgressRef.current >= 1) {
          targetProgressRef.current = 1;
          autoPlayingRef.current = false;
        }
      }

      const dampLambda = reducedMotion ? 10 : 4.2;
      const factor = 1 - Math.exp(-dampLambda * dt);
      progressRef.current += (targetProgressRef.current - progressRef.current) * factor;
      if (Math.abs(targetProgressRef.current - progressRef.current) < 0.0002) {
        progressRef.current = targetProgressRef.current;
      }

      if (now - lastUIUpdate > 30) {
        lastUIUpdate = now;
        setProgressUI(progressRef.current);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Smooth wheel & touch scrubbing across the timeline
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (selectedGiftId !== null) return;
      autoPlayingRef.current = false;
      const delta = e.deltaY * 0.00034;
      targetProgressRef.current = clamp01(targetProgressRef.current + delta);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (selectedGiftId !== null || e.touches.length !== 1) return;
      touchYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (selectedGiftId !== null || touchYRef.current === null || e.touches.length !== 1) return;
      const dy = touchYRef.current - e.touches[0].clientY;
      touchYRef.current = e.touches[0].clientY;
      if (Math.abs(dy) > 1.5) {
        autoPlayingRef.current = false;
        targetProgressRef.current = clamp01(targetProgressRef.current + dy * 0.00085);
      }
    };

    const onTouchEnd = () => {
      touchYRef.current = null;
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [selectedGiftId]);

  const handleSelectGift = useCallback(
    (giftId: number) => {
      autoPlayingRef.current = false;
      targetProgressRef.current = 1;
      setSelectedGiftId(giftId);
      setModalVisible(false);
      setOpenedGiftIds((prev) => {
        const next = new Set(prev);
        next.add(giftId);
        return next;
      });
      if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
      modalTimerRef.current = window.setTimeout(
        () => setModalVisible(true),
        reducedMotion ? 260 : 1080
      );
    },
    [reducedMotion]
  );

  const handleCloseModal = useCallback(() => {
    if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    setModalVisible(false);
    window.setTimeout(() => setSelectedGiftId(null), 120);
  }, []);

  const handleReplayJourney = useCallback(() => {
    if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    setModalVisible(false);
    setSelectedGiftId(null);
    targetProgressRef.current = 0;
    progressRef.current = 0;
    setProgressUI(0);
    autoPlayingRef.current = true;
  }, []);

  useEffect(() => {
    return () => {
      if (modalTimerRef.current) window.clearTimeout(modalTimerRef.current);
    };
  }, []);

  // --- PRESERVED INTRO LAYERS (exact assets, motion, pacing) ---
  const space = getLayerTransform(progressUI, 0.0, 0.045, 0.145, 0.215, 1.0, 1.28);
  const earth = getLayerTransform(progressUI, 0.135, 0.22, 0.315, 0.39, 0.92, 1.48);
  const clouds = getLayerTransform(progressUI, 0.31, 0.39, 0.455, 0.535, 1.0, 1.32);
  const village = getLayerTransform(progressUI, 0.445, 0.535, 0.61, 0.69, 1.0, 1.3);
  const exterior = getLayerTransform(progressUI, 0.60, 0.675, 0.72, 0.765, 1.0, 1.56);

  // Soft atmospheric veil during cloud descent
  const cloudVeil =
    smoothstep(0.32, 0.365, progressUI) * (1 - smoothstep(0.37, 0.43, progressUI)) * 0.32;

  // --- INNER EXPERIENCE EMERGING OUT OF THE BIG BANG BURST ---
  const interiorOpacity = smoothstep(0.735, 0.79, progressUI);
  const interiorScale = 1.0 + (1 - smoothstep(0.735, 0.85, progressUI)) * 0.07;

  // Title reveal: large, bold, metallic champagne gold — zero scattered/flying letters
  const titleOpacity = smoothstep(TIMELINE_MARKERS.titleRevealStart, TIMELINE_MARKERS.titleRevealEnd, progressUI);
  const titleSettle = 0.985 + 0.015 * titleOpacity;

  // Zero visible text during opening intro & Big Bang; discreet language toggle appears with the inner reveal
  const showInnerChrome = progressUI >= TIMELINE_MARKERS.titleRevealStart;
  const selectedGift = selectedGiftId !== null ? GIFTS.find((g) => g.id === selectedGiftId) ?? null : null;
  const isNe = language === 'ne';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#030407] select-none">
      {/* Chapter A: Deep Space (preserved) */}
      {space.opacity > 0.004 && (
        <div
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#020307]"
          style={{ opacity: space.opacity }}
          aria-hidden="true"
        >
          <img
            src={SCENE_ASSETS.deepSpace}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              transform: `scale(${space.scale})`,
              transformOrigin: '55% 48%',
              willChange: 'transform',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 55% 48%, rgba(0,0,0,0) 35%, rgba(2,3,7,0.58) 100%)',
            }}
          />
        </div>
      )}

      {/* Chapter B: Planet Earth (preserved) */}
      {earth.opacity > 0.004 && (
        <div
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
          style={{ opacity: earth.opacity }}
          aria-hidden="true"
        >
          <img
            src={SCENE_ASSETS.planetEarth}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              transform: `scale(${earth.scale}) rotate(${(progressUI - 0.14) * 5.5}deg)`,
              transformOrigin: '50% 48%',
              willChange: 'transform',
            }}
          />
        </div>
      )}

      {/* Chapter C: Atmospheric Cloud Journey (preserved) */}
      {clouds.opacity > 0.004 && (
        <div
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
          style={{ opacity: clouds.opacity }}
          aria-hidden="true"
        >
          <img
            src={SCENE_ASSETS.atmosphereClouds}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              transform: `scale(${clouds.scale})`,
              transformOrigin: '50% 62%',
              willChange: 'transform',
            }}
          />
        </div>
      )}

      {/* Chapter D: Alpine Christmas Village (preserved) */}
      {village.opacity > 0.004 && (
        <div
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
          style={{ opacity: village.opacity }}
          aria-hidden="true"
        >
          <img
            src={SCENE_ASSETS.christmasVillage}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              transform: `scale(${village.scale})`,
              transformOrigin: '54% 62%',
              willChange: 'transform',
            }}
          />
        </div>
      )}

      {/* Chapter E: Illuminated Cottage Entrance (preserved) */}
      {exterior.opacity > 0.004 && (
        <div
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
          style={{ opacity: exterior.opacity }}
          aria-hidden="true"
        >
          <img
            src={SCENE_ASSETS.cottageExterior}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{
              transform: `scale(${exterior.scale})`,
              transformOrigin: '50% 56%',
              willChange: 'transform',
            }}
          />
        </div>
      )}

      {/* Soft cloud veil */}
      {cloudVeil > 0.005 && (
        <div
          className="fixed inset-0 z-[2] pointer-events-none"
          style={{
            opacity: cloudVeil,
            background:
              'radial-gradient(circle at 50% 50%, rgba(226,236,248,0.9) 0%, rgba(160,185,216,0.45) 55%, rgba(18,28,46,0) 100%)',
          }}
          aria-hidden="true"
        />
      )}

      {/* Inner sanctuary cottage interior emerging from the Big Bang burst */}
      <CottageLightsOverlay
        opacity={interiorOpacity}
        scale={interiorScale}
        reducedMotion={reducedMotion}
      />

      {/* Cinematic Big Bang cosmic transition layer */}
      <BigBangTransition progress={progressUI} />

      {/* Live 3D WebGL stage: cosmic starfield, snowfall, Big Bang particle burst, growing tree & 5 stationary luxury gift boxes */}
      <ChristmasSceneCanvas
        progressRef={progressRef}
        selectedGiftId={selectedGiftId}
        openedGiftIds={openedGiftIds}
        reducedMotion={reducedMotion}
        language={language}
        onSelectGift={handleSelectGift}
      />

      {/* Cinematic Title Reveal — MERRY CHRISTMAS / SWOSTIKA */}
      {titleOpacity > 0.004 && selectedGiftId === null && (
        <header
          className="fixed inset-x-0 top-[9vh] sm:top-[8.5vh] z-20 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
          style={{
            opacity: titleOpacity,
            transform: `scale(${titleSettle})`,
            transition: 'opacity 500ms cubic-bezier(0.16, 1, 0.3, 1)',
            willChange: 'opacity, transform',
          }}
        >
          {/* Soft dark warm contrast veil strictly behind the title for cinema legibility */}
          <div
            className="absolute -inset-x-10 -inset-y-6 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(10,6,3,0.42) 0%, rgba(10,6,3,0) 72%)',
            }}
            aria-hidden="true"
          />

          <p
            className={`relative ${
              isNe ? 'font-display-ne tracking-[0.06em]' : 'font-display-en tracking-[0.26em]'
            } text-[clamp(1.15rem,2.2vw,1.65rem)] font-semibold uppercase leading-none mb-2`}
            style={{
              background: 'linear-gradient(180deg, #FFF7E4 0%, #E7C98A 55%, #C1954F 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 4px 18px rgba(0,0,0,0.65))',
            }}
          >
            {UI_COPY.heroTitleTop[language]}
          </p>

          <h1
            className={`relative ${
              isNe ? 'font-display-ne tracking-[0.04em]' : 'font-display-en tracking-[0.18em]'
            } text-[clamp(2.8rem,6.8vw,5.4rem)] font-semibold leading-[1.02]`}
            style={{
              background: 'linear-gradient(180deg, #FFFDF8 0%, #F0D69A 45%, #BA8D46 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.75))',
              textWrap: 'balance',
            }}
          >
            {UI_COPY.heroTitleName[language]}
          </h1>

          {/* Fine antique gold hairline flourish beneath the title */}
          <div
            className="relative mt-4 h-px w-28 sm:w-36"
            style={{
              background:
                'linear-gradient(90deg, rgba(201,169,110,0) 0%, rgba(235,202,138,0.85) 50%, rgba(201,169,110,0) 100%)',
            }}
            aria-hidden="true"
          />
        </header>
      )}

      {/* Discreet upper-right language selector (EN | नेपाली) */}
      {showInnerChrome && (
        <nav
          aria-label="Language"
          className="fixed top-5 right-6 z-20 flex items-center gap-2.5 text-[13px] tracking-[0.06em] transition-opacity duration-700"
          style={{ opacity: smoothstep(TIMELINE_MARKERS.titleRevealStart, 0.92, progressUI) }}
        >
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E] ${
              language === 'en'
                ? 'text-[#FFF4DC] font-medium'
                : 'text-[#CBBBA3]/65 hover:text-[#F5E9D6]'
            }`}
          >
            EN
          </button>
          <span className="text-[#C9A96E]/45" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            onClick={() => setLanguage('ne')}
            className={`font-body-ne cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E] ${
              language === 'ne'
                ? 'text-[#FFF4DC] font-medium'
                : 'text-[#CBBBA3]/65 hover:text-[#F5E9D6]'
            }`}
          >
            नेपाली
          </button>
        </nav>
      )}

      {/* Subtle icon-only replay journey control */}
      {showInnerChrome && selectedGiftId === null && (
        <button
          type="button"
          onClick={handleReplayJourney}
          aria-label={UI_COPY.replayJourney[language]}
          title={UI_COPY.replayJourney[language]}
          className="fixed bottom-5 right-6 z-20 w-9 h-9 flex items-center justify-center rounded-full text-[#E8D7BC]/65 hover:text-[#FFF5E2] hover:bg-black/35 transition-all duration-300 cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      )}

      {/* Single interactive gift message card */}
      <GiftModal
        gift={selectedGift}
        visible={modalVisible}
        language={language}
        onClose={handleCloseModal}
      />
    </main>
  );
}
