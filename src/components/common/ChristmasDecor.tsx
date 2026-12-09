import React from 'react';

export const ChristmasTreeIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block flex-shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Star topper */}
    <path
      d="M32 3L34.3 8.2L40 8.8L35.7 12.6L37 18.2L32 15.2L27 18.2L28.3 12.6L24 8.8L29.7 8.2L32 3Z"
      fill="#FDE047"
      className="animate-pulse"
    />
    {/* Top tier */}
    <path d="M32 13L44 28H20L32 13Z" fill="#10B981" stroke="#34D399" strokeWidth="1.2" strokeLinejoin="round" />
    {/* Middle tier */}
    <path d="M32 22L48 40H16L32 22Z" fill="#059669" stroke="#34D399" strokeWidth="1.2" strokeLinejoin="round" />
    {/* Bottom tier */}
    <path d="M32 33L52 52H12L32 33Z" fill="#047857" stroke="#10B981" strokeWidth="1.2" strokeLinejoin="round" />
    {/* Trunk */}
    <rect x="28" y="52" width="8" height="8" rx="1.5" fill="#92400E" />
    {/* Festive ornaments */}
    <circle cx="29" cy="24" r="2" fill="#EF4444" />
    <circle cx="36" cy="26" r="1.8" fill="#FBBF24" />
    <circle cx="25" cy="36" r="2.2" fill="#FBBF24" />
    <circle cx="38" cy="35" r="2.2" fill="#EF4444" />
    <circle cx="32" cy="44" r="2.2" fill="#38BDF8" />
    <circle cx="22" cy="47" r="2" fill="#EF4444" />
    <circle cx="42" cy="47" r="2" fill="#FDE047" />
  </svg>
);

export const HollyIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`inline-block flex-shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Left holly leaf */}
    <path
      d="M30 34C22 24 10 22 6 28C11 32 10 38 7 42C14 42 22 44 30 34Z"
      fill="#059669"
      stroke="#34D399"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Right holly leaf */}
    <path
      d="M34 34C42 24 54 22 58 28C53 32 54 38 57 42C50 42 42 44 34 34Z"
      fill="#10B981"
      stroke="#6EE7B7"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* Center red berries */}
    <circle cx="32" cy="29" r="5" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1" />
    <circle cx="27" cy="36" r="4.8" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1" />
    <circle cx="37" cy="36" r="4.8" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1" />
    {/* Berry highlights */}
    <circle cx="30.5" cy="27.5" r="1.2" fill="#FEE2E2" />
    <circle cx="25.5" cy="34.5" r="1.1" fill="#FEE2E2" />
    <circle cx="35.5" cy="34.5" r="1.1" fill="#FEE2E2" />
  </svg>
);

export const SnowflakeMotif: React.FC<{ className?: string }> = ({ className = 'w-64 h-64' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <g stroke="currentColor" strokeOpacity="0.26" strokeWidth="1.4" strokeLinecap="round">
      <circle cx="100" cy="100" r="18" />
      <circle cx="100" cy="100" r="54" strokeDasharray="3 5" />
      <circle cx="100" cy="100" r="84" strokeDasharray="2 6" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 100 100)`}>
          <line x1="100" y1="100" x2="100" y2="14" />
          <path d="M100 32 L89 22 M100 32 L111 22" />
          <path d="M100 54 L85 41 M100 54 L115 41" />
          <path d="M100 74 L90 65 M100 74 L110 65" />
          <circle cx="100" cy="14" r="2.5" fill="currentColor" fillOpacity="0.35" />
        </g>
      ))}
    </g>
  </svg>
);

