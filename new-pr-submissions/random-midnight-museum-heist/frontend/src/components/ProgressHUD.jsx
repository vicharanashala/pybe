import React from 'react';
import { BookOpen, Check, Gem, Music, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { sound } from '../utils/sound';

const MUSEUM_WINGS = [
  { num: 1, label: 'Entrance', room: 'Main Security Entrance', fn: 'randint' },
  { num: 2, label: 'Corridor', room: 'Museum Corridor', fn: 'choice' },
  { num: 3, label: 'Gallery', room: 'Ancient Art Gallery', fn: 'shuffle' },
  { num: 4, label: 'Vault', room: 'Diamond Vault', fn: 'sample' },
  { num: 5, label: 'Exit', room: 'Secret Exit Chamber', fn: 'randrange' },
];

export function ProgressHUD({
  stageLabel,
  currentLevel,
  completedLevels,
  completedExercises,
  introQuizScore,
  introQuizTotal,
  muted,
  ambienceOn,
  onToggleMute,
  onToggleAmbience,
  onOpenReview,
  onJumpHome,
}) {
  const progressCount = completedLevels.length;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080809]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Museum Crest & Current Location */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onJumpHome();
          }}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#141314] border border-[#c89d54]/45 flex items-center justify-center group-hover:border-[#e5b869] transition">
            <Gem className="w-4 h-4 text-[#e5b869]" />
          </div>
          <div>
            <div className="font-museum text-xs font-bold tracking-[0.14em] text-[#f5f0e6]">
              MIDNIGHT MUSEUM
            </div>
            <div className="text-[11px] text-[#c89d54] font-medium">{stageLabel}</div>
          </div>
        </button>

        {/* Compact Museum Floor-Plan Progress Indicator */}
        <nav aria-label="Museum Wing Map" className="hidden lg:flex items-center gap-1">
          {MUSEUM_WINGS.map((wing, idx) => {
            const done = completedLevels.includes(wing.num);
            const active = currentLevel === wing.num;
            const exDone = completedExercises.includes(wing.num);
            return (
              <React.Fragment key={wing.num}>
                <div
                  title={`Level ${wing.num} • ${wing.room} (random.${wing.fn})`}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs transition ${
                    done
                      ? 'bg-emerald-950/55 border-emerald-500/45 text-emerald-200'
                      : active
                      ? 'bg-[#201910] border-[#e5b869]/75 text-[#fff7e6]'
                      : 'bg-[#111113]/80 border-white/10 text-neutral-400'
                  }`}
                >
                  {done ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <span className="font-mono-code font-bold text-[11px]">{wing.num}</span>
                  )}
                  <span className="font-medium">{wing.label}</span>
                  {exDone && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Coding exercise completed" />
                  )}
                </div>
                {idx < MUSEUM_WINGS.length - 1 && (
                  <span className={`w-2 h-px ${done ? 'bg-emerald-500/60' : 'bg-white/15'}`} />
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Restrained In-Game Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-300 bg-[#121214]/85 border border-white/10 px-2.5 py-1.5 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{progressCount}/5 Rooms</span>
            <span className="text-neutral-600">•</span>
            <span>{completedExercises.length}/5 Code</span>
            {introQuizScore !== null && (
              <>
                <span className="text-neutral-600">•</span>
                <span>Quiz {introQuizScore}/{introQuizTotal}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenReview();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-[#141618] hover:bg-[#1c2024] text-cyan-200 border border-cyan-400/30 transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">NOVA Notes</span>
            <span className="sm:hidden">Notes</span>
          </button>

          <button
            type="button"
            onClick={onToggleAmbience}
            title={ambienceOn ? 'Pause stealth ambience' : 'Play stealth ambience'}
            aria-label="Toggle background ambience"
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              ambienceOn && !muted
                ? 'bg-[#211a10] border-[#e5b869]/60 text-[#e5b869]'
                : 'bg-[#121214] border-white/10 text-neutral-400 hover:text-white'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              muted
                ? 'bg-red-950/60 border-red-500/45 text-red-300'
                : 'bg-[#121214] border-white/10 text-neutral-300 hover:text-white'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile Progress Bar */}
      <div className="lg:hidden px-4 pb-2 flex items-center gap-1.5">
        {MUSEUM_WINGS.map((wing) => {
          const done = completedLevels.includes(wing.num);
          const active = currentLevel === wing.num;
          return (
            <div
              key={wing.num}
              className={`h-1 flex-1 rounded-full transition-all ${
                done ? 'bg-emerald-400' : active ? 'bg-[#e5b869]' : 'bg-white/15'
              }`}
            />
          );
        })}
      </div>
    </header>
  );
}
