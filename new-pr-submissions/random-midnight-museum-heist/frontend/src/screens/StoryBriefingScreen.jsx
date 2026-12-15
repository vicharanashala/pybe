import React, { useEffect, useState } from 'react';
import { ArrowRight, Radio, ShieldAlert } from 'lucide-react';
import { CHARACTERS, MISSION_BRIEFING_TEXT } from '../data/lessons';
import { CharacterAvatar } from '../components/Characters';
import { HeartOfTimeDiamond, RoomPlaque } from '../components/MuseumVisuals';
import { sound } from '../utils/sound';

export function StoryBriefingScreen({ onBeginMission }) {
  const [visibleLines, setVisibleLines] = useState(1);

  useEffect(() => {
    if (visibleLines < MISSION_BRIEFING_TEXT.length) {
      const timer = setTimeout(() => {
        setVisibleLines((n) => n + 1);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [visibleLines]);

  const accentClasses = {
    cyan: 'border-white/15 bg-[#111113]/88 text-[#e5b869]',
    purple: 'border-cyan-400/30 bg-[#0b151a]/88 text-cyan-300',
    red: 'border-red-800/55 bg-[#1a0b0d]/88 text-red-300',
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-7 animate-fade-up relative z-10">
      <RoomPlaque
        wing="Curator’s Chamber • Midnight Dispatch"
        title="Midnight at the Museum"
        objective="Operation: Heart of Time"
        badgeTone="crimson"
      />

      {/* Cinematic Story Header */}
      <div className="game-hud-panel rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-museum uppercase tracking-[0.2em] text-red-400">
              <ShieldAlert className="w-4 h-4 animate-pulse" />
              Case File #00:00 // Museum Closed to Public
            </div>
            <p className="text-sm sm:text-base text-neutral-200 leading-relaxed m-0">
              It is midnight. A priceless diamond known as{' '}
              <strong className="text-[#e5b869]">The Heart of Time</strong> has been stolen by the mysterious villain{' '}
              <strong className="text-red-300">The Phantom</strong> and hidden deep inside a grand historical museum.
              Protected by automated security gates, roaming guards, encrypted gallery clues, laser vaults, and a secret exit chamber, only{' '}
              <strong className="text-white">Agent Alex</strong> and holographic guide{' '}
              <strong className="text-cyan-300">NOVA</strong> can recover it before dawn.
            </p>
          </div>
          <div className="md:col-span-4 flex justify-center">
            <HeartOfTimeDiamond size="sm" inCase label="Missing Exhibit" />
          </div>
        </div>
      </div>

      {/* Character Roster */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CHARACTERS.map((char) => (
          <div
            key={char.id}
            className={`rounded-2xl border p-5 space-y-3 backdrop-blur-md ${accentClasses[char.accent]}`}
          >
            <div className="flex items-center gap-3.5">
              <CharacterAvatar character={char.id} size="md" />
              <div>
                <div className="font-museum font-bold text-white text-base">{char.name}</div>
                <div className="text-xs font-medium opacity-90">{char.role}</div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed m-0">
              {char.bio}
            </p>
          </div>
        ))}
      </div>

      {/* NOVA Holographic Mission Briefing */}
      <div className="nova-holo-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CharacterAvatar character="nova" size="md" />
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-code uppercase tracking-widest text-cyan-300">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                Holographic Channel // NOVA
              </div>
              <div className="text-lg font-museum font-bold text-white">Mission Briefing</div>
            </div>
          </div>
          {visibleLines < MISSION_BRIEFING_TEXT.length && (
            <button
              type="button"
              onClick={() => setVisibleLines(MISSION_BRIEFING_TEXT.length)}
              className="text-xs text-neutral-400 hover:text-cyan-300 cursor-pointer"
            >
              Skip animation
            </button>
          )}
        </div>

        <div className="space-y-3 bg-black/55 border border-white/10 rounded-2xl p-5 min-h-[185px]">
          {MISSION_BRIEFING_TEXT.slice(0, visibleLines).map((line, i) => (
            <p
              key={i}
              className={`m-0 leading-relaxed animate-fade-up ${
                i === 0
                  ? 'text-lg sm:text-xl font-museum font-bold text-[#e5b869]'
                  : i === MISSION_BRIEFING_TEXT.length - 1
                  ? 'text-base sm:text-lg font-semibold text-cyan-300 pt-1'
                  : 'text-sm sm:text-base text-neutral-200'
              }`}
            >
              {line}
            </p>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              sound.playUnlock();
              onBeginMission();
            }}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-base tracking-[0.12em] shadow-xl transition transform hover:scale-[1.02] cursor-pointer"
          >
            <span>BEGIN MISSION</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
