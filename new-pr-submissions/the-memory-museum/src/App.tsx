import { useState, useRef, useEffect, useCallback } from 'react';
import type { SceneId, ExplorerProfile } from './types';
import {
  loadStoryProgress,
  saveStoryProgress,
  resetStoryProgress,
  saveExplorerProfile,
  unlockAndAdvanceScene,
} from './lib/storyProgress';
import { STORY_SCENES } from './data/storyContent';
import { resetPageScroll } from './lib/scrollUtils';
import { MuseumHeader } from './components/MuseumHeader';
import { WelcomeScreen } from './scenes/Welcome/WelcomeScreen';
import { ExplorerSelection } from './scenes/ExplorerSelection/ExplorerSelection';
import { MuseumEntranceScene } from './scenes/MuseumEntrance/MuseumEntranceScene';
import { MuseumInteriorScene } from './scenes/MuseumInterior/MuseumInteriorScene';
import { NotebookDiscoveryScene } from './scenes/NotebookDiscovery/NotebookDiscoveryScene';
import { NotebookLabelsScene } from './scenes/NotebookLabels/NotebookLabelsScene';
import { NotebookMutationScene } from './scenes/NotebookMutation/NotebookMutationScene';
import { SharedNotebookScene } from './scenes/SharedNotebook/SharedNotebookScene';
import { PhotocopyMysteryScene } from './scenes/PhotocopyMystery/PhotocopyMysteryScene';
import { HiddenPagesScene } from './scenes/HiddenPages/HiddenPagesScene';
import { ReassignmentChamberScene } from './scenes/ReassignmentChamber/ReassignmentChamberScene';
import { FinalInvestigationScene } from './scenes/FinalInvestigation/FinalInvestigationScene';
import { DiscoveryBoardScene } from './scenes/DiscoveryBoard/DiscoveryBoardScene';

import './styles/theme.css';
import './styles/global.css';
import './styles/animations.css';
import './styles/welcome.css';
import './styles/explorerSelection.css';
import './styles/museumInterior.css';
import './styles/notebookDiscovery.css';
import './styles/notebookLabels.css';
import './styles/notebookMutation.css';

