import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GiftItem, GiftTheme, Language, UI_COPY } from '../data/gifts';
import { CoffeeIllustration } from './CoffeeIllustration';
import { EyesMotif } from './EyesMotif';
import { GiftOpeningBurst } from './GiftOpeningBurst';

interface GiftModalProps {
  gift: GiftItem | null;
  language: Language;
  burstKey: number;
  ambientEnabled: boolean;
  reducedMotion: boolean;
  onClose: () => void;
  onSlideChange?: () => void;
}

const THEME_PALETTES: Record<
  GiftTheme,
  { shell: string; inner: string; border: string; accent: string; halo: string; leaf: string }
> = {
  crimson: {
    shell: 'linear-gradient(155deg, #2B1214 0%, #170B0C 58%, #221012 100%)',
    inner: 'rgba(54, 24, 26, 0.42)',
    border: 'rgba(232, 190, 124, 0.34)',
    accent: '#F0CFA0',
    halo: 'rgba(214, 86, 86, 0.2)',
    leaf: '#E2B87D',
  },
  cream: {
    shell: 'linear-gradient(155deg, #2A211B 0%, #19130F 58%, #241B15 100%)',
    inner: 'rgba(72, 56, 44, 0.36)',
    border: 'rgba(238, 208, 158, 0.36)',
    accent: '#F5DFB6',
    halo: 'rgba(238, 208, 154, 0.2)',
    leaf: '#E5CA98',
  },
  gold: {
    shell: 'linear-gradient(155deg, #2B2012 0%, #17110A 58%, #251B0F 100%)',
    inner: 'rgba(74, 54, 26, 0.38)',
    border: 'rgba(242, 206, 132, 0.44)',
    accent: '#F7DFAC',
    halo: 'rgba(236, 188, 92, 0.26)',
    leaf: '#EDD08E',
  },
  emerald: {
    shell: 'linear-gradient(155deg, #10241C 0%, #0A1612 58%, #0E1F19 100%)',
    inner: 'rgba(24, 58, 44, 0.4)',
    border: 'rgba(218, 194, 136, 0.34)',
    accent: '#E8D5A6',
    halo: 'rgba(74, 168, 122, 0.2)',
    leaf: '#CFE0C8',
  },
  espresso: {
    shell: 'linear-gradient(155deg, #261A12 0%, #150E09 58%, #21150E 100%)',
    inner: 'rgba(64, 42, 28, 0.38)',
    border: 'rgba(232, 194, 138, 0.36)',
    accent: '#F4D8AA',
    halo: 'rgba(228, 162, 82, 0.22)',
    leaf: '#E4C28E',
  },
};

