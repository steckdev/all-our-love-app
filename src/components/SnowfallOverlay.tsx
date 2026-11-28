import React from 'react';

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftX: string;
  opacity: number;
  crystal: boolean;
}

// Negative animation delays ensure snowflakes are already distributed from top to bottom on initial render!
const FOREGROUND_FLAKES: SnowflakeSpec[] = [
  { id: 1, left: '3%', size: 15, duration: '15s', delay: '-2.1s', driftX: '28px', opacity: 0.9, crystal: true },
  { id: 2, left: '7%', size: 7, duration: '12s', delay: '-8.4s', driftX: '-18px', opacity: 0.78, crystal: false },
  { id: 3, left: '11%', size: 12, duration: '17s', delay: '-5.2s', driftX: '22px', opacity: 0.85, crystal: true },
  { id: 4, left: '15%', size: 6, duration: '13s', delay: '-11.0s', driftX: '-14px', opacity: 0.72, crystal: false },
  { id: 5, left: '19%', size: 17, duration: '19s', delay: '-3.7s', driftX: '34px', opacity: 0.92, crystal: true },
  { id: 6, left: '23%', size: 8, duration: '14s', delay: '-9.6s', driftX: '-24px', opacity: 0.8, crystal: false },
  { id: 7, left: '28%', size: 13, duration: '16s', delay: '-1.3s', driftX: '20px', opacity: 0.86, crystal: true },
  { id: 8, left: '32%', size: 6, duration: '11.5s', delay: '-6.8s', driftX: '-16px', opacity: 0.74, crystal: false },
  { id: 9, left: '36%', size: 15, duration: '18s', delay: '-14.2s', driftX: '30px', opacity: 0.88, crystal: true },
  { id: 10, left: '41%', size: 9, duration: '13.5s', delay: '-4.5s', driftX: '-22px', opacity: 0.82, crystal: false },
  { id: 11, left: '45%', size: 14, duration: '16.5s', delay: '-10.3s', driftX: '26px', opacity: 0.88, crystal: true },
  { id: 12, left: '49%', size: 7, duration: '12.5s', delay: '-2.9s', driftX: '-18px', opacity: 0.75, crystal: false },
  { id: 13, left: '54%', size: 18, duration: '20s', delay: '-7.7s', driftX: '32px', opacity: 0.92, crystal: true },
  { id: 14, left: '58%', size: 8, duration: '14.5s', delay: '-12.6s', driftX: '-20px', opacity: 0.78, crystal: false },
  { id: 15, left: '63%', size: 13, duration: '15.5s', delay: '-0.8s', driftX: '24px', opacity: 0.86, crystal: true },
  { id: 16, left: '67%', size: 6, duration: '11.8s', delay: '-5.9s', driftX: '-15px', opacity: 0.72, crystal: false },
  { id: 17, left: '72%', size: 16, duration: '18.5s', delay: '-13.4s', driftX: '28px', opacity: 0.9, crystal: true },
  { id: 18, left: '76%', size: 9, duration: '13.2s', delay: '-3.2s', driftX: '-25px', opacity: 0.8, crystal: false },
  { id: 19, left: '81%', size: 14, duration: '16.8s', delay: '-9.1s', driftX: '22px', opacity: 0.87, crystal: true },
  { id: 20, left: '85%', size: 7, duration: '12.2s', delay: '-6.4s', driftX: '-18px', opacity: 0.76, crystal: false },
  { id: 21, left: '90%', size: 15, duration: '17.4s', delay: '-15.0s', driftX: '26px', opacity: 0.89, crystal: true },
  { id: 22, left: '94%', size: 8, duration: '13.8s', delay: '-4.0s', driftX: '-20px', opacity: 0.78, crystal: false },
  { id: 23, left: '97%', size: 12, duration: '16.2s', delay: '-11.5s', driftX: '-24px', opacity: 0.84, crystal: true },
];

const MIDGROUND_FLAKES = [
  { id: 101, left: '5%', size: 8, duration: '21s', delay: '-4s', driftX: '18px' },
  { id: 102, left: '14%', size: 10, duration: '24s', delay: '-13s', driftX: '-20px' },
  { id: 103, left: '25%', size: 7, duration: '19s', delay: '-7s', driftX: '16px' },
  { id: 104, left: '35%', size: 11, duration: '26s', delay: '-18s', driftX: '-22px' },
  { id: 105, left: '47%', size: 8, duration: '22s', delay: '-2s', driftX: '20px' },
  { id: 106, left: '59%', size: 10, duration: '25s', delay: '-15s', driftX: '-18px' },
  { id: 107, left: '70%', size: 7, duration: '20s', delay: '-9s', driftX: '15px' },
  { id: 108, left: '82%', size: 11, duration: '23s', delay: '-11s', driftX: '-24px' },
  { id: 109, left: '93%', size: 8, duration: '21s', delay: '-6s', driftX: '16px' },
];

const CrystalFlakeSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="12" y1="2" x2="12" y2="22" />
    <line x1="3.34" y1="7" x2="20.66" y2="17" />
    <line x1="3.34" y1="17" x2="20.66" y2="7" />
    <path d="M9.5 4.5 12 7l2.5-2.5" />
    <path d="M9.5 19.5 12 17l2.5 2.5" />
    <path d="M4.5 10.2 7.5 9.5 6.8 6.5" />
    <path d="M17.2 17.5 16.5 14.5 19.5 13.8" />
    <path d="M6.8 17.5 7.5 14.5 4.5 13.8" />
    <path d="M19.5 10.2 16.5 9.5 17.2 6.5" />
  </svg>
);

interface SnowfallOverlayProps {
  paused: boolean;
}

export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({ paused }) => {
  return (
    <>
      {/* Ambient Liquid-Glass Aurora & Midground Snow (Refracts behind Apple frosted glass cards) */}
      <div
        className={`liquid-aurora-backdrop no-print ${paused ? 'snow-paused' : ''}`}
        aria-hidden="true"
      >
        <div className="aurora-orb orb-crimson" />
        <div className="aurora-orb orb-amber" />
        <div className="aurora-orb orb-pine" />

        {MIDGROUND_FLAKES.map((f) => (
          <span
            key={f.id}
            className="snow-particle midground-flake"
            style={
              {
                left: f.left,
                width: `${f.size}px`,
                height: `${f.size}px`,
                animationDuration: f.duration,
                animationDelay: f.delay,
                '--snow-drift': f.driftX,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Crisp Foreground Winter Snowfall Drifting Gently Across the Entire Viewport */}
      <div
        className={`foreground-snow-canopy no-print ${paused ? 'snow-paused' : ''}`}
        aria-hidden="true"
      >
        {FOREGROUND_FLAKES.map((flake) => (
          <span
            key={flake.id}
            className={`snow-particle ${
              flake.crystal ? 'foreground-crystal' : 'foreground-puff'
            }`}
            style={
              {
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                '--snow-opacity': flake.opacity,
                '--snow-drift': flake.driftX,
              } as React.CSSProperties
            }
          >
            {flake.crystal ? <CrystalFlakeSvg size={flake.size} /> : null}
          </span>
        ))}
      </div>
    </>
  );
};
