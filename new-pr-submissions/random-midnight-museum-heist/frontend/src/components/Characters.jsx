import React, { useEffect, useState } from 'react';
import { Lightbulb, Radio, Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';

export function CharacterAvatar({ character, size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-11 h-11',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };
  const dim = sizes[size] || sizes.md;

  if (character === 'alex') {
    return (
      <div className={`${dim} rounded-xl bg-[#111113]/90 border border-[#c89d54]/45 flex items-center justify-center shrink-0 shadow-lg ${className}`}>
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" aria-label="Agent Alex">
          <defs>
            <linearGradient id="alexOptic" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#e5b869" />
              <stop offset="100%" stopColor="#67e8f9" />
            </linearGradient>
          </defs>
          <path d="M11 56 C12 41 20 36 32 36 C44 36 52 41 53 56 Z" fill="#17171a" stroke="#c89d54" strokeWidth="1.5" />
          <path d="M25 38 L32 48 L39 38" fill="none" stroke="#c89d54" strokeWidth="1.1" opacity="0.75" />
          <circle cx="32" cy="24" r="11.5" fill="#232120" stroke="#c89d54" strokeWidth="1.4" />
          <path d="M20 22 C20 13 28 10 35 11 C41 12 44 17 44 22 C39 17 25 17 20 22 Z" fill="#322e2b" />
          <rect x="21" y="21" width="22" height="6" rx="3" fill="url(#alexOptic)" opacity="0.9" />
          <circle cx="44" cy="26" r="2" fill="#22d3ee" />
        </svg>
      </div>
    );
  }

  if (character === 'nova') {
    // Sophisticated cyan holographic AI interface avatar (no smiley emoji box)
    return (
      <div className={`${dim} rounded-xl bg-[#07161c]/90 border border-cyan-400/45 flex items-center justify-center shrink-0 animate-holo relative overflow-hidden ${className}`}>
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(103,232,249,0.08)_0px,rgba(103,232,249,0.08)_1px,transparent_1px,transparent_4px)]" />
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5 relative z-10" aria-label="NOVA AI Hologram">
          <defs>
            <radialGradient id="novaHoloCore" cx="50%" cy="45%" r="50%">
              <stop offset="0%" stopColor="#ecfeff" />
              <stop offset="60%" stopColor="#22d3ee" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0891b2" stopOpacity="0.25" />
            </radialGradient>
          </defs>
          {/* Outer telemetry reticle */}
          <circle cx="32" cy="32" r="24" fill="none" stroke="#22d3ee" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="6 4" />
          <circle cx="32" cy="32" r="18" fill="none" stroke="#67e8f9" strokeOpacity="0.65" strokeWidth="1" />
          {/* Holographic bust silhouette */}
          <path d="M18 51 C20 42 25 39 32 39 C39 39 44 42 46 51" fill="#0e7490" fillOpacity="0.45" stroke="#67e8f9" strokeWidth="1.3" />
          <polygon points="32,14 42,24 38,36 26,36 22,24" fill="url(#novaHoloCore)" stroke="#a5f3fc" strokeWidth="1.2" />
          {/* Minimal holographic visor eyes */}
          <line x1="27" y1="26" x2="30" y2="26" stroke="#083344" strokeWidth="2" strokeLinecap="round" />
          <line x1="34" y1="26" x2="37" y2="26" stroke="#083344" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // The Phantom — shadowy museum thief silhouette
  return (
    <div className={`${dim} rounded-xl bg-[#180a0c]/95 border border-red-800/70 flex items-center justify-center shrink-0 shadow-[0_8px_22px_rgba(0,0,0,0.75)] ${className}`}>
      <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" aria-label="The Phantom">
        <path d="M12 56 C14 40 22 36 32 36 C42 36 50 40 52 56 Z" fill="#090708" stroke="#991b1b" strokeWidth="1.5" />
        <path d="M16 22 L48 22 L43 12 L21 12 Z" fill="#120e10" stroke="#991b1b" strokeWidth="1.3" />
        <line x1="11" y1="22" x2="53" y2="22" stroke="#dc2626" strokeWidth="1.8" />
        <circle cx="32" cy="29" r="10" fill="#070607" stroke="#3f282b" strokeWidth="1.2" />
        <circle cx="36" cy="28" r="3.4" fill="none" stroke="#ef4444" strokeWidth="1.7" />
        <circle cx="36" cy="28" r="1.2" fill="#fecaca" />
        <path d="M26 28 L30 28" stroke="#715256" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function NovaPanel({
  message,
  title = 'NOVA // HOLOGRAPHIC AI',
  hint,
  tone = 'info',
  speaker = 'nova',
  className = '',
}) {
  const [showHint, setShowHint] = useState(false);
  const [displayed, setDisplayed] = useState(message);

  useEffect(() => {
    setShowHint(false);
    setDisplayed(message);
  }, [message]);

  const toneStyles = {
    info: 'nova-holo-panel',
    success: 'border-emerald-500/45 bg-gradient-to-r from-[#091f16]/90 to-[#0b100e]/92 backdrop-blur-md',
    warning: 'border-amber-500/40 bg-gradient-to-r from-[#1f1609]/90 to-[#0e0c0a]/92 backdrop-blur-md',
    danger: 'border-red-600/55 bg-gradient-to-r from-[#240a0d]/92 to-[#10090a]/92 backdrop-blur-md',
  };

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 transition-all shadow-xl ${toneStyles[tone] || toneStyles.info} ${className}`}>
      <div className="flex items-start gap-4">
        <CharacterAvatar character={speaker} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="text-[11px] font-mono-code tracking-widest uppercase text-cyan-300">
                {title}
              </span>
            </div>
            {hint && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowHint((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-lg bg-[#161a1d] hover:bg-[#1e262b] text-cyan-200 border border-cyan-400/35 transition cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5 text-[#e5b869]" />
                {showHint ? 'Hide NOVA Hint' : 'Ask NOVA for Hint'}
              </button>
            )}
          </div>
          <p className="text-sm sm:text-base text-[#f3efe8] leading-relaxed m-0">{displayed}</p>
          {hint && showHint && (
            <div className="mt-3 p-3 rounded-xl bg-[#0d191e]/90 border border-cyan-400/35 text-cyan-100 text-xs sm:text-sm flex items-start gap-2 animate-fade-up">
              <Sparkles className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
              <span>{hint}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
