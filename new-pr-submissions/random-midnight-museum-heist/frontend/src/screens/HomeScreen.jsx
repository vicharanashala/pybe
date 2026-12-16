import React from 'react';
import { ArrowRight } from 'lucide-react';
import { HeartOfTimeDiamond } from '../components/MuseumVisuals';
import { sound } from '../utils/sound';

export function HomeScreen({ onStart, hasSavedProgress, onResume }) {
  return (
    <div className="min-h-[calc(100vh-56px)] flex flex-col items-center justify-center px-4 py-10 relative">
      <div className="relative z-10 max-w-3xl w-full text-center space-y-6 animate-fade-up">
        <div className="inline-flex items-center gap-2.5 text-[11px] font-museum tracking-[0.28em] uppercase text-[#e5b869]">
          <span className="w-6 h-px bg-[#e5b869]/60" />
          <span>Midnight Mystery Adventure</span>
          <span className="w-6 h-px bg-[#e5b869]/60" />
        </div>

        {/* Prominent Heart of Time inside Glass Display Case */}
        <div className="flex justify-center">
          <HeartOfTimeDiamond size="md" inCase label="The Heart of Time" />
        </div>

        {/* Game Title */}
        <div className="space-y-3">
          <h1 className="font-museum text-4xl sm:text-5xl md:text-6xl font-black tracking-wide text-[#f8f4ec] leading-tight drop-shadow-[0_8px_28px_rgba(0,0,0,0.95)] m-0">
            THE MIDNIGHT{' '}
            <span className="text-[#e5b869]">MUSEUM HEIST</span>
          </h1>
          <p className="text-sm sm:text-base text-neutral-200 max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] m-0">
            The priceless diamond <strong className="text-[#e5b869]">The Heart of Time</strong> has been stolen by{' '}
            <strong className="text-red-300">The Phantom</strong>. Enter the museum at midnight as{' '}
            <strong className="text-white">Agent Alex</strong> with <strong className="text-cyan-300">NOVA</strong>, bypass five security systems powered by Python’s{' '}
            <code className="font-mono-code text-cyan-200 bg-black/55 px-1.5 py-0.5 rounded border border-white/10">
              random
            </code>{' '}
            module, and reclaim the diamond before dawn.
          </p>
        </div>

        {/* Primary Game Actions */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
          <button
            type="button"
            onClick={() => {
              sound.playUnlock();
              onStart();
            }}
            className="group inline-flex items-center gap-3 px-9 py-4 rounded-xl bg-gradient-to-r from-[#c89d54] via-[#e5b869] to-[#b5873d] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-base sm:text-lg tracking-[0.14em] shadow-[0_12px_36px_rgba(0,0,0,0.75)] transition transform hover:scale-[1.03] cursor-pointer"
          >
            <span>START MISSION</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          {hasSavedProgress && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onResume();
              }}
              className="inline-flex items-center gap-2 px-6 py-4 rounded-xl bg-[#111113]/85 hover:bg-[#1a1a1d] text-[#f5f0e6] border border-white/20 font-medium text-sm sm:text-base backdrop-blur-md transition cursor-pointer"
            >
              Resume Mission
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
