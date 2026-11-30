import React, { useState, useMemo, useEffect } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { resetPageScroll } from '../../lib/scrollUtils';
import { getShuffledQuizOptions, type QuizChoiceLetter, type QuizOptionDef } from '../../lib/quizShuffler';
import '../../styles/notebookMutation.css';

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
    id: 'both_see',
    label: 'Yes, both names lead to the same notebook.',
    isCorrect: true,
    explanation: 'Both people can see the new note because they are looking at the same notebook.',
  },
  {
    id: 'only_writer',
    label: 'No, only the person who wrote it can see the change.',
    isCorrect: false,
    explanation: 'Remember, both names are attached to the very same physical notebook. Did writing inside it create a separate book?',
  },
];

export const NotebookMutationScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  // Interaction & presentation states
  const [hasAddedNote, setHasAddedNote] = useState(false);
  const [isWritingAnim, setIsWritingAnim] = useState(false);
  const [highlightLabels, setHighlightLabels] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<QuizChoiceLetter | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const options = useMemo(() => getShuffledQuizOptions('mystery1_mutation', RAW_OPTIONS), []);
  const selectedOption = useMemo(
    () => options.find((o) => o.letter === selectedChoice) ?? null,
    [options, selectedChoice]
  );
  const isCorrect = selectedOption?.isCorrect ?? false;

  // Reset scroll whenever opening or closing concept explanation
  useEffect(() => {
    resetPageScroll();
  }, [showExplanation]);

  // Floating ambient golden particles in the sunlight beam
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: 32 + Math.random() * 42,
      top: 18 + Math.random() * 60,
      size: 2.5 + Math.random() * 3.5,
      duration: 5.5 + Math.random() * 6.5,
      delay: Math.random() * 4,
      opacity: 0.25 + Math.random() * 0.55,
    }));
  }, []);

  // Determine explorer full-body avatar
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

  // Handle clicking "Add a note to the notebook"
  const handleAddNote = () => {
    if (hasAddedNote || isWritingAnim) return;
    setIsWritingAnim(true);
    setHasAddedNote(true);
    setHighlightLabels(true);

    // Keep highlight active for animation, then calm into connected state
    setTimeout(() => {
      setIsWritingAnim(false);
    }, 1800);

    setTimeout(() => {
      setHighlightLabels(false);
    }, 3200);
  };

  const handleChoiceSelect = (choice: QuizChoiceLetter) => {
    setSelectedChoice(choice);
  };

  const handleProceedToNext = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    setTimeout(() => {
      onProceed();
    }, 450);
  };

  return (
    <div
      className={`story-stage-viewport mutation-scene-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
      role="region"
      aria-label="Scene: Adding a Note to the Shared Notebook"
    >
      {/* ── Background Layer: Open Antique Notebook on Lavender & Pearl Table ── */}
      <div className="mutation-bg-wrapper">
        <img
          src="/images/notebook-open-two-names.jpg"
          alt="Open antique notebook on purple velvet museum table with two parchment tags 'first' and 'second' tied to the book"
          className="mutation-bg-image"
          draggable={false}
        />
        <div className="mutation-lighting-grade" aria-hidden="true" />
        <div className="mutation-sunlight-beam" aria-hidden="true" />
        <div className="open-pages-glow" aria-hidden="true" />

        {/* ── Interactive Overlays on the Open Notebook ── */}
        <div className="notebook-stage-overlay" aria-hidden="true">
          {/* Label Highlight Auras (over 'first' and 'second' tags on the left page) */}
          <div className={`tag-pulse-aura tag-first-aura ${highlightLabels ? 'aura-active' : ''}`}>
            <span className="tag-aura-pill">first</span>
          </div>

          <div className={`tag-pulse-aura tag-second-aura ${highlightLabels ? 'aura-active' : ''}`}>
            <span className="tag-aura-pill">second</span>
          </div>

          {/* Animated Handwritten Note appearing on the right open page */}
          {hasAddedNote && (
            <div className={`notebook-written-note ${isWritingAnim ? 'note-writing-in' : 'note-visible'}`}>
              <div className="note-ink-header">
                <span className="note-quill-icon">✍️</span>
                <span className="note-header-text">Museum Observation</span>
              </div>
              <p className="note-handwriting-script">
                "Observed living specimens at 3 PM"
              </p>
              <div className="note-ink-shimmer" />
            </div>
          )}

          {/* Luminous connection arc showing both labels belong to this updated page */}
          {hasAddedNote && (
            <div className={`notebook-connection-arcs ${highlightLabels ? 'arcs-radiant' : ''}`}>
              <svg className="connection-svg" viewBox="0 0 600 400" preserveAspectRatio="none">
                <path
                  d="M 120 180 C 220 160, 260 210, 360 220"
                  className="connection-path path-first"
                />
                <path
                  d="M 140 280 C 230 290, 270 240, 360 235"
                  className="connection-path path-second"
                />
              </svg>
            </div>
          )}

          {/* Subtle museum exhibit status pill */}
          {hasAddedNote && (
            <div className="notebook-status-pill">
              <span className="status-sparkle">✨</span>
              <span>1 physical notebook • modified in place</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Ambient Floating Golden Particles in the Sunlight ── */}
      <div className="mutation-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="mutation-particle"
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

      {/* ── Foreground Explorer Character Staging (Bottom-Left) ── */}
      <div
        className="mutation-explorer-stage"
        aria-label={`${displayName} the explorer observing the notebook`}
      >
        <div className="character-contact-shadow" aria-hidden="true" />
        <img
          src={explorerImage}
          alt={`${displayName} the explorer`}
          className="mutation-explorer-art"
          draggable={false}
        />
      </div>

      {/* ── Bottom-Left Navigation: Previous Button ── */}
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

      {/* ── Bottom-Right Navigation: Continue Button ── */}
      {isCorrect && !showExplanation && (
        <button
          type="button"
          className="museum-nav-btn nav-btn-next nav-btn-active"
          onClick={() => setShowExplanation(true)}
          disabled={isAdvancing}
          aria-label="Discover what happened"
        >
          <span className="nav-btn-text">Discover What Happened</span>
          <span className="nav-btn-arrow">→</span>
        </button>
      )}

      {/* ── Mira's Dialogue & Interaction Card (Right-Hand Side) ── */}
      <aside
        className="mutation-dialogue-panel"
        aria-label="Mira's investigation card and interaction"
      >
        {/* Double Delicate Lavender & Pearl Frame Border */}
        <div className="mutation-frame-border" aria-hidden="true">
          <span className="mutation-frame-corner c-tl" />
          <span className="mutation-frame-corner c-tr" />
          <span className="mutation-frame-corner c-bl" />
          <span className="mutation-frame-corner c-br" />
        </div>

        <div className="mutation-panel-content">
          {/* Speaker Profile Header */}
          <div className="mutation-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="mutation-speaker-avatar"
            />
            <div className="mutation-speaker-meta">
              <h2 className="mutation-speaker-name">Mira</h2>
              <span className="mutation-speaker-role">MUSEUM GUIDE · THE SHARED NOTEBOOK</span>
            </div>
          </div>

          {/* Mira's Introduction Dialogue (Step 1: Everyday situation) */}
          <div className="mutation-dialogue-body">
            <p className="mutation-dialogue-text">
              Now that we know both names belong to the same notebook, let's investigate something interesting.
            </p>
            <p className="mutation-dialogue-text dialogue-accent-text">
              Imagine you and your friend are both looking at this notebook. What happens if one of you writes something inside it?
            </p>
          </div>

          {/* Step 3: Interactive Demonstration CTA (Before note is added) */}
          {!hasAddedNote && (
            <div className="add-note-interactive-wrap">
              <button
                type="button"
                className="add-note-cta-btn"
                onClick={handleAddNote}
                disabled={isWritingAnim}
                aria-label="Add a note to the notebook"
              >
                <span className="btn-icon" aria-hidden="true">✍️</span>
                <span className="btn-label">Add a note to the notebook</span>
                <span className="cta-radiant-glow" aria-hidden="true" />
              </button>
              <p className="add-note-guide-tip">
                Click above to write a note on the open notebook page.
              </p>
            </div>
          )}

          {/* Step 4: Prediction Question & Answer Choices (After note is added) */}
          {hasAddedNote && (
            <div className="mutation-prediction-section" role="region" aria-label="Prediction Question">
              <div className="note-added-status-bar">
                <span className="status-dot">✦</span>
                <span className="status-text">A new note has been added to the notebook!</span>
              </div>

              <h3 className="mutation-question-heading">
                If your friend opens the notebook using the other name, will they see the new note too?
              </h3>

              <div className="mutation-choices-group" role="radiogroup" aria-label="Prediction choices">
                {options.map((opt) => {
                  const isSelected = selectedChoice === opt.letter;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`mutation-choice-btn ${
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

              {/* Feedback */}
              {selectedOption && (
                <div
                  className={`mutation-feedback ${isCorrect ? 'feedback-success' : 'feedback-try-again'}`}
                  role="alert"
                >
                  <div className="feedback-header">
                    <span className="feedback-icon" aria-hidden="true">
                      {isCorrect ? '✨' : '🤔'}
                    </span>
                    <strong>{isCorrect ? 'Exactly!' : 'Take another look!'}</strong>
                  </div>
                  <p className="feedback-body">{selectedOption.explanation}</p>
                  {!isCorrect && (
                    <button
                      type="button"
                      className="feedback-retry-btn"
                      onClick={() => setSelectedChoice(null)}
                    >
                      ↺ Try again
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* ── Step 6 & 7: Full-Screen Explanation Transition Panel ── */}
      {showExplanation && (
        <div
          className="explanation-fullscreen-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Mystery Explained: Mutation"
        >
          <div className="explanation-backdrop" onClick={() => setShowExplanation(false)} aria-hidden="true" />
          <div className="explanation-modal-card">
            {/* Elegant Lavender & Pearl Frame Border */}
            <div className="modal-frame-border" aria-hidden="true">
              <span className="modal-frame-corner c-tl" />
              <span className="modal-frame-corner c-tr" />
              <span className="modal-frame-corner c-bl" />
              <span className="modal-frame-corner c-br" />
            </div>

            <div className="explanation-modal-inner">
              <div className="explanation-modal-body">
                {/* Museum Archive Badge */}
                <div className="explanation-badge-row">
                  <span className="explanation-museum-pill">
                    <span className="pill-sparkle">✦</span>
                    ARCHIVE OF LIVING OBJECTS · CORE CONCEPT
                  </span>
                </div>

                {/* Title */}
                <h2 className="explanation-main-title">
                  What Just Happened?
                </h2>

                {/* Story Explanation */}
                <div className="explanation-narrative-box">
                  <p className="narrative-text">
                    Think about it: we never created another notebook. We simply changed the notebook that both people were already using.
                  </p>
                  <p className="narrative-text highlight-line">
                    That is why both names show the same updated content.
                  </p>
                </div>

                {/* Step 7: Reveal the Python Term */}
                <div className="explanation-term-card">
                  <div className="term-badge-wrap">
                    <span className="term-badge-pill">PYTHON INSIGHT</span>
                  </div>
                  <p className="term-core-definition">
                    <strong className="term-keyword">Mutation</strong> means changing the contents or state of an existing mutable object.
                  </p>
                  <p className="term-sub-explanation">
                    In Python, when an object is modified, every name tag pointing to it immediately reflects the change — because there is only one object in memory.
                  </p>
                </div>

                {/* Simple Visual Diagram Recap */}
                <div className="explanation-visual-recap" aria-label="Visual diagram: two name tags connected to one modified notebook">
                  <div className="recap-tag-node">
                    <span className="recap-chip-type">🏷️ Label 1</span>
                    <span className="recap-chip-name">first</span>
                  </div>

                  <div className="recap-arrow-track" aria-hidden="true">
                    <span className="recap-arrow-glyph">───➔</span>
                  </div>

                  <div className="recap-notebook-center">
                    <div className="recap-book-badge">
                      <span className="recap-book-icon" aria-hidden="true">📖</span>
                      <span className="recap-book-name">The Same Notebook</span>
                    </div>
                    <div className="recap-note-stamp">
                      <span className="stamp-icon" aria-hidden="true">✍️</span>
                      <span className="stamp-text">"Observed living specimens"</span>
                    </div>
                    <span className="recap-book-status">✦ Modified in place ✦</span>
                  </div>

                  <div className="recap-arrow-track" aria-hidden="true">
                    <span className="recap-arrow-glyph">⬅───</span>
                  </div>

                  <div className="recap-tag-node">
                    <span className="recap-chip-type">🏷️ Label 2</span>
                    <span className="recap-chip-name">second</span>
                  </div>
                </div>
                <p className="recap-caption-note">
                  Both names refer to 1 notebook. Changing it changes what both names see.
                </p>
              </div>

              {/* Step 8: Continue to Next Demonstration */}
              <div className="explanation-action-row">
                <button
                  type="button"
                  className="explanation-continue-btn"
                  onClick={handleProceedToNext}
                  disabled={isAdvancing}
                  aria-label="Continue Exploring to the next demonstration"
                >
                  <span className="cta-radiant-glow" aria-hidden="true" />
                  <span className="cta-label">Continue Exploring →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotebookMutationScene;
