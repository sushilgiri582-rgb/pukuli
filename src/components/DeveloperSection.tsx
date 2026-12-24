import { Mail, MessageCircle } from 'lucide-react';
import { DEVELOPER_CONTACT } from '../data/developer';
import { Language } from '../data/gifts';

interface DeveloperSectionProps {
  language: Language;
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-8.1h2.7l.4-3.2h-3.1V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.4v3.2h2.7V21h3.4z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Refined floral Website Developer card near the end of the Christmas experience.
 * Cleanly honors Sushil Giri with four recognizable contact icons configured in src/data/developer.ts.
 */
export function DeveloperSection({ language }: DeveloperSectionProps) {
  const isNe = language === 'ne';
  const displayFont = isNe ? 'font-display-ne' : 'font-display-en';
  const bodyFont = isNe ? 'font-body-ne' : 'font-body-en';

  const cleanWhatsapp = DEVELOPER_CONTACT.whatsappNumber.replace(/[^\d]/g, '');

  const links = [
    {
      id: 'facebook',
      label: 'Facebook',
      href: DEVELOPER_CONTACT.facebookUrl || '',
      icon: <FacebookIcon className="w-[18px] h-[18px]" />,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}` : '',
      icon: <MessageCircle className="w-[18px] h-[18px]" />,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: DEVELOPER_CONTACT.instagramUrl || '',
      icon: <InstagramIcon className="w-[18px] h-[18px]" />,
    },
    {
      id: 'email',
      label: 'Email',
      href: DEVELOPER_CONTACT.email ? `mailto:${DEVELOPER_CONTACT.email}` : '',
      icon: <Mail className="w-[18px] h-[18px]" />,
    },
  ];

  return (
    <footer className="relative z-10 w-full px-6 sm:px-10 pt-8 pb-24 sm:pb-28">
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,8,15,0.97) 0%, rgba(7,6,10,0.98) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[680px] overflow-hidden rounded-[28px] border border-[#DFBE82]/28 px-7 sm:px-12 py-11 sm:py-14 text-center shadow-[0_30px_90px_rgba(0,0,0,0.68)]"
        style={{
          background:
            'linear-gradient(160deg, rgba(22,18,24,0.94) 0%, rgba(12,11,16,0.96) 55%, rgba(20,15,18,0.95) 100%)',
        }}
      >
        {/* Soft warm golden halo */}
        <div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-[78%] h-40 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(242,202,126,0.22) 0%, rgba(242,180,196,0.08) 46%, rgba(0,0,0,0) 76%)',
          }}
          aria-hidden="true"
        />

        {/* Delicate botanical gold corner flourishes */}
        <svg
          viewBox="0 0 64 64"
          className="absolute top-3 left-3 w-12 h-12 pointer-events-none opacity-80"
          fill="none"
          aria-hidden="true"
        >
          <path d="M6 6 C22 10, 34 22, 38 38" stroke="#E5C689" strokeOpacity="0.4" strokeWidth="1" strokeLinecap="round" />
          <path d="M16 11 C18 4, 26 5, 22 13" fill="#F4C2D0" fillOpacity="0.18" stroke="#E5C689" strokeOpacity="0.34" strokeWidth="0.8" />
          <path d="M11 19 C4 20, 6 28, 14 25" fill="#E5C689" fillOpacity="0.14" stroke="#E5C689" strokeOpacity="0.32" strokeWidth="0.8" />
        </svg>
        <svg
          viewBox="0 0 64 64"
          className="absolute bottom-3 right-3 w-12 h-12 rotate-180 pointer-events-none opacity-70"
          fill="none"
          aria-hidden="true"
        >
          <path d="M6 6 C22 10, 34 22, 38 38" stroke="#E5C689" strokeOpacity="0.4" strokeWidth="1" strokeLinecap="round" />
          <path d="M16 11 C18 4, 26 5, 22 13" fill="#F4C2D0" fillOpacity="0.18" stroke="#E5C689" strokeOpacity="0.34" strokeWidth="0.8" />
          <path d="M11 19 C4 20, 6 28, 14 25" fill="#E5C689" fillOpacity="0.14" stroke="#E5C689" strokeOpacity="0.32" strokeWidth="0.8" />
        </svg>

        <p className={`${bodyFont} relative text-[11.5px] tracking-[0.16em] uppercase text-[#E2C284]/85 mb-2.5`}>
          {isNe ? DEVELOPER_CONTACT.roleNe : DEVELOPER_CONTACT.roleEn}
        </p>

        <h2
          className={`${displayFont} relative text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.12] text-[#FBF4E8]`}
          style={{
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F2D79B 56%, #C69A52 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {DEVELOPER_CONTACT.name}
        </h2>

        <div
          className="mx-auto mt-4 mb-7 h-px w-24"
          style={{
            background:
              'linear-gradient(90deg, rgba(201,169,110,0) 0%, rgba(235,202,138,0.75) 50%, rgba(201,169,110,0) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Four recognizable clickable contact buttons */}
        <div className="relative flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
          {links.map((item) => {
            const isConfigured = Boolean(item.href);
            const commonCls = `${bodyFont} group inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] border transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C9A96E] ${
              isConfigured
                ? 'border-[#DFBE82]/34 bg-white/[0.06] text-[#F3E5C8] hover:border-[#F0D39A]/68 hover:bg-white/[0.12] cursor-pointer'
                : 'border-[#DFBE82]/22 bg-white/[0.035] text-[#E6D7BC]/78 hover:border-[#DFBE82]/42 hover:text-[#FFF7E8] cursor-pointer'
            }`;

            if (isConfigured) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.id === 'email' ? undefined : '_blank'}
                  rel={item.id === 'email' ? undefined : 'noopener noreferrer'}
                  aria-label={item.label}
                  className={commonCls}
                >
                  <span className="text-[#E9C888]">{item.icon}</span>
                  <span>{item.label}</span>
                </a>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                title={`${item.label} — ready to connect`}
                className={commonCls}
              >
                <span className="text-[#E9C888]/90">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
