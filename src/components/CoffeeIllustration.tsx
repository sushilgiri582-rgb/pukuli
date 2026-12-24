export function CoffeeIllustration() {
  return (
    <div className="relative mx-auto w-44 h-36 flex items-center justify-center select-none" aria-hidden="true">
      {/* Soft golden warm café pool behind cup */}
      <div
        className="absolute w-36 h-36 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(226,174,98,0.28) 0%, rgba(180,120,56,0.12) 48%, rgba(0,0,0,0) 74%)',
        }}
      />

      <svg
        viewBox="0 0 220 175"
        className="relative w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cupBody" x1="58" y1="78" x2="152" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8F1E5" />
            <stop offset="52%" stopColor="#E7DACA" />
            <stop offset="100%" stopColor="#C4B09A" />
          </linearGradient>
          <linearGradient id="cupRim" x1="60" y1="78" x2="152" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DFC085" />
            <stop offset="50%" stopColor="#F9EFE0" />
            <stop offset="100%" stopColor="#B89052" />
          </linearGradient>
          <radialGradient id="espressoCrema" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#8E5B32" />
            <stop offset="68%" stopColor="#4A2B16" />
            <stop offset="100%" stopColor="#261409" />
          </radialGradient>
          <linearGradient id="saucerGrad" x1="32" y1="130" x2="184" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DFD1BE" />
            <stop offset="48%" stopColor="#F5EDE0" />
            <stop offset="100%" stopColor="#B8A28A" />
          </linearGradient>
          <linearGradient id="steamStroke" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#F6E6C9" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#F6E6C9" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Gently rising warm steam wisps */}
        <path
          className="animate-steam-1"
          style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
          d="M90 70 C84 56, 98 46, 90 32 C84 22, 92 12, 88 4"
          stroke="url(#steamStroke)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          className="animate-steam-2"
          style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
          d="M108 68 C115 52, 100 40, 109 26 C115 16, 106 8, 110 0"
          stroke="url(#steamStroke)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          className="animate-steam-3"
          style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
          d="M126 70 C121 57, 134 48, 126 35 C121 27, 127 18, 124 10"
          stroke="url(#steamStroke)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Soft table shadow under saucer */}
        <ellipse cx="108" cy="148" rx="68" ry="12" fill="rgba(0,0,0,0.45)" />

        {/* Saucer */}
        <ellipse cx="108" cy="139" rx="64" ry="14" fill="url(#saucerGrad)" />
        <ellipse cx="108" cy="137" rx="60" ry="11.5" stroke="#C8A262" strokeOpacity="0.55" strokeWidth="1" />
        <ellipse cx="108" cy="136.5" rx="32" ry="6" fill="rgba(85,58,34,0.22)" />

        {/* Cup handle */}
        <path
          d="M148 92 C169 91, 173 118, 145 123"
          stroke="#E5D6C3"
          strokeWidth="7.5"
          strokeLinecap="round"
        />
        <path
          d="M148 92 C169 91, 173 118, 145 123"
          stroke="#C8A262"
          strokeOpacity="0.5"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Porcelain cup body */}
        <path
          d="M64 82 C64 118, 76 137, 106 137 C136 137, 149 118, 149 82 Z"
          fill="url(#cupBody)"
        />
        {/* Delicate gold band */}
        <path
          d="M68 100 C88 107, 124 107, 145 100"
          stroke="#C9A25B"
          strokeOpacity="0.6"
          strokeWidth="1.1"
        />

        {/* Cup rim */}
        <ellipse cx="106.5" cy="82" rx="42.5" ry="12.5" fill="url(#cupRim)" />
        {/* Coffee liquid & warm crema */}
        <ellipse cx="106.5" cy="83" rx="37.5" ry="9.8" fill="url(#espressoCrema)" />
        {/* Delicate cream swirl heart-like shimmer */}
        <path
          d="M95 83 C95 79.8, 102 79, 106.5 83 C111 79, 118 79.8, 118 83 C118 86.2, 111 87.8, 106.5 88.5 C102 87.8, 95 86.2, 95 83 Z"
          fill="#EBD2AE"
          fillOpacity="0.55"
        />
        <ellipse cx="96" cy="79.5" rx="8" ry="1.8" fill="#FFFFFF" fillOpacity="0.32" />
      </svg>
    </div>
  );
}
