import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Camera,
  CheckCircle2,
  Footprints,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { api } from '../utils/api';
import { sound } from '../utils/sound';
import { NovaPanel } from '../components/Characters';
import { HeartOfTimeDiamond, RoomPlaque } from '../components/MuseumVisuals';

const OBSTACLE_META = {
  'Laser Beam': {
    icon: Zap,
    color: 'text-red-400',
    brief: 'Sweeping crimson laser grid protecting the vault. Time your dash during the brief power-cycle gap!',
  },
  'Security Camera': {
    icon: Camera,
    color: 'text-cyan-300',
    brief: 'Motorized vault dome lens. Wait until the camera sweeps into its blind spot!',
  },
  'Motion Sensor': {
    icon: Radio,
    color: 'text-amber-300',
    brief: 'Ultrasonic gallery sensor. Glide forward when the wave drops into Quiet Mode!',
  },
  'Pressure Plate': {
    icon: Footprints,
    color: 'text-[#e5b869]',
    brief: 'Weight-triggered marble floor tiles. Step ONLY on the calibrated safe tile!',
  },
  'Alarm System': {
    icon: BellRing,
    color: 'text-rose-400',
    brief: 'Encrypted vault tripwire box. Cut the exact bypass wire indicated by NOVA’s scanner!',
  },
};

