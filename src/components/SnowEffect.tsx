import React, { useMemo } from 'react';

interface SnowflakeItem {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  variant: 'glyph' | 'dot' | 'softRed';
}

export const SnowEffect: React.FC = () => {
  const snowflakes = useMemo<SnowflakeItem[]>(() => {
    const items: SnowflakeItem[] = [];
    const total = 44;

    for (let i = 0; i < total; i++) {
      // Deterministic pseudo-random distribution for consistent smooth snowfall
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((seed * 7 + 131) % 233280) / 233280;
      const r3 = ((seed * 13 + 773) % 233280) / 233280;

      const variant: SnowflakeItem['variant'] =
        i % 3 === 0 ? 'glyph' : i % 5 === 0 ? 'softRed' : 'dot';

      items.push({
        id: i,
        left: `${(i * (100 / total) + r1 * 3.5) % 100}%`,
        size: variant === 'glyph' ? 10 + Math.round(r2 * 10) : 5 + Math.round(r2 * 6),
        duration: 8 + r3 * 10,
        delay: -r1 * 18,
        drift: Math.round((r2 - 0.5) * 70),
        opacity: variant === 'softRed' ? 0.35 + r3 * 0.25 : 0.65 + r3 * 0.3,
        variant,
      });
    }

    return items;
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-40"
    >
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={
            {
              left: flake.left,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              ['--snow-drift' as string]: `${flake.drift}px`,
              ['--snow-opacity' as string]: `${flake.opacity}`,
            } as React.CSSProperties
          }
        >
          {flake.variant === 'glyph' ? (
            <span
              className="block leading-none text-white"
              style={{
                fontSize: `${flake.size}px`,
                filter: 'drop-shadow(0 1px 2px rgba(2, 132, 199, 0.35))',
              }}
            >
              ❄
            </span>
          ) : (
            <span
              className={`block rounded-full ${
                flake.variant === 'softRed'
                  ? 'bg-sky-200/85 shadow-[0_0_6px_rgba(14,165,233,0.35)]'
                  : 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.95),0_1px_3px_rgba(2,132,199,0.28)]'
              }`}
              style={{
                width: `${flake.size}px`,
                height: `${flake.size}px`,
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
};
