import React from 'react';

const DUST_PARTICLES = [
  { left: '10%', top: '76%', delay: '0s', size: 2.5 },
  { left: '22%', top: '44%', delay: '1.6s', size: 2 },
  { left: '36%', top: '82%', delay: '2.9s', size: 3 },
  { left: '52%', top: '58%', delay: '0.9s', size: 2 },
  { left: '67%', top: '74%', delay: '3.4s', size: 2.5 },
  { left: '81%', top: '48%', delay: '2.1s', size: 2 },
  { left: '92%', top: '70%', delay: '4.3s', size: 3 },
];

export function MuseumDustMotes() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {DUST_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="absolute rounded-full bg-[#e5b869]/35 animate-dust"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}

export function HeartOfTimeDiamond({ size = 'md', inCase = false, label = 'The Heart of Time', className = '' }) {
  const sizes = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-28 h-28',
  };
  const dim = sizes[size] || sizes.md;

  const diamondSvg = (
    <svg viewBox="0 0 100 100" className={`${dim} animate-pulse-glow`} aria-label="The Heart of Time Diamond">
      <defs>
        <linearGradient id="hotCrown" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#e5b869" />
        </linearGradient>
        <linearGradient id="hotPavilion" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="43" fill="none" stroke="#c89d54" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 4" />
      <polygon points="26,25 74,25 89,44 11,44" fill="url(#hotCrown)" stroke="#f8fafc" strokeWidth="1.3" />
      <polygon points="26,25 50,44 74,25" fill="#ffffff" fillOpacity="0.5" />
      <polygon points="11,44 50,87 89,44" fill="url(#hotPavilion)" stroke="#bae6fd" strokeWidth="1.4" />
      <polygon points="32,44 50,87 68,44" fill="#ffffff" fillOpacity="0.25" />
      <line x1="11" y1="44" x2="89" y2="44" stroke="#ffffff" strokeWidth="1.2" />
      <line x1="32" y1="44" x2="26" y2="25" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1" />
      <line x1="68" y1="44" x2="74" y2="25" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1" />
    </svg>
  );

  if (!inCase) {
    return <div className={`inline-flex items-center justify-center ${className}`}>{diamondSvg}</div>;
  }

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <div className="relative px-8 pt-5 pb-4 rounded-t-2xl border border-white/20 bg-gradient-to-b from-white/[0.08] via-[#121214]/65 to-[#09090a]/90 backdrop-blur-sm shadow-[0_0_45px_rgba(0,0,0,0.75)]">
        <div className="pointer-events-none absolute inset-x-3 top-2 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        <div className="animate-float flex justify-center">{diamondSvg}</div>
        <div className="mt-2 mx-auto w-24 h-2.5 rounded-t-md bg-gradient-to-r from-[#3f0d12] via-[#6b141c] to-[#3f0d12] border-t border-[#c89d54]/50" />
      </div>
      <div className="w-44 py-1.5 px-3 rounded-b-lg bg-[#111011] border border-t-0 border-[#c89d54]/40 text-center shadow-xl">
        <span className="font-museum text-[10px] tracking-[0.22em] uppercase text-[#e5b869] font-bold">
          {label}
        </span>
      </div>
    </div>
  );
}

export function RoomPlaque({ wing, title, objective, badgeTone = 'gold' }) {
  const tones = {
    gold: 'border-[#c89d54]/40 bg-[#111011]/85 text-[#e5b869]',
    crimson: 'border-red-500/45 bg-[#200c0e]/85 text-red-200',
    green: 'border-emerald-500/45 bg-[#0c1f16]/85 text-emerald-200',
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
      <div>
        <div className="flex items-center gap-2 text-[11px] font-museum uppercase tracking-[0.22em] text-[#c89d54]">
          <span className="w-4 h-px bg-[#c89d54]/60" />
          <span>{wing}</span>
        </div>
        <h2 className="font-museum text-2xl sm:text-3xl font-bold text-[#f5f0e6] m-0 mt-0.5 tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          {title}
        </h2>
      </div>
      {objective && (
        <div className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium tracking-wide backdrop-blur-sm ${tones[badgeTone] || tones.gold}`}>
          {objective}
        </div>
      )}
    </div>
  );
}
