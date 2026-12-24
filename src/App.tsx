import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CinematicAudioEngine, loadSoundPreference } from './audio/cinematicAudio';
import { AmbientChristmasAtmosphere } from './components/AmbientChristmasAtmosphere';
import { BigBangTransition } from './components/BigBangTransition';
import { ChristmasSceneCanvas } from './components/ChristmasSceneCanvas';
import { CottageLightsOverlay } from './components/CottageLightsOverlay';
import { DeveloperSection } from './components/DeveloperSection';
import { GiftModal } from './components/GiftModal';
import { LivingVillageSection } from './components/LivingVillageSection';
import { UniverseCollisionLayer } from './components/UniverseCollisionLayer';
import { VerticalGiftGallery } from './components/VerticalGiftGallery';
import { GIFTS, Language, UI_COPY } from './data/gifts';
import { AUTO_PLAY_DURATION_SEC, SCENE_ASSETS, TIMELINE_MARKERS } from './data/scenes';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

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
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPreference());
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [progressUI, setProgressUI] = useState(0);
  const [galleryUnlocked, setGalleryUnlocked] = useState(false);
  const [selectedGiftId, setSelectedGiftId] = useState<number | null>(null);
  const [giftBurstKey, setGiftBurstKey] = useState(0);
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [openedGiftIds, setOpenedGiftIds] = useState<Set<number>>(() => new Set());
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetProgressRef = useRef(0);
  const progressRef = useRef(0);
  const autoPlayingRef = useRef(true);
  const touchYRef = useRef<number | null>(null);
  const audioRef = useRef<CinematicAudioEngine | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const initial = loadSoundPreference();
    const engine = new CinematicAudioEngine(initial, (blocked) => {
      setAutoplayBlocked(blocked);
    });
    audioRef.current = engine;

    const unlockOnFirstGesture = () => {
      audioRef.current?.unlock();
    };
    window.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true });
    window.addEventListener('keydown', unlockOnFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnFirstGesture);
      window.removeEventListener('keydown', unlockOnFirstGesture);
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // Preload all preserved cinematic plates & photorealistic tree/gift photographs
  useEffect(() => {
    Object.values(SCENE_ASSETS).forEach((src) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = src;
    });
  }, []);

  // Continuous cinema timeline loop + audio cue sync
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastUIUpdate = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (autoPlayingRef.current) {
        const speedMult = reducedMotion ? 2.2 : 1.0;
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

      audioRef.current?.update(
        progressRef.current,
        TIMELINE_MARKERS.collisionStart,
        TIMELINE_MARKERS.collisionImpact,
        TIMELINE_MARKERS.flightStart,
        TIMELINE_MARKERS.titleRevealStart
      );

      if (now - lastUIUpdate > 28) {
        lastUIUpdate = now;
        setProgressUI(progressRef.current);
        if (progressRef.current >= 0.978) {
          setGalleryUnlocked(true);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Scrub intro timeline smoothly until the vertical gift gallery unlocks, then let native scrolling take over
  useEffect(() => {
    if (galleryUnlocked) return;

    const onWheel = (e: WheelEvent) => {
      audioRef.current?.unlock();
      if (selectedGiftId !== null) return;
      autoPlayingRef.current = false;
      targetProgressRef.current = clamp01(targetProgressRef.current + e.deltaY * 0.00032);
    };

    const onTouchStart = (e: TouchEvent) => {
      audioRef.current?.unlock();
      if (selectedGiftId !== null || e.touches.length !== 1) return;
      touchYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (selectedGiftId !== null || touchYRef.current === null || e.touches.length !== 1) return;
      const dy = touchYRef.current - e.touches[0].clientY;
      touchYRef.current = e.touches[0].clientY;
      if (Math.abs(dy) > 1.5) {
        autoPlayingRef.current = false;
        targetProgressRef.current = clamp01(targetProgressRef.current + dy * 0.0008);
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
  }, [galleryUnlocked, selectedGiftId]);

  const handleToggleSound = useCallback(() => {
    if (soundEnabled && autoplayBlocked) {
      // Browser held audio until first tap: activate cleanly on tap instead of muting
      audioRef.current?.setEnabled(true);
      setAutoplayBlocked(false);
      return;
    }
    setSoundEnabled((prev) => {
      const next = !prev;
      audioRef.current?.setEnabled(next);
      return next;
    });
  }, [soundEnabled, autoplayBlocked]);

  const handleOpenGift = useCallback((giftId: number) => {
    audioRef.current?.unlock();
    audioRef.current?.playGiftOpen(giftId);
    setGiftBurstKey((k) => k + 1);
    setSelectedGiftId(giftId);
    setOpenedGiftIds((prev) => {
      const next = new Set(prev);
      next.add(giftId);
      return next;
    });
  }, []);

  const handleCloseGift = useCallback(() => {
    audioRef.current?.stopCafeAmbience();
    setSelectedGiftId(null);
  }, []);

  const handleGiftSlideChange = useCallback(() => {
    audioRef.current?.playSlideChime();
  }, []);

  const handleReplayJourney = useCallback(() => {
    audioRef.current?.stopCafeAmbience();
    audioRef.current?.unlock();
    audioRef.current?.resetTriggers();
    setSelectedGiftId(null);
    setGalleryUnlocked(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    targetProgressRef.current = 0;
    progressRef.current = 0;
    setProgressUI(0);
    autoPlayingRef.current = true;
  }, []);

  const handleScrollDownToGifts = useCallback(() => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTo({
      top: window.innerHeight * 0.94,
      behavior: 'smooth',
    });
  }, []);

  // --- PRESERVED OPENING INTRO ---
  const space = getLayerTransform(progressUI, 0.0, 0.04, 0.105, 0.16, 1.0, 1.28);
  const earth = getLayerTransform(progressUI, 0.095, 0.16, 0.235, 0.295, 0.92, 1.48);
  const clouds = getLayerTransform(progressUI, 0.23, 0.295, 0.33, 0.39, 1.0, 1.32);
  const village = getLayerTransform(progressUI, 0.325, 0.39, 0.425, 0.485, 1.0, 1.3);
  const exterior = getLayerTransform(progressUI, 0.42, 0.47, 0.495, 0.54, 1.0, 1.56);
  const cloudVeil =
    smoothstep(0.24, 0.275, progressUI) * (1 - smoothstep(0.28, 0.33, progressUI)) * 0.32;

  // --- OUTDOOR WINTER CHRISTMAS VILLAGE SANCTUARY ---
  const interiorOpacity = smoothstep(
    TIMELINE_MARKERS.interiorFadeStart,
    TIMELINE_MARKERS.interiorFadeEnd,
    progressUI
  );
  // Subtle crisp grounded camera settle — avoids watery/sliding distortion
  const interiorScale =
    1.0 + (1 - smoothstep(TIMELINE_MARKERS.interiorFadeStart, 0.94, progressUI)) * 0.035;

  // Title reveal: MERRY CHRISTMAS 2026 / SWOSTIKA
  const titleOpacity = smoothstep(
    TIMELINE_MARKERS.titleRevealStart,
    TIMELINE_MARKERS.titleRevealEnd,
    progressUI
  );
  const titleSettle = 0.985 + 0.015 * titleOpacity;

  const showInnerChrome = progressUI >= TIMELINE_MARKERS.titleRevealStart;
  const selectedGift = selectedGiftId !== null ? GIFTS.find((g) => g.id === selectedGiftId) ?? null : null;
  const isNe = language === 'ne';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#030407]">
      {/* Fixed cinematic intro & warm cottage sanctuary backdrop */}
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
            style={{ transform: `scale(${space.scale})`, transformOrigin: '55% 48%' }}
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
              transform: `scale(${earth.scale}) rotate(${(progressUI - 0.11) * 5.5}deg)`,
              transformOrigin: '50% 48%',
            }}
          />
        </div>
      )}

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
            style={{ transform: `scale(${clouds.scale})`, transformOrigin: '50% 62%' }}
          />
        </div>
      )}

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
            style={{ transform: `scale(${village.scale})`, transformOrigin: '54% 62%' }}
          />
        </div>
      )}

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
            style={{ transform: `scale(${exterior.scale})`, transformOrigin: '50% 56%' }}
          />
        </div>
      )}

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

      {/* Photorealistic Planetary Collision, Distant Ringed World & Hyper-Flight Nebulae */}
      <UniverseCollisionLayer progress={progressUI} reducedMotion={reducedMotion} />

      {/* Warm cottage interior with live flickering fireplace, candles & twinkling lights */}
      <CottageLightsOverlay
        opacity={interiorOpacity}
        scale={interiorScale}
        reducedMotion={reducedMotion}
      />

      {/* Massive Full-Screen Big Bang Explosion */}
      <BigBangTransition progress={progressUI} reducedMotion={reducedMotion} />

      {/* WebGL cosmic starfield, snowfall, colliding spiral galaxies, Big Bang burst & warp flight */}
      <ChristmasSceneCanvas progressRef={progressRef} reducedMotion={reducedMotion} />

      {/* Discreet upper-left sound ON/OFF control with clear autoplay tap prompt when needed */}
      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={
          soundEnabled && !autoplayBlocked
            ? UI_COPY.soundOn[language]
            : autoplayBlocked
            ? UI_COPY.tapForSound[language]
            : UI_COPY.soundOff[language]
        }
        className={`fixed top-5 left-5 z-30 h-9 flex items-center gap-2 rounded-full bg-black/32 backdrop-blur-[4px] border border-[#C9A96E]/28 text-[#EFE1C6] hover:text-[#FFF8EC] hover:bg-black/50 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E] ${
          showInnerChrome ? 'px-3.5' : 'w-9 justify-center'
        }`}
      >
        {soundEnabled && !autoplayBlocked ? (
          <Volume2 className="w-4 h-4 shrink-0 text-[#F0D194]" />
        ) : (
          <VolumeX className="w-4 h-4 shrink-0 text-[#D9C6A8]/75" />
        )}
        {showInnerChrome && (
          <span
            className={`${isNe ? 'font-body-ne' : 'font-body-en'} text-[11.5px] tracking-[0.06em] whitespace-nowrap`}
          >
            {soundEnabled && !autoplayBlocked
              ? UI_COPY.soundOn[language]
              : autoplayBlocked
              ? UI_COPY.tapForSound[language]
              : UI_COPY.soundOff[language]}
          </span>
        )}
      </button>

      {/* Discreet upper-right language selector (EN | नेपाली) */}
      {showInnerChrome && (
        <nav
          aria-label="Language"
          className="fixed top-5 right-6 z-30 flex items-center gap-2.5 text-[13px] tracking-[0.06em] transition-opacity duration-700"
          style={{ opacity: titleOpacity }}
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

      {/* Continuous website-wide petals, pine leaves, snow, golden sparkles & occasional hearts */}
      <AmbientChristmasAtmosphere
        active={showInnerChrome && ambientEnabled}
        reducedMotion={reducedMotion}
      />

      {/* Discreet bottom-left toggle for decorative petals & sparkles */}
      {showInnerChrome && selectedGiftId === null && !reducedMotion && (
        <button
          type="button"
          onClick={() => setAmbientEnabled((v) => !v)}
          aria-label={ambientEnabled ? 'Pause floating decorations' : 'Enable floating decorations'}
          title={ambientEnabled ? 'Pause floating decorations' : 'Enable floating decorations'}
          className={`fixed bottom-5 left-5 z-30 w-9 h-9 flex items-center justify-center rounded-full backdrop-blur-[4px] border transition-colors cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E] ${
            ambientEnabled
              ? 'bg-black/30 border-[#C9A96E]/30 text-[#F2D598] hover:text-[#FFF8EC]'
              : 'bg-black/22 border-white/15 text-[#D8C7AE]/55 hover:text-[#F5E9D6]'
          }`}
        >
          <Sparkles className="w-4 h-4" />
        </button>
      )}

      {/* Subtle icon-only replay button */}
      {showInnerChrome && selectedGiftId === null && (
        <button
          type="button"
          onClick={handleReplayJourney}
          aria-label={UI_COPY.replayJourney[language]}
          title={UI_COPY.replayJourney[language]}
          className="fixed bottom-5 right-6 z-30 w-9 h-9 flex items-center justify-center rounded-full text-[#E8D7BC]/70 hover:text-[#FFF5E2] hover:bg-black/40 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      )}

      {/* Scrollable Inner Sanctuary: Hero (Photorealistic Tree + Title) followed by Vertical Gift Discovery */}
      <div
        ref={scrollContainerRef}
        className={`relative z-10 w-full h-screen overflow-x-hidden ${
          galleryUnlocked
            ? 'overflow-y-auto'
            : 'overflow-y-hidden pointer-events-none'
        }`}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {/* Outdoor Winter Christmas Village Hero: Title framed cleanly in the starry twilight sky above all cottages, trees & Santa figures */}
        <section className="relative w-full min-h-screen flex flex-col items-center justify-between pt-[6vh] sm:pt-[5vh] pb-6 px-6">
          {/* Title Reveal: MERRY CHRISTMAS 2026 / SWOSTIKA */}
          <header
            className="relative z-10 flex flex-col items-center text-center pointer-events-none"
            style={{
              opacity: titleOpacity,
              transform: `scale(${titleSettle})`,
              willChange: 'opacity, transform',
            }}
          >
            <p
              className={`relative ${
                isNe ? 'font-display-ne tracking-[0.06em]' : 'font-display-en tracking-[0.24em]'
              } text-[clamp(1.05rem,2.2vw,1.62rem)] font-semibold uppercase leading-none mb-2`}
              style={{
                background: 'linear-gradient(180deg, #FFFFFF 0%, #F1D79A 54%, #C2964F 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 18px rgba(0,0,0,0.72))',
              }}
            >
              {UI_COPY.heroTitleTop[language]}
            </p>
            <h1
              className={`relative ${
                isNe ? 'font-display-ne tracking-[0.04em]' : 'font-display-en tracking-[0.18em]'
              } text-[clamp(2.65rem,6.4vw,4.9rem)] font-semibold leading-[1.02]`}
              style={{
                background: 'linear-gradient(180deg, #FFFFFF 0%, #F4DCA4 46%, #BA8D46 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 8px 34px rgba(0,0,0,0.78))',
                textWrap: 'balance',
              }}
            >
              {UI_COPY.heroTitleName[language]}
            </h1>
            <div
              className="relative mt-3 h-px w-28 sm:w-40"
              style={{
                background:
                  'linear-gradient(90deg, rgba(201,169,110,0) 0%, rgba(235,202,138,0.88) 50%, rgba(201,169,110,0) 100%)',
              }}
              aria-hidden="true"
            />
          </header>

          {/* Silent icon-only chevron cue (zero visible scroll-instruction text) */}
          <div
            className={`relative z-20 transition-opacity duration-700 ${
              galleryUnlocked ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          >
            <button
              type="button"
              onClick={handleScrollDownToGifts}
              aria-label={isNe ? 'तल स्क्रोल गर्नुहोस्' : 'Scroll down'}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-black/28 backdrop-blur-[3px] border border-[#C9A96E]/25 text-[#F0D59C]/85 hover:text-[#FFF8EC] hover:bg-black/48 transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Clearly illuminated living winter Christmas village inside inner world */}
        {galleryUnlocked && (
          <LivingVillageSection language={language} reducedMotion={reducedMotion} />
        )}

        {/* Vertical Scroll Gift Box Collection (each gift appears individually with generous spacing) */}
        {galleryUnlocked && (
          <VerticalGiftGallery
            gifts={GIFTS}
            openedGiftIds={openedGiftIds}
            language={language}
            onOpenGift={handleOpenGift}
          />
        )}

        {/* Elegant floral Developer section near the end */}
        {galleryUnlocked && <DeveloperSection language={language} />}
      </div>

      {/* Independent rounded gift modal with layered opening burst & smooth horizontal swipe */}
      <GiftModal
        gift={selectedGift}
        language={language}
        burstKey={giftBurstKey}
        ambientEnabled={ambientEnabled}
        reducedMotion={reducedMotion}
        onClose={handleCloseGift}
        onSlideChange={handleGiftSlideChange}
      />
    </main>
  );
}