export function Level4LaserMaze({ onLevelCleared }) {
  const [selectedObstacles, setSelectedObstacles] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [clearedNodes, setClearedNodes] = useState([]);
  const [phaseTick, setPhaseTick] = useState(0);
  const [safeTile, setSafeTile] = useState(2);
  const [targetWire, setTargetWire] = useState('Cyan');
  const [statusMsg, setStatusMsg] = useState('');
  const [failed, setFailed] = useState(false);
  const [diamondClaimed, setDiamondClaimed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState('');

  const initMaze = async () => {
    setLoading(true);
    setInitError('');
    setStepIdx(0);
    setClearedNodes([]);
    setFailed(false);
    setDiamondClaimed(false);
    setStatusMsg('');
    try {
      const data = await api.level4Start();
      setSelectedObstacles(data.selectedObstacles || []);
      setSafeTile(data.safeTile ?? 2);
      setTargetWire(data.targetWire || 'Cyan');
    } catch (err) {
      setInitError(err.message || 'Could not initialize Python security vault.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initMaze();
  }, []);

  useEffect(() => {
    if (diamondClaimed || failed) return;
    const id = setInterval(() => {
      setPhaseTick((t) => (t + 1) % 100);
    }, 320);
    return () => clearInterval(id);
  }, [diamondClaimed, failed]);

  const currentObstacle = selectedObstacles[stepIdx];

  const laserSafe = phaseTick % 6 >= 4;
  const cameraBlindspot = phaseTick % 8 >= 5;
  const motionQuiet = phaseTick % 6 >= 3;

  const advanceObstacle = async (success, failReason) => {
    if (!success) {
      sound.playAlarm();
      setFailed(true);
      setStatusMsg(failReason);
      await api.level4Complete(false).catch(() => {});
      return;
    }

    sound.playSuccess();
    const updated = [...clearedNodes, currentObstacle];
    setClearedNodes(updated);
    setStatusMsg(`Bypassed ${currentObstacle}!`);

    if (stepIdx + 1 >= selectedObstacles.length) {
      sound.playDiamond();
      setDiamondClaimed(true);
      await api.level4Complete(true).catch(() => {});
    } else {
      setStepIdx((i) => i + 1);
    }
  };

  const renderObstacleChallenge = () => {
    if (!currentObstacle) return null;

    if (currentObstacle === 'Laser Beam') {
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400 uppercase tracking-wider font-mono-code">
                Vault Laser Emitter Status
              </span>
              <span className={laserSafe ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                {laserSafe ? 'POWER CYCLE GAP — SAFE TO DASH!' : 'BEAMS ACTIVE — HOLD!'}
              </span>
            </div>
            <div className="h-14 rounded-lg bg-[#050506] border border-white/10 flex flex-col justify-center gap-2 px-4 overflow-hidden">
              {[0, 1, 2].map((beam) => (
                <div
                  key={beam}
                  className={`h-1 rounded-full transition-all duration-150 ${
                    laserSafe
                      ? 'bg-emerald-400/20 w-full'
                      : 'bg-red-500 animate-laser w-full'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              advanceObstacle(
                laserSafe,
                'Laser beam tripped! Wait until the indicator turns green ("SAFE TO DASH!") before dashing.'
              )
            }
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] to-[#e5b869] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-wider cursor-pointer"
          >
            DASH THROUGH LASER GRID
          </button>
        </div>
      );
    }

    if (currentObstacle === 'Security Camera') {
      const angle = (phaseTick % 8) * 22;
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400 uppercase tracking-wider font-mono-code">
                Vault Camera Sweep Angle
              </span>
              <span className={cameraBlindspot ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                {cameraBlindspot ? `BLIND SPOT (${angle}°) — MOVE NOW!` : `SCANNING CORRIDOR (${angle}°)`}
              </span>
            </div>
            <div className="h-3 rounded-full bg-neutral-900 overflow-hidden border border-white/10">
              <div
                className={`h-full transition-all duration-200 ${
                  cameraBlindspot ? 'bg-emerald-400' : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(100, (angle / 160) * 100)}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              advanceObstacle(
                cameraBlindspot,
                'Caught on camera! Wait until the sweep enters the green BLIND SPOT window.'
              )
            }
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] to-[#e5b869] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-wider cursor-pointer"
          >
            SLIP PAST CAMERA
          </button>
        </div>
      );
    }

    if (currentObstacle === 'Motion Sensor') {
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400 uppercase tracking-wider font-mono-code">
                Ultrasonic Vault Pulse
              </span>
              <span className={motionQuiet ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                {motionQuiet ? 'QUIET PHASE — GLIDE NOW!' : 'HIGH SENSITIVITY PULSE'}
              </span>
            </div>
            <div className="flex items-center gap-2 justify-center py-2">
              {[1, 2, 3, 4, 5].map((bar) => (
                <div
                  key={bar}
                  className={`w-4 rounded-full transition-all duration-200 ${
                    motionQuiet ? 'h-3 bg-emerald-400/80' : 'h-10 bg-red-500/85'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              advanceObstacle(
                motionQuiet,
                'Motion sensor pinged Alex! Wait for the green QUIET PHASE before gliding.'
              )
            }
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#c89d54] to-[#e5b869] hover:brightness-110 text-[#0b0a09] font-museum font-extrabold text-sm tracking-wider cursor-pointer"
          >
            GLIDE IN STEALTH
          </button>
        </div>
      );
    }

    if (currentObstacle === 'Pressure Plate') {
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3">
            <div className="text-xs text-neutral-200">
              NOVA Calibration Scan: Marble Tile <strong className="text-emerald-400">#{safeTile}</strong> is reinforced and safe to step on!
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3].map((tile) => (
                <button
                  key={tile}
                  type="button"
                  onClick={() =>
                    advanceObstacle(
                      tile === safeTile,
                      `Tile #${tile} sank under pressure! NOVA indicated Tile #${safeTile} was safe.`
                    )
                  }
                  className={`py-5 rounded-xl border font-museum font-bold text-base transition cursor-pointer ${
                    tile === safeTile
                      ? 'bg-emerald-950/55 border-emerald-400/70 text-emerald-200 hover:bg-emerald-900/60'
                      : 'bg-[#151517] border-white/15 text-neutral-300 hover:border-red-500/55'
                  }`}
                >
                  Tile #{tile}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    const wireColors = [
      { name: 'Cyan', cls: 'border-cyan-400/70 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-900/50' },
      { name: 'Purple', cls: 'border-purple-400/70 bg-purple-950/40 text-purple-200 hover:bg-purple-900/50' },
      { name: 'Amber', cls: 'border-amber-400/70 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50' },
    ];
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-white/10 bg-black/60 p-5 space-y-3">
          <div className="text-xs text-neutral-200">
            NOVA Diagnostic: Cut the <strong className="text-white">{targetWire}</strong> bypass wire to disarm the vault alarm!
          </div>
          <div className="grid grid-cols-3 gap-3">
            {wireColors.map((w) => (
              <button
                key={w.name}
                type="button"
                onClick={() =>
                  advanceObstacle(
                    w.name === targetWire,
                    `Wrong wire (${w.name})! The alarm sounded. Cut the ${targetWire} wire!`
                  )
                }
                className={`py-4 rounded-xl border font-bold text-sm transition cursor-pointer ${w.cls}`}
              >
                Cut {w.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 animate-fade-up relative z-10">
      <RoomPlaque
        wing="Wing IV • High-Security Diamond Vault"
        title="Level 4: The Laser Maze"
        objective="3 Unique Vault Defenses Active"
        badgeTone="crimson"
      />

      <NovaPanel
        message={
          diamondClaimed
            ? 'THE HEART OF TIME IS OURS! All 3 unique vault defenses bypassed. Let’s learn how Python picked them without duplicates using `random.sample()`!'
            : failed
            ? statusMsg
            : 'We found the vault! Out of 5 possible museum defenses, the security grid activated 3 unique obstacles. Clear each stage carefully to reach the diamond pedestal!'
        }
        hint="Watch the live status bar on timed obstacles—wait until it flashes GREEN before pressing the action button!"
        tone={diamondClaimed ? 'success' : failed ? 'danger' : 'info'}
      />

      <div className="game-hud-panel rounded-2xl p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
          {selectedObstacles.map((obs, idx) => {
            const meta = OBSTACLE_META[obs] || { icon: Zap, color: 'text-[#e5b869]' };
            const Icon = meta.icon;
            const isCleared = clearedNodes.includes(obs);
            const isCurrent = !diamondClaimed && idx === stepIdx;
            return (
              <div
                key={obs}
                className={`rounded-xl border p-4 transition ${
                  isCleared
                    ? 'bg-emerald-950/55 border-emerald-500/70'
                    : isCurrent
                    ? 'bg-red-950/55 border-red-500/80 shadow-[0_0_20px_rgba(239,68,68,0.22)]'
                    : 'bg-black/45 border-white/10 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono-code text-neutral-400">
                    Vault Defense {idx + 1}
                  </span>
                  {isCleared ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Icon className={`w-4 h-4 ${meta.color}`} />
                  )}
                </div>
                <div className="font-museum font-bold text-sm text-white">{obs}</div>
              </div>
            );
          })}

          <div
            className={`rounded-xl border p-3.5 flex items-center gap-3 transition ${
              diamondClaimed
                ? 'bg-emerald-950/55 border-emerald-400 shadow-[0_0_28px_rgba(34,197,94,0.28)]'
                : 'bg-black/50 border-[#c89d54]/40'
            }`}
          >
            <HeartOfTimeDiamond size="sm" />
            <div>
              <div className="text-[10px] font-museum uppercase tracking-wider text-[#e5b869]">
                Vault Pedestal
              </div>
              <div className="font-museum font-bold text-sm text-white">Heart of Time</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-neutral-400 text-sm">Scanning active vault defenses via Python runtime...</div>
        ) : initError ? (
          <div className="rounded-2xl bg-red-950/60 border border-red-500/60 p-6 text-center space-y-4">
            <p className="text-sm text-red-100 m-0">{initError}</p>
            <button
              type="button"
              onClick={initMaze}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 hover:bg-red-600 text-white font-museum font-bold text-xs tracking-wider cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              RETRY PYTHON RUNTIME
            </button>
          </div>
        ) : diamondClaimed ? (
          <div className="rounded-2xl bg-emerald-950/35 border border-emerald-500/55 p-7 text-center space-y-5 animate-fade-up">
            <HeartOfTimeDiamond size="md" inCase label="Recovered Asset" />
            <h3 className="font-museum text-xl sm:text-2xl font-bold text-white m-0">
              The Heart of Time Recovered!
            </h3>
            <p className="text-sm text-emerald-100/90 max-w-md mx-auto m-0">
              Agent Alex opens the glass display case and secures the diamond inside an extraction pouch.
            </p>
            <button
              type="button"
              onClick={() => {
                sound.playUnlock();
                onLevelCleared();
              }}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-museum font-extrabold text-sm tracking-wider cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>LEARN `random.sample()`</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : failed ? (
          <div className="rounded-2xl bg-red-950/60 border border-red-500/60 p-6 text-center space-y-4 animate-fade-up">
            <ShieldAlert className="w-10 h-10 text-red-400 mx-auto" />
            <p className="text-sm sm:text-base text-red-100 m-0">{statusMsg}</p>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                initMaze();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-700 hover:bg-red-600 text-white font-museum font-extrabold text-sm tracking-wider cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>RETRY LASER MAZE</span>
            </button>
          </div>
        ) : (
          <div className="museum-terminal rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-museum text-lg font-bold text-white m-0">
                Active Vault Defense: {currentObstacle}
              </h3>
              <span className="text-xs text-[#e5b869] font-mono-code">
                {stepIdx + 1} / {selectedObstacles.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-300 m-0">
              {OBSTACLE_META[currentObstacle]?.brief}
            </p>
            {renderObstacleChallenge()}
          </div>
        )}
      </div>
    </div>
  );
}