export const ChristmasFairyLights: React.FC = () => {
  const bulbs = Array.from({ length: 24 });
  const colors = [
    'bg-red-500 shadow-[0_0_12px_3px_rgba(239,68,68,0.9)]',
    'bg-emerald-400 shadow-[0_0_12px_3px_rgba(52,211,153,0.9)]',
    'bg-amber-300 shadow-[0_0_12px_3px_rgba(252,211,77,0.9)]',
    'bg-sky-300 shadow-[0_0_12px_3px_rgba(125,211,252,0.9)]',
  ];

  return (
    <div
      className="relative w-full overflow-hidden pointer-events-none select-none h-4 flex items-start justify-between px-2 opacity-95"
      aria-hidden="true"
    >
      {/* Subtle dark green wire */}
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-emerald-800/40 via-emerald-500/40 to-emerald-800/40" />
      {bulbs.map((_, i) => {
        const colorClass = colors[i % colors.length];
        const delay = `${(i % 4) * 0.45}s`;
        const dropHeight = i % 2 === 0 ? 'h-1.5' : 'h-2';
        return (
          <div key={i} className="flex flex-col items-center">
            <div className={`w-[1px] ${dropHeight} bg-slate-500/60`} />
            <div className="w-1.5 h-1 bg-slate-600 rounded-t-sm" />
            <div
              style={{ animationDelay: delay }}
              className={`w-2 h-2.5 rounded-full animate-twinkle ${colorClass}`}
            />
          </div>
        );
      })}
    </div>
  );
};

export const ChristmasSnowfall: React.FC = () => {
  const flakes = [
    { left: '4%', size: 'w-1.5 h-1.5', duration: '11s', delay: '0s', opacity: 'opacity-60' },
    { left: '10%', size: 'w-2 h-2', duration: '15s', delay: '-4s', opacity: 'opacity-45' },
    { left: '17%', size: 'w-1 h-1', duration: '9.5s', delay: '-2s', opacity: 'opacity-70' },
    { left: '24%', size: 'w-2 h-2', duration: '14s', delay: '-7s', opacity: 'opacity-40' },
    { left: '31%', size: 'w-1.5 h-1.5', duration: '12s', delay: '-1s', opacity: 'opacity-55' },
    { left: '38%', size: 'w-1 h-1', duration: '10.5s', delay: '-6s', opacity: 'opacity-65' },
    { left: '46%', size: 'w-2.5 h-2.5', duration: '17s', delay: '-9s', opacity: 'opacity-30' },
    { left: '53%', size: 'w-1.5 h-1.5', duration: '13s', delay: '-3s', opacity: 'opacity-55' },
    { left: '61%', size: 'w-1 h-1', duration: '9s', delay: '-5s', opacity: 'opacity-70' },
    { left: '68%', size: 'w-2 h-2', duration: '15.5s', delay: '-8s', opacity: 'opacity-40' },
    { left: '75%', size: 'w-1.5 h-1.5', duration: '11.5s', delay: '-2.5s', opacity: 'opacity-60' },
    { left: '82%', size: 'w-2 h-2', duration: '16s', delay: '-10s', opacity: 'opacity-35' },
    { left: '89%', size: 'w-1 h-1', duration: '10s', delay: '-4.5s', opacity: 'opacity-70' },
    { left: '95%', size: 'w-1.5 h-1.5', duration: '13.5s', delay: '-1.5s', opacity: 'opacity-50' },
  ];

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none select-none z-30"
      aria-hidden="true"
    >
      {flakes.map((flake, idx) => (
        <span
          key={idx}
          style={{
            left: flake.left,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
          className={`absolute -top-4 rounded-full bg-white shadow-[0_0_8px_1px_rgba(224,242,254,0.8)] animate-snowfall ${flake.size} ${flake.opacity}`}
        />
      ))}
    </div>
  );
};

export const ChristmasPageBackdrop: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0" aria-hidden="true">
    {/* Festive Winter Northern-Lights Glow */}
    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-gradient-to-b from-red-600/15 via-emerald-600/10 to-transparent blur-[130px] rounded-full" />
    <div className="absolute top-28 right-[5%] w-72 h-72 bg-emerald-500/12 blur-[110px] rounded-full" />
    <div className="absolute top-64 left-[5%] w-72 h-72 bg-sky-400/10 blur-[110px] rounded-full" />

    {/* Rotating Crystal Snowflake Ornaments */}
    <div className="absolute top-12 -left-32 w-[380px] h-[380px] text-sky-200/15">
      <SnowflakeMotif className="w-full h-full animate-spin-slow" />
    </div>
    <div className="absolute top-20 -right-32 w-[380px] h-[380px] text-emerald-300/15">
      <SnowflakeMotif className="w-full h-full animate-spin-slow" />
    </div>
  </div>
);
