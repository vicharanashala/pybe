import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { getShuffledQuizOptions, type QuizChoiceLetter, type QuizOptionDef } from '../../lib/quizShuffler';
import '../../styles/notebookLabels.css';

interface Props {
  learnerName?: string;
  explorerProfile?: ExplorerProfile;
  onProceed: () => void;
  onBack: () => void;
}

interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

const RAW_OPTIONS: QuizOptionDef[] = [
  {
    id: 'both_same',
    label: 'Both labels belong to the same notebook.',
    isCorrect: true,
    explanation: 'Both labels are attached to the same notebook. One physical book has two different names.',
  },
  {
    id: 'two_different',
    label: 'These labels belong to two different notebooks.',
    isCorrect: false,
    explanation: 'Notice that both tags are attached to the very same notebook on the table.',
  },
];

export const NotebookLabelsScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  const [selectedTag, setSelectedTag] = useState<'first' | 'second' | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<QuizChoiceLetter | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [bgSrc, setBgSrc] = useState('/images/notebook-two-labels.jpg');
  const [bgLoaded, setBgLoaded] = useState(false);
  const panelContentRef = useRef<HTMLDivElement | null>(null);

  const options = useMemo(() => getShuffledQuizOptions('mystery1_labels', RAW_OPTIONS), []);
  const selectedOption = useMemo(
    () => options.find((o) => o.letter === selectedChoice) ?? null,
    [options, selectedChoice]
  );
  const isCorrect = selectedOption?.isCorrect ?? false;

  // Preload background image with fallback
  useEffect(() => {
    const primary = '/images/notebook-two-labels.jpg';
    const fallback = '/images/scene5-notebook-two-labels.jpg';
    const img = new Image();
    img.src = primary;
    if (img.complete && img.naturalWidth > 0) {
      setBgLoaded(true);
      return;
    }
    img.onload = () => {
      setBgLoaded(true);
    };
    img.onerror = () => {
      setBgSrc(fallback);
      const fImg = new Image();
      fImg.src = fallback;
      fImg.onload = () => setBgLoaded(true);
      fImg.onerror = () => setBgLoaded(true);
    };
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, []);

  // Ensure card starts at the top
  useEffect(() => {
    if (panelContentRef.current) {
      panelContentRef.current.scrollTop = 0;
    }
  }, []);

  // Ambient magical golden particles in the sunlight
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: 28 + Math.random() * 48,
      top: 15 + Math.random() * 60,
      size: 2.5 + Math.random() * 3.5,
      duration: 5 + Math.random() * 6,
      delay: Math.random() * 4,
      opacity: 0.3 + Math.random() * 0.5,
    }));
  }, []);

  // Explorer transparent avatar determination
  const explorerImage = useMemo(() => {
    if (!explorerProfile?.avatarId) {
      return '/characters/maya_clean_transparent.png';
    }
    const match = EXPLORER_AVATARS.find((a) => a.id === explorerProfile.avatarId);
    return match?.fullImage ?? explorerProfile.avatarImage ?? '/characters/maya_clean_transparent.png';
  }, [explorerProfile]);

  const displayName = useMemo(() => {
    const candidate = explorerProfile?.name?.trim() || learnerName?.trim();
    return candidate && candidate.length > 0 ? candidate : 'Explorer';
  }, [explorerProfile?.name, learnerName]);

  const handleTagClick = (tag: 'first' | 'second') => {
    setSelectedTag((prev) => (prev === tag ? null : tag));
  };

  const handleChoiceSelect = (choice: QuizChoiceLetter) => {
    setSelectedChoice(choice);
  };

  const handleContinue = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    setTimeout(() => {
      onProceed();
    }, 450);
  };

  return (
    <div
      className={`story-stage-viewport labels-scene-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
      role="region"
      aria-label="Scene 1: The Mystery of Two Names — Exhibit Labels"
    >
      {/* ── Background Layer with Sunlight Grading ── */}
      <div className={`labels-bg-wrapper ${bgLoaded ? 'loaded' : ''}`}>
        <img
          src={bgSrc}
          alt="A worn notebook resting on a pedestal bathed in museum light, bearing two handwritten tags: first and second."
          className="labels-bg-image"
          draggable={false}
          onLoad={() => setBgLoaded(true)}
          onError={() => {
            if (bgSrc !== '/images/scene5-notebook-two-labels.jpg') {
              setBgSrc('/images/scene5-notebook-two-labels.jpg');
            }
          }}
        />
        <div className="labels-lighting-grade" aria-hidden="true" />
      </div>

      {/* ── Ambient Floating Particles ── */}
      <div className="labels-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="labels-particle"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              opacity: p.opacity,
            }}
          />
        ))}
      </div>

      {/* ── Table Top Specimen Focus Zone: The Notebook & Name Tags ── */}
      <div className="labels-notebook-stage" aria-label="Specimen investigation area">
        {/* Glow halo behind the specimen */}
        <div className="specimen-glow-halo" aria-hidden="true" />

        {/* Interactive Name Tag 'first' */}
        <button
          type="button"
          className={`museum-name-tag tag-first ${selectedTag === 'first' ? 'tag-selected' : ''}`}
          onClick={() => handleTagClick('first')}
          aria-pressed={selectedTag === 'first'}
          aria-label="Name tag labelled 'first'"
        >
          <div className="tag-glow-aura" aria-hidden="true" />
          <span className="tag-string" aria-hidden="true" />
          <span className="tag-paper">
            <span className="tag-eyelet" aria-hidden="true" />
            <span className="tag-text">first</span>
          </span>
          {selectedTag === 'first' && (
            <span className="tag-indicator-pulse" aria-hidden="true" />
          )}
          <span className="tag-visual-hint">
            <span>🏷️</span>
            <span>Tag: first</span>
          </span>
        </button>

        {/* Interactive Name Tag 'second' */}
        <button
          type="button"
          className={`museum-name-tag tag-second ${selectedTag === 'second' ? 'tag-selected' : ''}`}
          onClick={() => handleTagClick('second')}
          aria-pressed={selectedTag === 'second'}
          aria-label="Name tag labelled 'second'"
        >
          <div className="tag-glow-aura" aria-hidden="true" />
          <span className="tag-string" aria-hidden="true" />
          <span className="tag-paper">
            <span className="tag-eyelet" aria-hidden="true" />
            <span className="tag-text">second</span>
          </span>
          {selectedTag === 'second' && (
            <span className="tag-indicator-pulse" aria-hidden="true" />
          )}
          <span className="tag-visual-hint">
            <span>🏷️</span>
            <span>Tag: second</span>
          </span>
        </button>
      </div>

      {/* ── Fixed Bottom-Left Navigation: Previous Button ── */}
      <button
        type="button"
        className="museum-nav-btn nav-btn-prev"
        onClick={onBack}
        disabled={isAdvancing}
        aria-label="Return to previous scene"
      >
        <span className="nav-btn-arrow">←</span>
        <span className="nav-btn-text">Previous</span>
      </button>

      {/* ── Bottom-Right Navigation: Continue Button (Unlocks after correct prediction) ── */}
      <button
        type="button"
        className={`museum-nav-btn nav-btn-next ${isCorrect ? 'nav-btn-active' : 'nav-btn-disabled'}`}
        onClick={handleContinue}
        disabled={!isCorrect || isAdvancing}
        aria-label="Continue to next scene"
      >
        <span className="nav-btn-text">Continue</span>
        <span className="nav-btn-arrow">→</span>
      </button>

      {/* ── Characters Staging Area (Left side) ── */}
      <div
        className="labels-characters-stage"
        role="region"
        aria-label="Museum Guide and Explorer characters"
      >
        {/* Mira the Museum Guide (Warm welcoming posture) */}
        <div className="labels-mira-wrap">
          <img
            src="/characters/mira_full_guide.png"
            alt="Mira the museum guide standing beside the exhibit"
            className="labels-mira-art"
            draggable={false}
          />
        </div>

        {/* Explorer avatar (Selected by learner, transparent PNG) */}
        <div className="labels-explorer-wrap">
          <img
            src={explorerImage}
            alt={`${displayName} the explorer observing the strange notebook`}
            className="labels-explorer-art"
            draggable={false}
          />
        </div>
      </div>

      {/* ── Mira's Clean, Uncrowded Dialogue Card (Right-Hand Side) ── */}
      <aside
        className="labels-dialogue-panel"
        aria-label="Mira and explorer investigation dialogue"
      >
        {/* Double Delicate Lavender & Pearl Border */}
        <div className="labels-frame-border" aria-hidden="true">
          <span className="labels-frame-corner c-tl" />
          <span className="labels-frame-corner c-tr" />
          <span className="labels-frame-corner c-bl" />
          <span className="labels-frame-corner c-br" />
        </div>

        <div className="labels-panel-content" ref={panelContentRef}>
          {/* Header: Mira Speaker Row - Matches Photocopy Mystery exactly */}
          <div className="labels-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="labels-speaker-avatar"
            />
            <div className="labels-speaker-meta">
              <h2 className="labels-speaker-name">Mira</h2>
              <span className="labels-speaker-role">MUSEUM GUIDE · EXHIBIT A: THE SHARED NOTEBOOK</span>
            </div>
          </div>

          {/* Mira's Introductory Dialogue - Spacious & readable format */}
          <div className="labels-dialogue-flow">
            <p className="dialogue-line">
              Wait a minute! That's unusual. This notebook has two different labels. Why would one notebook need two names?
            </p>
          </div>

          {/* Prediction Question Section */}
          <div className="labels-prediction-section" role="region" aria-label="Prediction Question">
            <h3 className="prediction-question-heading">
              What do you think is happening here?
            </h3>

            <div className="prediction-choices-group" role="radiogroup" aria-label="Prediction choices">
              {options.map((opt) => {
                const isSelected = selectedChoice === opt.letter;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`prediction-choice-btn ${
                      isSelected
                        ? opt.isCorrect
                          ? 'choice-selected choice-correct'
                          : 'choice-selected choice-incorrect'
                        : ''
                    }`}
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isCorrect}
                    onClick={() => handleChoiceSelect(opt.letter)}
                  >
                    <span className="choice-letter">{opt.letter}</span>
                    <span className="choice-text">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Feedback for selected option */}
            {selectedOption && (
              <div
                className={`prediction-feedback ${isCorrect ? 'feedback-success' : 'feedback-try-again'}`}
                role="alert"
              >
                <div className="feedback-header">
                  <span className="feedback-icon" aria-hidden="true">
                    {isCorrect ? '✨' : '🔎'}
                  </span>
                  <strong>{isCorrect ? 'Spot on!' : 'Take another look!'}</strong>
                </div>
                <p className="feedback-body">{selectedOption.explanation}</p>
                {!isCorrect && (
                  <button
                    type="button"
                    className="feedback-retry-btn"
                    onClick={() => setSelectedChoice(null)}
                  >
                    <span>↺</span>
                    <span>Try Again</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
