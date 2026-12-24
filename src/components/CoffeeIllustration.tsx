import { SCENE_ASSETS } from '../data/scenes';

/**
 * Photorealistic cozy winter café coffee & tea photograph framed with gentle live rising steam
 * and warm breathing candlelight glow.
 */
export function CoffeeIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-2xl border border-[#DFBE82]/32 shadow-[0_18px_50px_rgba(0,0,0,0.55)] bg-[#140D08] select-none">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <img
          src={SCENE_ASSETS.cozyCoffeeTea}
          alt="Warm steaming porcelain cup of coffee and clear glass teapot of golden winter tea by candlelight"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />

        {/* Delicate live steam wisps drifting softly off the coffee & tea cups */}
        <svg
          viewBox="0 0 400 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cafeSteamGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#FFF5E2" stopOpacity="0.46" />
              <stop offset="60%" stopColor="#FFF5E2" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FFF5E2" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Steam above coffee cup */}
          <path
            className="animate-steam-1"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            d="M142 178 C134 152, 152 132, 140 106 C133 90, 145 76, 138 58"
            stroke="url(#cafeSteamGrad)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            className="animate-steam-2"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            d="M164 176 C172 146, 154 124, 166 96 C173 78, 162 62, 167 44"
            stroke="url(#cafeSteamGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Steam above glass tea cup */}
          <path
            className="animate-steam-3"
            style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            d="M214 152 C207 128, 224 110, 212 86 C206 72, 218 58, 213 42"
            stroke="url(#cafeSteamGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>

        {/* Subtle warm candlelight flicker over the beeswax votive on the right */}
        <div
          className="animate-candle absolute rounded-full pointer-events-none"
          style={{
            left: '88%',
            top: '51%',
            width: '84px',
            height: '84px',
            background:
              'radial-gradient(circle, rgba(255,222,148,0.44) 0%, rgba(255,156,54,0.18) 42%, rgba(255,120,24,0) 72%)',
            mixBlendMode: 'screen',
          }}
          aria-hidden="true"
        />

        {/* Soft warm vignette blending edges into the card */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 48% 55%, rgba(0,0,0,0) 54%, rgba(16,9,5,0.46) 100%)',
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
