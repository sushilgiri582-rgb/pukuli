export function EyesMotif() {
  return (
    <div
      className="relative mx-auto w-56 h-28 flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Warm ambient radiance */}
      <div
        className="absolute w-48 h-24 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(226,184,108,0.22) 0%, rgba(180,130,56,0.08) 52%, rgba(0,0,0,0) 78%)',
        }}
      />

      <svg
        viewBox="0 0 260 120"
        className="relative w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="eyeGoldStroke" x1="20" y1="60" x2="240" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.1" />
            <stop offset="22%" stopColor="#DFC085" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FFF4DA" stopOpacity="0.98" />
            <stop offset="78%" stopColor="#DFC085" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.1" />
          </linearGradient>
          <radialGradient id="irisGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF6E2" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#DFBA76" stopOpacity="0.58" />
            <stop offset="68%" stopColor="#8F632E" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3B2511" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle outer concentric light arc ripples */}
        <path
          d="M28 60 C68 18, 192 18, 232 60"
          stroke="#C9A96E"
          strokeOpacity="0.18"
          strokeWidth="0.9"
        />
        <path
          d="M28 60 C68 102, 192 102, 232 60"
          stroke="#C9A96E"
          strokeOpacity="0.14"
          strokeWidth="0.9"
        />

        {/* Soft luminous hairline upper & lower contours */}
        <path
          d="M44 60 C78 26, 182 26, 216 60"
          stroke="url(#eyeGoldStroke)"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path
          d="M44 60 C78 94, 182 94, 216 60"
          stroke="url(#eyeGoldStroke)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Delicate secondary inner crease line echoing calm gaze */}
        <path
          d="M66 36 C96 20, 164 20, 194 36"
          stroke="#E7C98A"
          strokeOpacity="0.4"
          strokeWidth="0.85"
          strokeLinecap="round"
        />

        {/* Abstract golden iris & radiant starlight core */}
        <circle cx="130" cy="60" r="26" fill="url(#irisGlow)" />
        <circle cx="130" cy="60" r="20" stroke="#DFC085" strokeOpacity="0.58" strokeWidth="1" />
        <circle cx="130" cy="60" r="13.5" stroke="#FFF2D6" strokeOpacity="0.48" strokeWidth="0.85" strokeDasharray="2 3" />
        <circle cx="130" cy="60" r="5.5" fill="#FFF7E6" fillOpacity="0.92" />

        {/* Fine-line 4-point star glint */}
        <path
          d="M130 43 L131.1 58.9 L147 60 L131.1 61.1 L130 77 L128.9 61.1 L113 60 L128.9 58.9 Z"
          fill="#FFF8EA"
          fillOpacity="0.55"
        />

        {/* Tiny delicate golden spark highlight off-center */}
        <circle cx="139" cy="52" r="1.8" fill="#FFFFFF" fillOpacity="0.82" />
      </svg>
    </div>
  );
}
