import { useEffect } from 'react';
import { X } from 'lucide-react';
import { GiftItem, Language, UI_COPY } from '../data/gifts';
import { CoffeeIllustration } from './CoffeeIllustration';
import { EyesMotif } from './EyesMotif';

interface GiftModalProps {
  gift: GiftItem | null;
  visible: boolean;
  language: Language;
  onClose: () => void;
}

export function GiftModal({ gift, visible, language, onClose }: GiftModalProps) {
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, onClose]);

  if (!gift || !visible) return null;

  const isNe = language === 'ne';
  const displayFont = isNe ? 'font-display-ne' : 'font-display-en';
  const bodyFont = isNe ? 'font-body-ne' : 'font-body-en';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-card-title"
    >
      {/* Subtle dark veil (no backdrop-blur over active WebGL canvas) */}
      <button
        type="button"
        aria-label={UI_COPY.close[language]}
        onClick={onClose}
        className="absolute inset-0 bg-[#050302]/66 cursor-pointer transition-opacity duration-300"
      />

      <article
        className="animate-card-reveal relative w-full max-w-[600px] max-h-[86vh] flex flex-col rounded-sm border border-[#C9A96E]/38 shadow-[0_32px_95px_rgba(0,0,0,0.78)] overflow-hidden"
        style={{
          background:
            'linear-gradient(165deg, rgba(24,16,12,0.96) 0%, rgba(14,9,7,0.97) 58%, rgba(20,13,9,0.98) 100%)',
        }}
      >
        {/* Top warm golden hairline sheen */}
        <div
          className="h-px w-full flex-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(201,169,110,0) 0%, rgba(226,193,128,0.88) 50%, rgba(201,169,110,0) 100%)',
          }}
        />

        {/* Header row */}
        <div className="flex items-start justify-between gap-4 px-7 sm:px-10 pt-7 sm:pt-9 pb-3 flex-none">
          <div className="min-w-0">
            <p className={`${bodyFont} text-[12px] tracking-[0.06em] text-[#C9A96E]/90 mb-2`}>
              {gift.kicker[language]}
            </p>
            <h2
              id="gift-card-title"
              className={`${displayFont} text-[28px] sm:text-[34px] leading-[1.16] font-medium text-[#F6EFE2]`}
              style={{ textWrap: 'balance' }}
            >
              {gift.title[language]}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={UI_COPY.close[language]}
            className="flex-none mt-1 w-9 h-9 flex items-center justify-center rounded-full text-[#D7C7AE]/75 hover:text-[#FFF8EC] hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hairline gold ornament divider */}
        <div className="px-7 sm:px-10 pb-5 flex-none">
          <div className="h-px w-16 bg-[#C9A96E]/45" />
        </div>

        {/* Scrollable inner content */}
        <div className="gift-card-scroll overflow-y-auto px-7 sm:px-10 pb-7 sm:pb-9 space-y-6">
          {/* Special abstract artistic motif for Eyes & Expressions */}
          {gift.isEyesGift && (
            <div className="pt-1 pb-1">
              <EyesMotif />
            </div>
          )}

          {/* Special animated coffee cup illustration for Coffee Invitation */}
          {gift.isCoffee && (
            <div className="pt-1 pb-2">
              <CoffeeIllustration />
            </div>
          )}

          {gift.isCoffee && (
            <div
              className={`${displayFont} text-[22px] sm:text-[25px] leading-[1.6] text-[#F4EBDC] space-y-5 text-center`}
            >
              {UI_COPY.coffeeExact[language].map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}

          {gift.paragraphs && (
            <div
              className={`${bodyFont} text-[15.5px] sm:text-[16px] leading-[1.78] text-[#EBE1D2] space-y-4`}
            >
              {gift.paragraphs[language].map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}

          {/* Optional poem section inside Eyes & Expressions gift */}
          {gift.stanzas && (
            <div className="pt-4 border-t border-[#C9A96E]/22 space-y-4">
              {gift.poemSectionTitle && (
                <h3
                  className={`${displayFont} text-[22px] sm:text-[24px] font-medium text-[#E6C98E]`}
                >
                  {gift.poemSectionTitle[language]}
                </h3>
              )}
              <div
                className={`${displayFont} italic text-[20px] sm:text-[22px] leading-[1.66] text-[#F3EADB] space-y-5`}
              >
                {gift.stanzas[language].map((stanza, si) => (
                  <div key={si} className="space-y-1.5">
                    {stanza.map((line, li) => (
                      <p key={li}>{line}</p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Multi-poem collection for Gift #4 */}
          {gift.poems && (
            <div className="space-y-7 pt-1">
              {gift.poems.map((poem, pi) => (
                <section
                  key={pi}
                  className="pb-6 border-b border-[#C9A96E]/18 last:border-b-0 last:pb-0 space-y-3"
                >
                  <h3
                    className={`${displayFont} text-[21px] sm:text-[23px] font-medium text-[#E6C98E]`}
                  >
                    {poem.heading[language]}
                  </h3>
                  <div
                    className={`${displayFont} italic text-[20px] sm:text-[22px] leading-[1.68] text-[#F3EADB] space-y-1.5`}
                  >
                    {poem.stanzas[language].map((stanza, si) =>
                      stanza.map((line, li) => <p key={`${si}-${li}`}>{line}</p>)
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}

          {gift.signature && (
            <p className={`${displayFont} italic text-[20px] sm:text-[21px] text-[#DFC085] pt-2`}>
              {gift.signature[language]}
            </p>
          )}
        </div>

        {/* Minimal close control */}
        <div className="px-7 sm:px-10 py-4 border-t border-[#C9A96E]/18 flex justify-end flex-none">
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