export function App() {
  const [progress, setProgress] = useState(() => loadStoryProgress());
  const [isEditingExplorer, setIsEditingExplorer] = useState(false);
  const [soundOn, setSoundOn] = useState(progress.soundEnabled);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Audio Ambience Management
  const toggleAmbientSound = useCallback(async () => {
    if (!audioRef.current) {
      const audio = new Audio('/audio/museum-ambience.wav');
      audio.loop = true;
      audio.volume = 0.12;
      audio.preload = 'auto';
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    if (!audio.paused) {
      audio.pause();
      setSoundOn(false);
      setProgress((prev) => {
        const next = { ...prev, soundEnabled: false };
        saveStoryProgress(next);
        return next;
      });
      return;
    }
    try {
      await audio.play();
      setSoundOn(true);
      setProgress((prev) => {
        const next = { ...prev, soundEnabled: true };
        saveStoryProgress(next);
        return next;
      });
    } catch {
      setSoundOn(false);
    }
  }, []);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  // Character Setup Complete Handler
  const handleExplorerComplete = useCallback((profile: ExplorerProfile) => {
    setProgress((prev) => {
      const withProfile = saveExplorerProfile(prev, profile);
      if (withProfile.currentScene === 'welcome' || withProfile.currentScene === 'explorer_setup') {
        return unlockAndAdvanceScene(withProfile, 'entrance');
      }
      return withProfile;
    });
    setIsEditingExplorer(false);
  }, []);

  // Restart Investigation
  const handleRestart = useCallback(() => {
    if (window.confirm('Restart your exploration of The Memory Museum from the entrance?')) {
      resetPageScroll();
      const fresh = resetStoryProgress();
      setProgress(fresh);
      setIsEditingExplorer(false);
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setSoundOn(false);
      }
    }
  }, []);

  // Advance to next story scene
  const handleAdvance = useCallback((targetScene: SceneId) => {
    resetPageScroll();
    setProgress((prev) => unlockAndAdvanceScene(prev, targetScene));
  }, []);

  // Return to preceding scene while strictly preserving profile and progress
  const handleBackTo = useCallback((targetScene: SceneId) => {
    resetPageScroll();
    setProgress((prev) => ({
      ...prev,
      currentScene: targetScene,
    }));
  }, []);

  // Reset scroll to top whenever scene changes (both forward and backward navigation)
  useEffect(() => {
    resetPageScroll();
  }, [progress.currentScene]);

  // Handle back navigation from character selection
  const handleBackFromExplorerSelection = useCallback(() => {
    if (isEditingExplorer) {
      setIsEditingExplorer(false);
      return;
    }
    setProgress((prev) => ({ ...prev, currentScene: 'welcome' }));
  }, [isEditingExplorer]);

  // Screen 1: Welcome Screen (First Arrival)
  if (progress.currentScene === 'welcome' && !isEditingExplorer) {
    return (
      <WelcomeScreen
        soundOn={soundOn}
        onToggleSound={toggleAmbientSound}
        onRestart={handleRestart}
        onBegin={() => handleAdvance('explorer_setup')}
      />
    );
  }

  // Screen 2: Meet Your Explorer (Character Selection)
  if (progress.currentScene === 'explorer_setup' || !progress.hasCompletedSetup || isEditingExplorer) {
    return (
      <ExplorerSelection
        initialProfile={progress.explorerProfile}
        soundOn={soundOn}
        onToggleSound={toggleAmbientSound}
        onBack={handleBackFromExplorerSelection}
        onComplete={handleExplorerComplete}
      />
    );
  }

  // Render current story scene
  const renderCurrentScene = () => {
    switch (progress.currentScene) {
      case 'entrance':
        return (
          <MuseumEntranceScene
            learnerName={progress.learnerName}
            onEnter={() => handleAdvance('museum_interior')}
            onBack={() => handleBackTo('explorer_setup')}
          />
        );

      case 'museum_interior':
        return (
          <MuseumInteriorScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('strange_notebook')}
            onBack={() => handleBackTo('entrance')}
          />
        );

      case 'strange_notebook':
        return (
          <NotebookDiscoveryScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('two_names_investigation')}
            onBack={() => handleBackTo('museum_interior')}
          />
        );
      case 'two_names_investigation':
        return (
          <NotebookLabelsScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('notebook_mutation')}
            onBack={() => handleBackTo('strange_notebook')}
          />
        );
      case 'notebook_mutation':
        return (
          <NotebookMutationScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('shared_notebook')}
            onBack={() => handleBackTo('two_names_investigation')}
          />
        );
      case 'shared_notebook':
        return (
          <SharedNotebookScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('photocopy_mystery')}
            onBack={() => handleBackTo('notebook_mutation')}
          />
        );
      case 'photocopy_mystery':
        return (
          <PhotocopyMysteryScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('hidden_pages')}
            onBack={() => handleBackTo('shared_notebook')}
          />
        );
      case 'hidden_pages':
        return (
          <HiddenPagesScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('final_investigation')}
            onBack={() => handleBackTo('photocopy_mystery')}
          />
        );
      case 'final_investigation':
        return (
          <FinalInvestigationScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('reassignment_chamber')}
            onBack={() => handleBackTo('hidden_pages')}
          />
        );
      case 'reassignment_chamber':
      case 'moving_nametag':
        return (
          <ReassignmentChamberScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={() => handleAdvance('discovery_board')}
            onBack={() => handleBackTo('final_investigation')}
          />
        );
      case 'discovery_board':
        return (
          <DiscoveryBoardScene
            learnerName={progress.learnerName}
            explorerProfile={progress.explorerProfile}
            onProceed={handleRestart}
            onBack={() => handleBackTo('reassignment_chamber')}
          />
        );
      default: {
        const meta = STORY_SCENES[progress.currentScene] ?? STORY_SCENES.entrance;
        return (
          <div
            className="story-stage-viewport scene-library-backdrop"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px',
              textAlign: 'center',
              backgroundImage: 'url(/images/museum-library-hall.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          >
            <div
              style={{
                maxWidth: '580px',
                background: 'rgba(24, 14, 10, 0.92)',
                backdropFilter: 'blur(16px)',
                padding: '36px',
                borderRadius: '20px',
                border: '1.5px solid rgba(228, 185, 130, 0.55)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 35px rgba(212, 163, 89, 0.25)',
              }}
            >
              <span style={{ font: '700 11px Inter, sans-serif', letterSpacing: '0.14em', color: '#ffd685' }}>
                {meta.actTitle.toUpperCase()}
              </span>
              <h2 style={{ font: '700 28px "Playfair Display", serif', color: '#fff9f0', margin: '12px 0' }}>
                {meta.title}
              </h2>
              <p style={{ font: '400 15px/1.6 Inter, sans-serif', color: '#e8d7c4', marginBottom: '24px' }}>
                {meta.description}
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="story-cta-button"
                  onClick={() => setProgress((prev) => ({ ...prev, currentScene: 'entrance' }))}
                  style={{ width: 'auto', padding: '10px 20px', fontSize: '14px' }}
                >
                  ← Return to Museum Entrance
                </button>
                {meta.nextSceneId && (
                  <button
                    type="button"
                    className="story-cta-button"
                    onClick={() => handleAdvance(meta.nextSceneId!)}
                    style={{ width: 'auto', padding: '10px 20px', fontSize: '14px' }}
                  >
                    Continue Story →
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      }
    }
  };

  return (
    <main className="story-stage-viewport">
      <MuseumHeader
        soundOn={soundOn}
        onToggleSound={toggleAmbientSound}
        onRestart={handleRestart}
        onChangeExplorer={() => setIsEditingExplorer(true)}
        explorerName={progress.learnerName}
      />
      {renderCurrentScene()}
    </main>
  );
}

export default App;
