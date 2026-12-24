import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GiftItem, Language, UI_COPY } from '../data/gifts';
import { CoffeeIllustration } from './CoffeeIllustration';
import { EyesMotif } from './EyesMotif';

interface GiftModalProps {
  gift: GiftItem | null;
  language: Language;
  onClose: () => void;
}

/**
 * Independent gift overlay with buttery-native horizontal side-by-side swiping.
 * Horizontal touch gestures stay strictly contained so mobile scrolling never jumps the page underneath.
 */
export function GiftModal({ gift, language, onClose }: GiftModalProps) {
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
      setActiveSlide(clamped);
    },
    [gift]
  );

  const handleTrackScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide) setActiveSlide(idx);
  }, [activeSlide]);

  if (!gift) return null;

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
      {/* Solid translucent warm obsidian backdrop */}
      <button
        type="button"
        aria-label={UI_COPY.close[language]}
        onClick={onClose}
        className="absolute inset-0 bg-[#040202]/82 cursor-pointer"
      />

      <article
        className="animate-card-reveal relative w-full max-w-[680px] max-h-[90vh] flex flex-col rounded-sm border border-[#C9A96E]/36 shadow-[0_36px_110px_rgba(0,0,0,0.86)] overflow-hidden"
        style={{
          background:
            'linear-gradient(165deg, rgba(22,15,11,0.98) 0%, rgba(12,8,6,0.99) 60%, rgba(18,12,8,0.99) 100%)',
        }}
      >
        {/* Top warm metallic hairline */}
        <div
          className="h-px w-full flex-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(201,169,110,0) 0%, rgba(232,198,132,0.9) 50%, rgba(201,169,110,0) 100%)',
          }}
        />

        {/* Modal header */}
        <div className="flex items-start justify-between gap-4 px-6 sm:px-9 pt-6 sm:pt-8 pb-3 flex-none">
          <div className="min-w-0">
            <p className={`${bodyFont} text-[12px] tracking-[0.07em] text-[#C9A96E]/90 mb-1.5`}>
              {gift.kicker[language]}
            </p>
            <h2
              id="gift-modal-heading"
              className={`${displayFont} text-[26px] sm:text-[32px] font-medium leading-[1.15] text-[#F7F0E4]`}
              style={{ textWrap: 'balance' }}
            >
              {gift.title[language]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={UI_COPY.close[language]}
            className="flex-none mt-1 w-9 h-9 flex items-center justify-center rounded-full text-[#D7C7AE]/80 hover:text-[#FFF8EC] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 sm:px-9 pb-2 flex-none">
          <div className="h-px w-14 bg-[#C9A96E]/42" />
        </div>

        {/* Horizontal side-by-side swipeable track */}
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
                className="w-full flex-none snap-center snap-always px-6 sm:px-10 py-6 sm:py-8 overflow-y-auto gift-card-scroll flex flex-col justify-center min-h-[300px] sm:min-h-[360px] max-h-[60vh]"
              >
                <h3
                  className={`${displayFont} text-[22px] sm:text-[26px] font-medium text-[#E8CB92] mb-5 ${
                    slide.kind === 'coffee-art' || slide.kind === 'coffee-message'
                      ? 'text-center'
                      : ''
                  }`}
                >
                  {slide.heading[language]}
                </h3>

                {slide.kind === 'eyes-letter' && (
                  <div className="mb-5">
                    <EyesMotif />
                  </div>
                )}

                {slide.kind === 'coffee-art' && (
                  <div className="py-2 mb-4">
                    <CoffeeIllustration />
                  </div>
                )}

                {slide.kind === 'coffee-message' && (
                  <div
                    className={`${displayFont} text-[23px] sm:text-[27px] leading-[1.6] text-[#F5ECDE] space-y-5 text-center`}
                  >
                    {UI_COPY.coffeeExact[language].map((line, li) => (
                      <p key={li}>{line}</p>
                    ))}
                  </div>
                )}

                {slide.paragraphs && (
                  <div
                    className={`${bodyFont} text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[#EBE1D2] space-y-4 ${
                      slide.kind === 'coffee-art' ? 'text-center text-[#D8CBB8]/85 text-[14px]' : ''
                    }`}
                  >
                    {slide.paragraphs[language].map((p, pi) => (
                      <p key={pi}>{p}</p>
                    ))}
                  </div>
                )}

                {slide.stanzas && (
                  <div
                    className={`${displayFont} italic text-[20px] sm:text-[23px] leading-[1.68] text-[#F4ECE0] space-y-5`}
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
                  <p className={`${displayFont} italic text-[20px] sm:text-[22px] text-[#DFC085] pt-5`}>
                    {slide.signature[language]}
                  </p>
                )}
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
                className={`hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 items-center justify-center rounded-full text-[#E5C990] transition-opacity cursor-pointer ${
                  activeSlide === 0
                    ? 'opacity-20 pointer-events-none'
                    : 'opacity-75 hover:opacity-100 hover:bg-white/8'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeSlide + 1)}
                disabled={activeSlide === totalSlides - 1}
                aria-label="Next"
                className={`hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 items-center justify-center rounded-full text-[#E5C990] transition-opacity cursor-pointer ${
                  activeSlide === totalSlides - 1
                    ? 'opacity-20 pointer-events-none'
                    : 'opacity-75 hover:opacity-100 hover:bg-white/8'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Footer with clean pagination indicator & close button */}
        <div className="px-6 sm:px-9 py-4 border-t border-[#C9A96E]/18 flex items-center justify-between gap-4 flex-none">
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
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      i === activeSlide
                        ? 'w-7 bg-[#E2BE7C]'
                        : 'w-2 bg-[#C9A96E]/32 hover:bg-[#C9A96E]/60'
                    }`}
                  />
                ))}
              </div>
            )}
            {totalSlides > 1 && (
              <span className={`${bodyFont} text-[11.5px] text-[#CBBBA3]/55 hidden sm:inline`}>
                {UI_COPY.swipeHint[language]}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`${bodyFont} text-[13px] tracking-[0.04em] text-[#E6CE9E] hover:text-[#FFF8EC] py-1.5 px-3 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]`}
          >
            {UI_COPY.close[language]}
          </button>
        </div>
      </article>
    </div>
  );
}
