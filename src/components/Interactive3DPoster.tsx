import React, { useRef, useState } from 'react';

interface Interactive3DPosterProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Animated 3D floating banner poster with pointer-responsive perspective tilt,
 * moving specular light sheen, depth shadow, and subtle parallax sky sparkles.
 * Uses compositor-only transforms and respects prefers-reduced-motion.
 */
export const Interactive3DPoster: React.FC<Interactive3DPosterProps> = ({
  src,
  alt,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14; // max +/- 7 deg Y tilt
    const rx = (0.5 - py) * 10; // max +/- 5 deg X tilt
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`poster-3d-stage relative select-none ${className}`}
      style={{ perspective: '1300px' }}
    >
      {/* Ambient glowing sky aura behind the 3D poster */}
      <div
        aria-hidden="true"
        className="absolute -inset-2 sm:-inset-3 rounded-[2rem] bg-gradient-to-tr from-sky-400/35 via-blue-400/20 to-cyan-300/35 blur-2xl pointer-events-none transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 0.95 : 0.65,
        }}
      />

      {/* Idle floating + interactive tilt 3D plane */}
      <div
        className={tilt.active ? 'poster-3d-card' : 'poster-3d-card poster-3d-idle'}
        style={{
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`
            : undefined,
          transition: tilt.active
            ? 'transform 120ms ease-out'
            : 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Main artwork surface */}
        <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] max-h-[430px] overflow-hidden rounded-[1.5rem] sm:rounded-[1.75rem] bg-sky-500 border-2 border-white/90 shadow-[0_28px_55px_-20px_rgba(3,105,161,0.48),0_12px_24px_-12px_rgba(14,165,233,0.3)]">
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-transform duration-300"
            style={{
              transform: tilt.active ? 'scale(1.05)' : 'scale(1.02)',
            }}
          />

          {/* Subtle auto-sweeping specular glare */}
          <div
            aria-hidden="true"
            className="poster-sheen-sweep absolute inset-0 pointer-events-none"
          />

          {/* Interactive pointer-tracking specular light */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.55 : 0,
              background: `radial-gradient(circle 280px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.42), rgba(186,230,253,0.12) 45%, transparent 72%)`,
            }}
          />
        </div>

        {/* Floating 3D parallax crystal glints on the outer corners (do not block artwork) */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -top-2 left-10 w-3 h-3 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,0.95),0_0_24px_rgba(56,189,248,0.85)] pointer-events-none poster-glint"
          style={{ transform: 'translateZ(28px)' }}
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute bottom-6 -right-2 w-2.5 h-2.5 rounded-full bg-cyan-100 shadow-[0_0_14px_rgba(186,230,253,0.95),0_0_20px_rgba(14,165,233,0.8)] pointer-events-none poster-glint"
          style={{ transform: 'translateZ(34px)', animationDelay: '1.1s' }}
        />
      </div>
    </div>
  );
};
