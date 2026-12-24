import { ArrowRight } from 'lucide-react';
import { GiftItem, Language, UI_COPY } from '../data/gifts';

interface VerticalGiftGalleryProps {
  gifts: GiftItem[];
  openedGiftIds: Set<number>;
  language: Language;
  onOpenGift: (giftId: number) => void;
}

/**
 * Calm, spacious vertical scrolling gallery unveiling each photorealistic luxury gift box
 * one after another. Boxes stay completely grounded and steady (no jumping, bouncing, or flying).
 */
export function VerticalGiftGallery({
  gifts,
  openedGiftIds,
  language,
  onOpenGift,
}: VerticalGiftGalleryProps) {
  const isNe = language === 'ne';
  const displayFont = isNe ? 'font-display-ne' : 'font-display-en';
  const bodyFont = isNe ? 'font-body-ne' : 'font-body-en';

  return (
    <section
      aria-label="Christmas Gifts"
      className="relative z-10 w-full px-6 sm:px-10 lg:px-16 pb-28 pt-10"
    >
      {/* Smooth deep winter twilight gradient continuing naturally from the outdoor village gardens */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,12,22,0.9) 0%, rgba(7,10,18,0.94) 18%, rgba(6,8,15,0.97) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1120px] flex flex-col divide-y divide-[#C9A96E]/12">
        {gifts.map((gift, index) => {
          const isReversed = index % 2 === 1;
          const wasOpened = openedGiftIds.has(gift.id);

          return (
            <article
              key={gift.id}
              className="min-h-[76vh] sm:min-h-[82vh] py-16 sm:py-24 flex items-center"
            >
              <div
                className={`w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center ${
                  isReversed ? 'lg:[&>.gift-media]:order-2 lg:[&>.gift-copy]:order-1' : ''
                }`}
              >
                {/* Photorealistic stationary gift stage */}
                <div className="gift-media lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => onOpenGift(gift.id)}
                    aria-label={`${UI_COPY.openGift[language]} — ${gift.title[language]}`}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-[#C9A96E]/26 bg-[#090604] shadow-[0_28px_72px_rgba(0,0,0,0.68)] cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E] transition-[border-color,box-shadow] duration-500 hover:border-[#E2BE7C]/60 hover:shadow-[0_32px_84px_rgba(0,0,0,0.78)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={gift.photo}
                        alt={gift.photoAlt[language]}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      />
                      {/* Gentle warm rim sheen only on hover — box never bounces or jumps */}
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                        style={{
                          background:
                            'radial-gradient(ellipse at 50% 60%, rgba(255,214,132,0.12) 0%, rgba(0,0,0,0) 68%)',
                        }}
                      />
                    </div>
                  </button>
                </div>

                {/* Editorial gift copy — clean typography, zero pill badges */}
                <div className="gift-copy lg:col-span-5 flex flex-col items-start text-left">
                  <p className={`${bodyFont} text-[12px] tracking-[0.08em] text-[#C9A96E]/90 mb-3`}>
                    {gift.kicker[language]}
                    {wasOpened && (
                      <span className="text-[#D8CBB8]/55">
                        {' · '}
                        {language === 'en' ? 'Opened' : 'खोलिएको'}
                      </span>
                    )}
                  </p>

                  <h2
                    className={`${displayFont} text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.12] text-[#F7F0E4] mb-4`}
                    style={{ textWrap: 'balance' }}
                  >
                    {gift.title[language]}
                  </h2>

                  <div className="h-px w-14 bg-[#C9A96E]/45 mb-5" aria-hidden="true" />

                  <p className={`${bodyFont} text-[15.5px] sm:text-[16.5px] leading-[1.72] text-[#DDD1C0]/88 max-w-[38ch] mb-8`}>
                    {gift.subtitle[language]}
                  </p>

                  <button
                    type="button"
                    onClick={() => onOpenGift(gift.id)}
                    className={`${bodyFont} group inline-flex items-center gap-3 text-[13.5px] tracking-[0.06em] text-[#F2D79F] hover:text-[#FFF8EC] py-2 border-b border-[#C9A96E]/45 hover:border-[#F2D79F] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]`}
                  >
                    <span>{UI_COPY.openGift[language]}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
