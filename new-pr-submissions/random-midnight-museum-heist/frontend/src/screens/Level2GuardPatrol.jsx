import React, { useEffect, useState } from 'react';
import {
  Archive,
  ArrowRight,
  BookOpen,
  Camera,
  Compass,
  Frame,
  Landmark,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { api } from '../utils/api';
import { sound } from '../utils/sound';
import { NovaPanel } from '../components/Characters';
import { RoomPlaque } from '../components/MuseumVisuals';

const ROOM_META = {
  'Art Gallery': {
    icon: Frame,
    sector: 'North Wing • Gallery A-1',
    desc: 'Gilded Renaissance canvases & velvet-roped pedestals.',
  },
  Library: {
    icon: BookOpen,
    sector: 'East Wing • Archive L-2',
    desc: 'Floor-to-ceiling mahogany bookshelves & reading lamps.',
  },
  'Ancient History Hall': {
    icon: Landmark,
    sector: 'South Wing • Exhibition H-3',
    desc: 'Marble statues, ancient relics & shadowy stone alcoves.',
  },
  'Storage Room': {
    icon: Archive,
    sector: 'West Wing • Vault Annex S-4',
    desc: 'Wooden shipping crates, manifests & service corridors.',
  },
};

export function Level2GuardPatrol({ onLevelCleared }) {
  const [locations, setLocations] = useState(Object.keys(ROOM_META));
  const [outcome, setOutcome] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState('');
  const [checking, setChecking] = useState(false);

  const startPatrol = async () => {
    setLoading(true);
    setInitError('');
    setOutcome(null);
    try {
      const data = await api.level2Start();
      setLocations(data.locations || Object.keys(ROOM_META));
    } catch (err) {
      setInitError(err.message || 'Could not initialize guard patrol in Python runtime.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    startPatrol();
  }, []);

  const handleChooseRoom = async (room) => {
    if (loading || checking || outcome?.safe) return;
    if (outcome && !outcome.safe) return;

    setChecking(true);
    try {
      const res = await api.level2Choose(room);
      setOutcome(res);
      if (res.safe) {
        sound.playSuccess();
      } else {
        sound.playAlarm();
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 animate-fade-up relative z-10">
      <RoomPlaque
        wing="Wing II • Museum Corridor"
        title="Level 2: Guard Patrol Evasion"
        objective="4 Monitored Wings • 1 Night Guard"
      />

      <NovaPanel
        message={
          outcome?.safe
            ? outcome.message
            : outcome && !outcome.safe
            ? outcome.message
            : 'You’re inside the Midnight Museum! One security guard has been randomly assigned to patrol one of these four areas. Pick a safe hall to slip past undetected.'
        }
        hint="Python’s `random.choice()` picked one of the 4 rooms with equal 25% odds—meaning 3 out of 4 rooms are safe!"
        tone={outcome ? (outcome.safe ? 'success' : 'danger') : 'info'}
      />

      {/* Corridor Security Observation Overlay */}
      <div className="game-hud-panel rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2 text-xs font-museum uppercase tracking-[0.18em] text-[#e5b869]">
            <Compass className="w-4 h-4" />
            Corridor Wing Observation
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-300 font-mono-code">
            <Camera className="w-4 h-4 text-cyan-300" />
            <span>{outcome ? 'Patrol Signal Revealed' : 'Cameras Active • Guard Roaming'}</span>
          </div>
        </div>

        {initError ? (
          <div className="rounded-xl bg-red-950/60 border border-red-500/60 p-5 text-center space-y-3">
            <p className="text-sm text-red-100 m-0">{initError}</p>
            <button
              type="button"
              onClick={startPatrol}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white font-museum font-bold text-xs tracking-wider cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              RETRY PYTHON RUNTIME
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {locations.map((room) => {
            const meta = ROOM_META[room] || { icon: Compass, sector: 'Wing', desc: '' };
            const Icon = meta.icon;
            const isChosen = outcome?.chosenLocation === room;
            const isGuard = outcome?.guardLocation === room;

            let cardStyle =
              'bg-[#121214]/90 border-white/12 hover:border-[#c89d54]/75 hover:bg-[#191817] hover:-translate-y-0.5';
            if (outcome) {
              if (isGuard) {
                cardStyle = 'bg-red-950/65 border-red-500 shadow-[0_0_24px_rgba(239,68,68,0.28)]';
              } else if (isChosen && outcome.safe) {
                cardStyle = 'bg-emerald-950/60 border-emerald-400 shadow-[0_0_24px_rgba(34,197,94,0.28)]';
              } else {
                cardStyle = 'bg-[#0e0e10]/70 border-white/5 opacity-65';
              }
            }

            return (
              <button
                key={room}
                type="button"
                disabled={loading || checking || Boolean(outcome)}
                onClick={() => handleChooseRoom(room)}
                className={`text-left rounded-xl border p-5 transition-all relative overflow-hidden ${cardStyle} ${
                  outcome ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`p-3 rounded-lg border ${
                        isGuard
                          ? 'bg-red-950/80 border-red-500/60 text-red-300'
                          : isChosen && outcome?.safe
                          ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-300'
                          : 'bg-black/50 border-white/15 text-[#e5b869]'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono-code uppercase tracking-wider text-neutral-400">
                        {meta.sector}
                      </div>
                      <div className="text-lg font-museum font-bold text-white">{room}</div>
                    </div>
                  </div>

                  {outcome && isGuard && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-950/90 border border-red-500 text-red-200 text-xs font-bold animate-fade-up">
                      <ShieldAlert className="w-3.5 h-3.5" /> GUARD HERE
                    </span>
                  )}
                  {outcome && isChosen && outcome.safe && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-400 text-emerald-200 text-xs font-bold animate-fade-up">
                      <UserCheck className="w-3.5 h-3.5" /> SAFE ENTRY
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-neutral-300 mt-3 mb-0">{meta.desc}</p>
              </button>
            );
          })}
        </div>
        )}

        {outcome && (
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 animate-fade-up">
            <div className="text-sm font-medium text-neutral-200">
              {outcome.safe
                ? 'Stealth infiltration succeeded! Ready to inspect `random.choice()`?'
                : 'Guard spotted Agent Alex! Re-randomize the patrol and pick another wing.'}
            </div>
            {outcome.safe ? (
              <button
                type="button"
                onClick={() => {
                  sound.playUnlock();
                  onLevelCleared();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider transition cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>PROCEED TO PYTHON LESSON</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  startPatrol();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-700 hover:bg-red-600 text-white font-museum font-extrabold text-sm tracking-wider transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>RETRY PATROL</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
