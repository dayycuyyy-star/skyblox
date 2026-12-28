import React from 'react';

/**
 * Animated frosted-ice winter strip featuring crystalline ice cracks,
 * shimmering frost sparkles, and a cute pixel-style ice fisherman
 * dipping his bobber in a glowing ice hole beside a mini tent & log.
 * Pure CSS + crisp SVG — zero external assets, pointer-events: none.
 */
export const IceFishingAnimation: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-3xl border border-sky-200/90 bg-gradient-to-r from-[#dff2ff] via-[#eef8ff] to-[#d6efff] shadow-[inset_0_2px_12px_rgba(255,255,255,0.9),0_8px_24px_-12px_rgba(14,116,144,0.22)] h-16 sm:h-20 select-none pointer-events-none"
    >
      {/* Subtle crystalline ice gloss & crack lines */}
      <svg
        viewBox="0 0 1200 100"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-85"
      >
        {/* Diagonal glassy sheen */}
        <polygon points="120,0 260,0 180,100 40,100" fill="rgba(255,255,255,0.32)" />
        <polygon points="620,0 710,0 640,100 550,100" fill="rgba(255,255,255,0.24)" />
        <polygon points="940,0 1080,0 990,100 850,100" fill="rgba(255,255,255,0.28)" />

        {/* Delicate frost cracks */}
        <g stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.9">
          <path d="M 0 58 L 62 66 L 105 56 M 62 66 L 84 82" />
          <path d="M 380 0 L 402 36 L 424 100 M 402 36 L 378 48" />
          <path d="M 745 100 L 762 46 L 750 0 M 762 46 L 786 60" />
          <path d="M 1090 42 L 1142 22 L 1200 0 M 1142 22 L 1158 46" />
        </g>

        {/* Secondary subtle icy crack shadows */}
        <g stroke="rgba(125,211,252,0.55)" strokeWidth="1" strokeLinecap="round" fill="none">
          <path d="M 2 60 L 63 68 L 106 58" />
          <path d="M 382 0 L 404 37 L 426 100" />
          <path d="M 747 100 L 764 47 L 752 0" />
        </g>
      </svg>

      {/* Shimmering frost sparkles */}
      <span className="frost-sparkle left-[8%] top-[24%]" style={{ animationDelay: '0s' }} />
      <span className="frost-sparkle left-[22%] top-[68%]" style={{ animationDelay: '0.8s' }} />
      <span className="frost-sparkle left-[36%] top-[34%]" style={{ animationDelay: '1.6s' }} />
      <span className="frost-sparkle left-[54%] top-[72%]" style={{ animationDelay: '0.4s' }} />
      <span className="frost-sparkle left-[67%] top-[22%]" style={{ animationDelay: '1.2s' }} />
      <span className="frost-sparkle left-[82%] top-[62%]" style={{ animationDelay: '2.0s' }} />
      <span className="frost-sparkle left-[94%] top-[28%]" style={{ animationDelay: '0.6s' }} />

      {/* Animated Pixel-Art Style Ice Fishing Scene (Right Side) */}
      <div className="absolute right-4 sm:right-10 bottom-0 flex items-end">
        <svg
          width="240"
          height="78"
          viewBox="0 0 240 78"
          className="w-[185px] sm:w-[240px] h-auto overflow-visible"
        >
          {/* Soft ground shadows */}
          <ellipse cx="78" cy="64" rx="22" ry="6" fill="rgba(14,116,144,0.16)" />
          <ellipse cx="122" cy="63" rx="26" ry="7" fill="rgba(14,116,144,0.14)" />
          <ellipse cx="182" cy="63" rx="22" ry="5" fill="rgba(14,116,144,0.12)" />

          {/* Ice Fishing Hole */}
          <g transform="translate(34, 56)">
            <ellipse cx="0" cy="0" rx="20" ry="10.5" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="14" ry="7.2" fill="#0c4a6e" />
            <ellipse cx="-3" cy="-2" rx="6" ry="2.2" fill="#38bdf8" opacity="0.4" />
            {/* Animated ripple ring */}
            <ellipse
              cx="0"
              cy="0"
              rx="10"
              ry="4.8"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="1.2"
              className="animate-iceRipple"
            />
          </g>

          {/* Animated Bobber inside ice hole */}
          <g className="animate-bobberDip">
            <line x1="34" y1="53" x2="34" y2="57" stroke="#0f172a" strokeWidth="1" />
            <circle cx="34" cy="54" r="3.2" fill="#ef4444" stroke="#ffffff" strokeWidth="0.9" />
            <path d="M 30.9 54 A 3.2 3.2 0 0 1 37.1 54 Z" fill="#dc2626" />
          </g>

          {/* Pixel Wooden Log / Crate on the far right */}
          <g transform="translate(186, 46)">
            <rect x="0" y="3" width="32" height="12" rx="4" fill="#c2a37a" stroke="#785e3c" strokeWidth="1.4" />
            <rect x="2" y="5" width="26" height="3.5" rx="1.5" fill="#e5d0b1" opacity="0.7" />
            <ellipse cx="30" cy="9" rx="3.2" ry="5.5" fill="#a8865c" stroke="#785e3c" strokeWidth="1.2" />
            <circle cx="30" cy="9" r="1.4" fill="#785e3c" opacity="0.7" />
          </g>

          {/* Cozy Mini Igloo / Ice Tent */}
          <g transform="translate(106, 20)">
            {/* Subtle steam puff from tiny chimney */}
            <circle cx="24" cy="0" r="3" fill="#ffffff" opacity="0.75" className="animate-steamPuff" />
            {/* Tent body */}
            <path
              d="M 8 42 L 2 30 L 10 14 L 24 6 L 38 14 L 46 30 L 40 42 Z"
              fill="#f8f3e6"
              stroke="#64748b"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Roof shading */}
            <path d="M 24 6 L 38 14 L 46 30 L 24 22 Z" fill="#e2d9c5" opacity="0.75" />
            {/* Cozy warm door flap */}
            <path
              d="M 18 42 L 18 28 Q 24 23 30 28 L 30 42 Z"
              fill="#475569"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {/* Warm lantern glow peeking out */}
            <circle cx="24" cy="34" r="3" fill="#fde047" opacity="0.85" className="animate-pulse" />
            {/* Top knob */}
            <rect x="21" y="3" width="6" height="4" rx="1.5" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
          </g>

          {/* Cute Pixel-Style Ice Fisherman */}
          <g transform="translate(64, 22)" className="animate-fishermanSway">
            {/* Boots / legs */}
            <rect x="6" y="33" width="7" height="8" rx="2" fill="#334155" />
            <rect x="13" y="34" width="8" height="7" rx="2" fill="#1e293b" />
            {/* Winter coat */}
            <rect x="5" y="17" width="16" height="17" rx="4" fill="#d97706" stroke="#7c2d12" strokeWidth="1.4" />
            {/* Cream scarf / chest trim */}
            <rect x="7" y="19" width="12" height="4" rx="1.5" fill="#f1f5f9" />
            {/* White cozy face */}
            <circle cx="13" cy="11" r="6.5" fill="#fed7aa" stroke="#7c2d12" strokeWidth="1.2" />
            {/* Eyes */}
            <circle cx="10.5" cy="11.5" r="1.1" fill="#0f172a" />
            {/* Beanie hat (orange-red Skyblox vibe) */}
            <path d="M 6.5 10 Q 13 1 19.5 10 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.3" />
            <rect x="6" y="8" width="14" height="3" rx="1.5" fill="#f8fafc" stroke="#7c2d12" strokeWidth="1" />
            {/* Fishing rod arm & rod */}
            <g className="animate-rodFlex" style={{ transformOrigin: '8px 23px' }}>
              <line x1="7" y1="24" x2="-24" y2="6" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
              {/* Fishing line down to bobber */}
              <path
                d="M -24 6 Q -28 19 -30 32"
                fill="none"
                stroke="#334155"
                strokeWidth="0.9"
                strokeDasharray="2 1"
              />
            </g>
            {/* Small tackle box next to fisherman */}
            <rect x="-12" y="34" width="11" height="8" rx="2" fill="#475569" stroke="#1e293b" strokeWidth="1.2" />
            <rect x="-10" y="36" width="7" height="2" rx="1" fill="#cbd5e1" />
          </g>
        </svg>
      </div>
    </div>
  );
};
