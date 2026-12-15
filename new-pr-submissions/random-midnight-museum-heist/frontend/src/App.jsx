import React, { useEffect, useState } from 'react';
import { ProgressHUD } from './components/ProgressHUD';
import { ConceptReviewModal } from './components/ConceptReviewModal';
import { SceneBackdrop } from './components/SceneBackdrop';
import { HomeScreen } from './screens/HomeScreen';
import { IntroModuleScreen } from './screens/IntroModuleScreen';
import { StoryBriefingScreen } from './screens/StoryBriefingScreen';
import { Level1SecurityGate } from './screens/Level1SecurityGate';
import { Level2GuardPatrol } from './screens/Level2GuardPatrol';
import { Level3HiddenClues } from './screens/Level3HiddenClues';
import { Level4LaserMaze } from './screens/Level4LaserMaze';
import { Level5MemoryTrap } from './screens/Level5MemoryTrap';
import { LevelTeachingScreen } from './screens/LevelTeachingScreen';
import { CompletionScreen } from './screens/CompletionScreen';
import { INTRO_QUIZ } from './data/lessons';
import { api } from './utils/api';
import { sound } from './utils/sound';

const PROGRESS_STORAGE_KEY = 'tmmh_game_progress';

function loadSavedProgress() {
  try {
    const raw = sessionStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const WING_TRANSITIONS = {
  'level-1': { wing: 'Wing I', name: 'Main Security Entrance' },
  'level-2': { wing: 'Wing II', name: 'Museum Security Corridor' },
  'level-3': { wing: 'Wing III', name: 'Ancient Art Gallery' },
  'level-4': { wing: 'Wing IV', name: 'Restricted Diamond Vault' },
  'level-5': { wing: 'Wing V', name: 'Secret Exit Chamber' },
};

export default function App() {
  const saved = loadSavedProgress();

  const [screen, setScreen] = useState(saved?.screen || 'home');
  const [completedLevels, setCompletedLevels] = useState(saved?.completedLevels || []);
  const [completedExercises, setCompletedExercises] = useState(saved?.completedExercises || []);
  const [introQuizScore, setIntroQuizScore] = useState(saved?.introQuizScore ?? null);
  const [levelQuizCorrect, setLevelQuizCorrect] = useState(saved?.levelQuizCorrect || {});
  const [muted, setMuted] = useState(false);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [roomBanner, setRoomBanner] = useState(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          screen,
          completedLevels,
          completedExercises,
          introQuizScore,
          levelQuizCorrect,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [screen, completedLevels, completedExercises, introQuizScore, levelQuizCorrect]);

  const markLevelDone = (lvl) => {
    setCompletedLevels((prev) => (prev.includes(lvl) ? prev : [...prev, lvl]));
  };

  const markExerciseDone = (lvl) => {
    setCompletedExercises((prev) => (prev.includes(lvl) ? prev : [...prev, lvl]));
  };

  const handleQuizAnswered = (lvl, qId, isCorrect) => {
    setLevelQuizCorrect((prev) => ({ ...prev, [`${lvl}_${qId}`]: isCorrect }));
  };

  const handleReplay = async () => {
    await api.resetSession().catch(() => {});
    setCompletedLevels([]);
    setCompletedExercises([]);
    setIntroQuizScore(null);
    setLevelQuizCorrect({});
    setScreen('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sound.setMuted(nextMuted);
    if (nextMuted) setAmbienceOn(false);
  };

  const handleToggleAmbience = () => {
    if (muted) {
      setMuted(false);
      sound.setMuted(false);
    }
    const active = sound.toggleAmbience();
    setAmbienceOn(active);
  };

  const getCurrentLevel = () => {
    const m = screen.match(/^(?:level|teach)-(\d)$/);
    return m ? Number(m[1]) : 0;
  };

  const getStageLabel = () => {
    if (screen === 'home') return 'Midnight Exterior';
    if (screen === 'intro') return 'Operation Zero • The First Signal';
    if (screen === 'briefing') return 'Grand Foyer Briefing';
    if (screen.startsWith('level-')) {
      const info = WING_TRANSITIONS[screen];
      return info ? `${info.wing} • ${info.name}` : `Mission Level ${getCurrentLevel()} of 5`;
    }
    if (screen.startsWith('teach-')) return `Level ${getCurrentLevel()} • NOVA Research Notes`;
    if (screen === 'complete') return 'Mission Accomplished';
    return 'Museum Terminal';
  };

  const levelQuizCorrectCount = Object.values(levelQuizCorrect).filter(Boolean).length;
  const hasSavedProgress = screen !== 'home' || completedLevels.length > 0 || introQuizScore !== null;

  const goScreen = (next) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (WING_TRANSITIONS[next]) {
      setRoomBanner(WING_TRANSITIONS[next]);
      setTimeout(() => setRoomBanner(null), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-[#080809] text-[#ece7df] flex flex-col relative">
      <SceneBackdrop screen={screen} />

      {roomBanner && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-up">
          <div className="px-6 py-2.5 rounded-xl bg-[#0e0e10]/95 border border-[#c89d54]/55 shadow-2xl text-center backdrop-blur-md">
            <div className="text-[10px] font-museum uppercase tracking-[0.22em] text-[#c89d54]">
              Entering {roomBanner.wing}
            </div>
            <div className="text-sm font-museum font-bold text-white">
              {roomBanner.name}
            </div>
          </div>
        </div>
      )}
      <ProgressHUD
        stageLabel={getStageLabel()}
        currentLevel={getCurrentLevel()}
        completedLevels={completedLevels}
        completedExercises={completedExercises}
        introQuizScore={introQuizScore}
        introQuizTotal={INTRO_QUIZ.length}
        muted={muted}
        ambienceOn={ambienceOn}
        onToggleMute={handleToggleMute}
        onToggleAmbience={handleToggleAmbience}
        onOpenReview={() => setReviewOpen(true)}
        onJumpHome={() => goScreen('home')}
      />

      <main className="flex-1">
        {screen === 'home' && (
          <HomeScreen
            hasSavedProgress={hasSavedProgress && completedLevels.length > 0}
            onStart={() => goScreen('intro')}
            onResume={() => {
              const nextLvl = Math.min(5, completedLevels.length + 1);
              goScreen(completedLevels.length >= 5 ? 'complete' : `level-${nextLvl}`);
            }}
          />
        )}

        {screen === 'intro' && (
          <IntroModuleScreen
            savedScore={introQuizScore}
            onCompleteIntro={(score) => {
              setIntroQuizScore(score);
              goScreen('level-1');
            }}
          />
        )}

        {screen === 'briefing' && (
          <StoryBriefingScreen onBeginMission={() => goScreen('level-1')} />
        )}

        {screen === 'level-1' && (
          <Level1SecurityGate
            onLevelCleared={() => {
              markLevelDone(1);
              goScreen('teach-1');
            }}
          />
        )}

        {screen === 'level-2' && (
          <Level2GuardPatrol
            onLevelCleared={() => {
              markLevelDone(2);
              goScreen('teach-2');
            }}
          />
        )}

        {screen === 'level-3' && (
          <Level3HiddenClues
            onLevelCleared={() => {
              markLevelDone(3);
              goScreen('teach-3');
            }}
          />
        )}

        {screen === 'level-4' && (
          <Level4LaserMaze
            onLevelCleared={() => {
              markLevelDone(4);
              goScreen('teach-4');
            }}
          />
        )}

        {screen === 'level-5' && (
          <Level5MemoryTrap
            onLevelCleared={() => {
              markLevelDone(5);
              goScreen('teach-5');
            }}
          />
        )}

        {screen.startsWith('teach-') && (
          <LevelTeachingScreen
            level={getCurrentLevel()}
            exerciseCompleted={completedExercises.includes(getCurrentLevel())}
            onExerciseComplete={markExerciseDone}
            onQuizAnswered={handleQuizAnswered}
            onContinue={() => {
              const lvl = getCurrentLevel();
              if (lvl < 5) {
                goScreen(`level-${lvl + 1}`);
              } else {
                sound.playMissionComplete();
                goScreen('complete');
              }
            }}
          />
        )}

        {screen === 'complete' && (
          <CompletionScreen
            completedLevels={completedLevels}
            completedExercises={completedExercises}
            introQuizScore={introQuizScore}
            introQuizTotal={INTRO_QUIZ.length}
            levelQuizCorrectCount={levelQuizCorrectCount}
            onReplay={handleReplay}
            onOpenReview={() => setReviewOpen(true)}
          />
        )}
      </main>

      <ConceptReviewModal
        isOpen={reviewOpen}
        onClose={() => setReviewOpen(false)}
        unlockedLevels={completedLevels}
      />
    </div>
  );
}
