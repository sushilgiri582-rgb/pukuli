import { useMemo } from 'react';

export function EyesMotif() {
  const starPoints = useMemo(
    () => [
      { cx: 56, cy: 40, r: 1.4 },
      { cx: 244, cy: 36, r: 1.2 },
      { cx: 74, cy: 96, r: 1.1 },
      { cx: 228, cy: 94, r: 1.4 },
    ],
    []
  );

  return (
    <div
      className="relative mx-auto w-72 h-32 flex items-center justify-center select-none"
      aria-hidden="true"
    >
      {/* Warm golden halo behind the delicate botanical eye emblem */}
      <div
        className="absolute w-60 h-28 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(235,194,116,0.28) 0%, rgba(188,136,58,0.1) 52%, rgba(0,0,0,0) 78%)',
        }}
      />

      <svg
        viewBox="0 0 300 130"
        className="relative w-full h-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="eyeGoldStroke" x1="36" y1="65" x2="264" y2="65" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C9A96E" stopOpacity="0.1" />
            <stop offset="22%" stopColor="#E4C688" stopOpacity="0.88" />
            <stop offset="50%" stopColor="#FFF7E6" stopOpacity="0.98" />
            <stop offset="78%" stopColor="#E4C688" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#C9A96E" stopOpacity="0.1" />
          </linearGradient>
          <radialGradient id="irisGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF8E8" stopOpacity="0.96" />
            <stop offset="28%" stopColor="#E2BE78" stopOpacity="0.6" />
            <stop offset="68%" stopColor="#8F632E" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3B2511" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Delicate botanical olive/gold leaf sprigs gently framing each side */}
        <g stroke="#E3C384" strokeOpacity="0.48" strokeWidth="1" strokeLinecap="round">
          <path d="M22 65 C36 63, 46 62, 58 65" />
          <path d="M32 64 C28 53, 35 49, 41 59" fill="#E3C384" fillOpacity="0.14" />
          <path d="M40 64 C42 75, 34 78, 30 68" fill="#E3C384" fillOpacity="0.12" />
          <path d="M278 65 C264 63, 254 62, 242 65" />
          <path d="M268 64 C272 53, 265 49, 259 59" fill="#E3C384" fillOpacity="0.14" />
          <path d="M260 64 C258 75, 266 78, 270 68" fill="#E3C384" fillOpacity="0.12" />
        </g>

        {/* Subtle outer concentric light arc ripples */}
        <path d="M52 65 C90 22, 210 22, 248 65" stroke="#C9A96E" strokeOpacity="0.2" strokeWidth="0.9" />
        <path d="M52 65 C90 108, 210 108, 248 65" stroke="#C9A96E" strokeOpacity="0.15" strokeWidth="0.9" />

        {/* Soft luminous hairline upper & lower contours */}
        <path
          d="M66 65 C100 30, 200 30, 234 65"
          stroke="url(#eyeGoldStroke)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M66 65 C100 100, 200 100, 234 65"
          stroke="url(#eyeGoldStroke)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Subtle flowing front-wave accent curve echoing softly wavy front hair */}
        <path
          d="M84 36 C116 18, 184 18, 216 36"
          stroke="#EBD095"
          strokeOpacity="0.45"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <path
          d="M110 22 C132 10, 152 24, 174 15"
          stroke="#F4DCA4"
          strokeOpacity="0.34"
          strokeWidth="0.85"
          strokeLinecap="round"
        />

        {/* Abstract golden iris & radiant starlight core */}
        <circle cx="150" cy="65" r="27" fill="url(#irisGlow)" />
        <circle cx="150" cy="65" r="20.5" stroke="#DFC085" strokeOpacity="0.6" strokeWidth="1" />
        <circle
          cx="150"
          cy="65"
          r="13.5"
          stroke="#FFF2D6"
          strokeOpacity="0.52"
          strokeWidth="0.85"
          strokeDasharray="2 3"
        />
        <circle cx="150" cy="65" r="5.5" fill="#FFF7E6" fillOpacity="0.94" />

        {/* Fine-line 4-point star glint */}
        <path
          d="M150 47 L151.1 63.9 L168 65 L151.1 66.1 L150 83 L148.9 66.1 L132 65 L148.9 63.9 Z"
          fill="#FFF8EA"
          fillOpacity="0.58"
        />
        <circle cx="159" cy="57" r="1.8" fill="#FFFFFF" fillOpacity="0.86" />

        {/* Tiny starlight motes */}
        {starPoints.map((sp, i) => (
          <circle key={i} cx={sp.cx} cy={sp.cy} r={sp.r} fill="#F5DFB0" fillOpacity="0.6" />
        ))}
      </svg>
    </div>
  );
}