function BotanicalCorner({ color, className }: { color: string; className: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`w-12 h-12 sm:w-14 sm:h-14 pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M6 6 C22 10, 34 22, 38 38" stroke={color} strokeOpacity="0.38" strokeWidth="1" strokeLinecap="round" />
      <path d="M16 11 C18 4, 26 5, 22 13" fill={color} fillOpacity="0.16" stroke={color} strokeOpacity="0.35" strokeWidth="0.8" />
      <path d="M11 19 C4 20, 6 28, 14 25" fill={color} fillOpacity="0.14" stroke={color} strokeOpacity="0.32" strokeWidth="0.8" />
      <circle cx="40" cy="40" r="1.8" fill={color} fillOpacity="0.52" />
      <circle cx="30" cy="18" r="1.3" fill={color} fillOpacity="0.4" />
    </svg>
  );
}

/**
 * Redesigned rounded, warm, layered gift interior with delicate floral flourishes,
 * distinct theme accents per gift, and isolated horizontal touch swiping.
 */
export function GiftModal({
  gift,
  language,
  burstKey,
  ambientEnabled,
  reducedMotion,
  onClose,
  onSlideChange,
}: GiftModalProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  // Lock background page scroll while modal is open and restore exact scroll position cleanly on close
  useEffect(() => {
    if (!gift) return;
    setActiveSlide(0);
    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') scrollToSlide(activeSlide + 1);
      if (e.key === 'ArrowLeft') scrollToSlide(activeSlide - 1);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift]);

  const scrollToSlide = useCallback(
    (index: number) => {
      if (!gift || !trackRef.current) return;
      const clamped = Math.max(0, Math.min(gift.slides.length - 1, index));
      const slideWidth = trackRef.current.clientWidth;
      trackRef.current.scrollTo({
        left: clamped * slideWidth,
        behavior: 'smooth',
      });
      if (clamped !== activeSlide) {
        setActiveSlide(clamped);
        onSlideChange?.();
      }
    },
    [gift, activeSlide, onSlideChange]
  );

  const handleTrackScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide) {
      setActiveSlide(idx);
      onSlideChange?.();
    }
  }, [activeSlide, onSlideChange]);

  if (!gift) return null;

  const palette = THEME_PALETTES[gift.theme];
  const isNe = language === 'ne';
  const displayFont = isNe ? 'font-display-ne' : 'font-display-en';
  const bodyFont = isNe ? 'font-body-ne' : 'font-body-en';
  const totalSlides = gift.slides.length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-heading"
    >
      {/* Translucent velvet obsidian backdrop */}
      <button
        type="button"
        aria-label={UI_COPY.close[language]}
        onClick={onClose}
        className="absolute inset-0 bg-[#050303]/80 backdrop-blur-[3px] cursor-pointer"
      />

      {/* Celebratory layered burst of petals, pine leaves, hearts & sparkles around the gift card */}
      <GiftOpeningBurst
        burstKey={burstKey}
        active={ambientEnabled}
        reducedMotion={reducedMotion}
      />

      <article
        className="animate-card-reveal relative z-[2] w-full max-w-[680px] max-h-[90vh] flex flex-col rounded-[28px] shadow-[0_38px_110px_rgba(0,0,0,0.88)] overflow-hidden"
        style={{
          background: palette.shell,
          border: `1px solid ${palette.border}`,
        }}
      >
        {/* Soft warm top ambient glow tailored to each gift */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[85%] h-48 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${palette.halo} 0%, rgba(0,0,0,0) 72%)`,
          }}
          aria-hidden="true"
        />

        {/* Delicate floral corner ornaments */}
        <BotanicalCorner color={palette.leaf} className="absolute top-2.5 left-2.5 opacity-85" />
        <BotanicalCorner color={palette.leaf} className="absolute bottom-2.5 right-2.5 rotate-180 opacity-65" />

        {/* Header */}
        <div className="relative flex items-start justify-between gap-4 px-6 sm:px-9 pt-6 sm:pt-7 pb-3 flex-none">
          <div className="min-w-0">
            <p className={`${bodyFont} text-[12px] tracking-[0.09em] uppercase text-[#DFBE82]/90 mb-1.5`}>
              {gift.kicker[language]}
            </p>
            <h2
              id="gift-modal-heading"
              className={`${displayFont} text-[25px] sm:text-[31px] font-medium leading-[1.16] text-[#FBF5EA]`}
              style={{ textWrap: 'balance' }}
            >
              {gift.title[language]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={UI_COPY.close[language]}
            className="flex-none mt-0.5 w-9 h-9 flex items-center justify-center rounded-full bg-white/[0.06] text-[#E6D6BC]/85 hover:text-[#FFF8EC] hover:bg-white/[0.14] transition-colors cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal side-by-side swipeable layered cards */}
        <div className="relative flex-1 min-h-0 flex items-stretch">
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="gift-swipe-track w-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
            style={{
              touchAction: 'pan-x',
              overscrollBehaviorX: 'contain',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {gift.slides.map((slide, idx) => (
              <div
                key={idx}
                className="w-full flex-none snap-center snap-always px-5 sm:px-8 py-3 sm:py-4 flex flex-col justify-center"
              >
                <div
                  className="overflow-y-auto gift-card-scroll rounded-2xl px-6 sm:px-9 py-7 sm:py-9 flex flex-col justify-center min-h-[270px] sm:min-h-[330px] max-h-[58vh]"
                  style={{
                    background: palette.inner,
                    border: '1px solid rgba(235, 206, 148, 0.16)',
                    boxShadow: 'inset 0 1px 0 rgba(255,245,222,0.08)',
                  }}
                >
                  <h3
                    className={`${displayFont} text-[22px] sm:text-[26px] font-medium mb-4 ${
                      slide.kind === 'coffee-art' || slide.kind === 'coffee-message' || slide.kind === 'eyes-letter'
                        ? 'text-center'
                        : ''
                    }`}
                    style={{ color: palette.accent }}
                  >
                    {slide.heading[language]}
                  </h3>

                  {slide.kind === 'eyes-letter' && (
                    <div className="mb-4">
                      <EyesMotif />
                    </div>
                  )}

                  {slide.kind === 'coffee-art' && (
                    <div className="py-1 mb-4">
                      <CoffeeIllustration />
                    </div>
                  )}

                  {slide.kind === 'coffee-message' && (
                    <div
                      className={`${displayFont} text-[22px] sm:text-[27px] leading-[1.62] text-[#F9F2E4] space-y-5 text-center`}
                    >
                      {UI_COPY.coffeeExact[language].map((line, li) => (
                        <p key={li}>{line}</p>
                      ))}
                    </div>
                  )}

                  {slide.paragraphs && (
                    <div
                      className={`${bodyFont} text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[#EFE6D8] space-y-4 ${
                        slide.kind === 'coffee-art' ? 'text-center text-[#E4D6C2]/90 text-[14.5px]' : ''
                      }`}
                    >
                      {slide.paragraphs[language].map((p, pi) => (
                        <p key={pi}>{p}</p>
                      ))}
                    </div>
                  )}

                  {slide.stanzas && (
                    <div
                      className={`${displayFont} italic text-[20px] sm:text-[23px] leading-[1.68] text-[#F7EFE2] space-y-5 text-center sm:text-left`}
                    >
                      {slide.stanzas[language].map((stanza, si) => (
                        <div key={si} className="space-y-1.5">
                          {stanza.map((line, li) => (
                            <p key={li}>{line}</p>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}

                  {slide.signature && (
                    <p
                      className={`${displayFont} italic text-[20px] sm:text-[22px] pt-5`}
                      style={{ color: palette.accent }}
                    >
                      {slide.signature[language]}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Subtle desktop side navigation arrows */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide - 1)}
                disabled={activeSlide === 0}
                aria-label="Previous"
                className={`hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 w-8 h-8 items-center justify-center rounded-full bg-black/25 text-[#EDD197] transition-opacity cursor-pointer ${
                  activeSlide === 0
                    ? 'opacity-15 pointer-events-none'
                    : 'opacity-80 hover:opacity-100 hover:bg-black/45'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide + 1)}
                disabled={activeSlide === totalSlides - 1}
                aria-label="Next"
                className={`hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 items-center justify-center rounded-full bg-black/25 text-[#EDD197] transition-opacity cursor-pointer ${
                  activeSlide === totalSlides - 1
                    ? 'opacity-15 pointer-events-none'
                    : 'opacity-80 hover:opacity-100 hover:bg-black/45'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Footer with rounded pagination dots & close control */}
        <div className="relative px-6 sm:px-9 pt-2 pb-5 flex items-center justify-between gap-4 flex-none">
          <div className="flex items-center gap-3 min-w-0">
            {totalSlides > 1 && (
              <div className="flex items-center gap-2" role="tablist" aria-label="Gift pages">
                {gift.slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === activeSlide}
                    aria-label={`${i + 1} / ${totalSlides}`}
                    onClick={() => scrollToSlide(i)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      i === activeSlide
                        ? 'w-7 bg-[#EAD094]'
                        : 'w-2 bg-[#C9A96E]/35 hover:bg-[#C9A96E]/65'
                    }`}
                  />
                ))}
              </div>
            )}
            {totalSlides > 1 && (
              <span className={`${bodyFont} text-[12px] text-[#D8C7AE]/65`}>
                {UI_COPY.swipeHint[language]}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`${bodyFont} rounded-full px-4 py-1.5 text-[13px] tracking-[0.04em] bg-white/[0.08] text-[#F2DFB4] hover:bg-white/[0.16] hover:text-[#FFF9EC] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]`}
          >
            {UI_COPY.close[language]}
          </button>
        </div>
      </article>
    </div>
  );
}
