import React, { useState, useMemo } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import '../../styles/movingNameTag.css';

interface Props {
  learnerName?: string;
  explorerProfile?: ExplorerProfile;
  onProceed: () => void;
  onBack: () => void;
}

type SceneView = 'demonstration' | 'concept_reveal';

interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

export const MovingNameTagScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  const [viewMode, setViewMode] = useState<SceneView>('demonstration');

  // Animation states for Name Tag 'a'
  // 'red' = attached to red notebook; 'moving' = in-flight along glowing trail; 'blue' = attached to blue notebook
  const [tagPosition, setTagPosition] = useState<'red' | 'moving' | 'blue'>('blue');
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  // Prediction states
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);

  // Ambient museum particles
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: 12 + Math.random() * 76,
      top: 10 + Math.random() * 80,
      size: 2.5 + Math.random() * 3.5,
      duration: 5.5 + Math.random() * 6.5,
      delay: Math.random() * 4,
      opacity: 0.25 + Math.random() * 0.55,
    }));
  }, []);

  // Determine explorer transparent avatar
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

  const isCorrect = selectedOption === 'B';

  // Trigger smooth detachment and movement of tag 'a'
  const handleTriggerMove = (target: 'red' | 'blue') => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTagPosition('moving');

    setTimeout(() => {
      setTagPosition(target);
      setIsAnimating(false);
    }, 1800);
  };

  const handleSubmitPrediction = () => {
    if (!selectedOption) return;
    setHasSubmitted(true);
  };

  const handleTryAgain = () => {
    setHasSubmitted(false);
    setSelectedOption(null);
  };

  const handleOpenConceptReveal = () => {
    setViewMode('concept_reveal');
  };

  const handleStepBack = () => {
    if (viewMode === 'concept_reveal') {
      setViewMode('demonstration');
    } else {
      onBack();
    }
  };

  const handleFinalProceed = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    setTimeout(() => {
      onProceed();
    }, 450);
  };

  // ══════════════════════════════════════════════════════════════════════════
  // STAGE 2 — SEPARATE FULL-SCREEN CONCEPT REVEAL
  // Strictly separates the visual demonstration from conceptual explanation
  // ══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'concept_reveal') {
    return (
      <div
        className={`story-stage-viewport moving-concept-viewport ${
          isAdvancing ? 'scene-transitioning-out' : ''
        }`}
        role="region"
        aria-label="Full-Screen Concept: Only the Name Tag Moved!"
      >
        <div className="moving-concept-scroller">
          <div className="moving-concept-canvas">
            {/* Museum Header Badge */}
            <div className="concept-badge-row">
              <span className="concept-museum-pill">
                <span className="pill-star">✦</span>
                THE REASSIGNMENT CHAMBER · DISCOVERY
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="concept-hero-title">
              Only the Name Tag Moved!
            </h1>

            {/* Everyday Language Explanation Card */}
            <div className="concept-everyday-card">
              <p className="everyday-text">
                The original notebook stayed exactly where it was. We simply moved one name tag so it now identifies a different notebook.
              </p>
            </div>

            {/* Prominent Discovery Callout */}
            <div className="concept-discovery-callout" role="note">
              <div className="callout-sparkle-icon" aria-hidden="true">💡</div>
              <p className="callout-discovery-text">
                Moving a name tag changes what the name refers to, without altering the original object.
              </p>
            </div>

            {/* Reveal Python Term: REASSIGNMENT */}
            <div className="concept-term-card">
              <div className="term-pill-header">
                <span className="term-pill-tag">PYTHON CORE CONCEPT</span>
              </div>
              <h2 className="term-keyword-title">REASSIGNMENT</h2>
              <p className="term-main-definition">
                "Reassignment means making a variable name refer to a different object."
              </p>
              <ul className="term-bullet-list">
                <li>
                  When we assign a variable to a new value (like <code>a = [100, 200]</code>), Python does not erase or modify the old list.
                </li>
                <li>
                  Python simply takes the label <code>a</code> and attaches it to the new list.
                </li>
                <li>
                  Any other name still pointing to the original list (like <code>b</code>) remains completely unchanged.
                </li>
              </ul>
            </div>

            {/* Python Code Example */}
            <div className="concept-code-card">
              <div className="code-card-header">
                <span className="code-header-badge">PYTHON IN ACTION</span>
                <span className="code-header-sub">Observing Reassignment in Code</span>
              </div>
              <pre className="code-card-pre">
                <code>{`# 1. Both names start by pointing to the same red notebook
a = [10, 20]
b = a

# 2. Reassignment: move the name tag 'a' to a new blue notebook!
a = [100, 200]

# 3. What does 'b' show?
print(b)  # -> [10, 20]  (The red notebook is untouched!)
print(a)  # -> [100, 200] (The blue notebook)`}</code>
              </pre>
            </div>

            {/* Visual Memory Map */}
            <div className="concept-memory-map-card">
              <h3 className="memory-map-title">
                <span>🗺️</span> Memory Map: How Python Sees It
              </h3>
              <div className="memory-diagram-row">
                <div className="memory-state-col">
                  <span className="state-badge">1. Before Reassignment</span>
                  <div className="memory-graph-box">
                    <div className="names-stack">
                      <span className="tag-chip">a</span>
                      <span className="tag-chip">b</span>
                    </div>
                    <div className="pointer-arrow">──►</div>
                    <div className="memory-obj red-obj">
                      <span className="obj-label">Red Notebook (List)</span>
                      <span className="obj-data">[10, 20]</span>
                    </div>
                  </div>
                </div>

                <div className="memory-state-divider">➔</div>

                <div className="memory-state-col">
                  <span className="state-badge state-badge-active">2. After Reassigning 'a'</span>
                  <div className="memory-graph-box split-graph">
                    <div className="graph-link">
                      <span className="tag-chip">b</span>
                      <span className="pointer-arrow">──►</span>
                      <div className="memory-obj red-obj">
                        <span className="obj-label">Red Notebook</span>
                        <span className="obj-data">[10, 20] (Still here!)</span>
                      </div>
                    </div>
                    <div className="graph-link">
                      <span className="tag-chip tag-chip-blue">a</span>
                      <span className="pointer-arrow">──►</span>
                      <div className="memory-obj blue-obj">
                        <span className="obj-label">Blue Notebook (New)</span>
                        <span className="obj-data">[100, 200]</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Takeaway Card */}
            <div className="concept-takeaway-card">
              <div className="takeaway-header">
                <span className="takeaway-icon">✦</span>
                <span className="takeaway-badge">KEY TAKEAWAY</span>
              </div>
              <p className="takeaway-body">
                Reassigning a name only changes what that specific name points to. It does not move, change, or destroy the original object!
              </p>
            </div>

            {/* Bottom Actions Row (Spaced, never overlapping) */}
            <div className="concept-reveal-bottom-bar">
              <button
                type="button"
                className="museum-nav-btn concept-btn-return"
                onClick={handleStepBack}
              >
                <span className="nav-btn-arrow">←</span>
                <span>Return to Demonstration</span>
              </button>
              <button
                type="button"
                className="museum-nav-btn concept-btn-continue"
                onClick={handleFinalProceed}
              >
                <span>Continue to Discovery Board</span>
                <span className="nav-btn-arrow">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // STAGE 1 — VISUAL DEMONSTRATION & LEARNER PREDICTION
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className={`story-stage-viewport moving-tag-viewport ${
        isAdvancing ? 'scene-transitioning-out' : ''
      }`}
      role="region"
      aria-label="Scene: The Moving Name Tag"
    >
      {/* ── Background Layer with Museum Atmosphere ── */}
      <div className="moving-bg-wrapper">
        <img
          src="/images/scene12-moving-nametag.jpg"
          alt="Two ornate notebooks on pedestals with a glowing violet arch showing name tag a moving to the blue notebook"
          className="moving-bg-image"
          draggable={false}
        />
        <div className="moving-lighting-grade" aria-hidden="true" />
      </div>

      {/* ── Floating Golden Particles ── */}
      <div className="moving-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="moving-particle"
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

      {/* ── Visual Overlays over the Two Pedestals & Glowing Trail ── */}
      <div className="pedestals-interactive-stage" aria-hidden="true">
        {/* Left Pedestal Overlay (Burgundy/Red Notebook) */}
        <div className="pedestal-marker marker-red-book">
          <div className="specimen-capsule capsule-red">
            <span className="specimen-pill">Original Notebook (Red)</span>
            <div className="pedestal-tags-row">
              {/* Tag 'b' remains securely attached at all times */}
              <span className="museum-parchment-tag tag-fixed-b">b</span>

              {/* Tag 'a' when attached to the red notebook */}
              {tagPosition === 'red' && (
                <span className="museum-parchment-tag tag-origin-a">a</span>
              )}
            </div>
          </div>
        </div>

        {/* Animated Moving Name Tag 'a' In-Flight */}
        {tagPosition === 'moving' && (
          <div className="moving-tag-in-flight">
            <span className="museum-parchment-tag tag-hero-a">a</span>
            <span className="tag-sparkle-trail" />
          </div>
        )}

        {/* Right Pedestal Overlay (Blue Notebook) */}
        <div className="pedestal-marker marker-blue-book">
          <div className="specimen-capsule capsule-blue">
            <span className="specimen-pill">Second Notebook (Blue)</span>
            {tagPosition === 'blue' && (
              <div className="pedestal-tags-row">
                <span className="museum-parchment-tag tag-arrived-a">a</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Characters Staging (Bottom-Left) ── */}
      <div className="moving-characters-stage" aria-label="Mira and Explorer observing the exhibit">
        <div className="moving-mira-wrap">
          <img
            src="/characters/mira_full_guide.png"
            alt="Mira the museum guide"
            className="moving-mira-art"
            draggable={false}
          />
        </div>
        <div className="moving-explorer-wrap">
          <img
            src={explorerImage}
            alt={`${displayName} the explorer observing`}
            className="moving-explorer-art"
            draggable={false}
          />
        </div>
      </div>

      {/* ── Bottom-Left Navigation: Previous Button ── */}
      <button
        type="button"
        className="museum-nav-btn nav-btn-prev"
        onClick={handleStepBack}
        disabled={isAdvancing}
        aria-label="Return to previous screen"
      >
        <span className="nav-btn-arrow">←</span>
        <span>Previous</span>
      </button>

      {/* ── Floating Right Dialogue & Prediction Card ── */}
      <aside
        className="moving-dialogue-card"
        role="region"
        aria-label="Exhibit Dialogue and Prediction Investigation"
      >
        {/* Speaker Header */}
        <div className="card-top-row">
          <div className="card-speaker-block">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="card-speaker-avatar"
            />
            <div>
              <h2 className="card-speaker-name">Mira</h2>
              <span className="card-speaker-role">MUSEUM GUIDE · THE REASSIGNMENT CHAMBER</span>
            </div>
          </div>
          <span className="card-chapter-pill">Investigation</span>
        </div>

        {/* Mira's Dialogue */}
        <div className="dialogue-quote-box">
          <p className="dialogue-quote-text">
            "Look carefully, {displayName}! The name tag <strong>a</strong> has moved to another notebook. But what happened to the original notebook?"
          </p>
        </div>

        {/* Visual Animation Controller */}
        <div className="exhibit-control-strip">
          <span className="strip-label">Movement:</span>
          <button
            type="button"
            className="action-pill-btn"
            disabled={isAnimating}
            onClick={() => handleTriggerMove(tagPosition === 'blue' ? 'red' : 'blue')}
          >
            {isAnimating
              ? '✨ Moving Name Tag...'
              : tagPosition === 'blue'
              ? '↺ Move Tag \'a\' Back to Red'
              : '➔ Move Tag \'a\' to Blue'}
          </button>
        </div>

        {/* Learner Prediction Question */}
        <div className="prediction-question-box">
          <span className="prediction-badge">PREDICTION</span>
          <h3 className="prediction-prompt">
            When the name tag a moves to the blue notebook, what happens to the original red notebook?
          </h3>

          <div className="answer-options-list" role="radiogroup">
            {/* Option A */}
            <button
              type="button"
              role="radio"
              aria-checked={selectedOption === 'A'}
              disabled={hasSubmitted && isCorrect}
              className={`answer-option-card ${
                selectedOption === 'A' ? 'option-selected' : ''
              } ${hasSubmitted && selectedOption === 'A' ? 'option-incorrect' : ''}`}
              onClick={() => {
                if (hasSubmitted && isCorrect) return;
                setSelectedOption('A');
                setHasSubmitted(false);
              }}
            >
              <span className="option-letter">A</span>
              <span className="option-text">
                The red notebook disappears.
              </span>
            </button>

            {/* Option B (Correct) */}
            <button
              type="button"
              role="radio"
              aria-checked={selectedOption === 'B'}
              disabled={hasSubmitted && isCorrect}
              className={`answer-option-card ${
                selectedOption === 'B' ? 'option-selected' : ''
              } ${hasSubmitted && selectedOption === 'B' ? 'option-correct' : ''}`}
              onClick={() => {
                if (hasSubmitted && isCorrect) return;
                setSelectedOption('B');
                setHasSubmitted(false);
              }}
            >
              <span className="option-letter">B</span>
              <span className="option-text">
                The red notebook stays where it is, and <strong>b</strong> still points to it.
              </span>
            </button>

            {/* Option C */}
            <button
              type="button"
              role="radio"
              aria-checked={selectedOption === 'C'}
              disabled={hasSubmitted && isCorrect}
              className={`answer-option-card ${
                selectedOption === 'C' ? 'option-selected' : ''
              } ${hasSubmitted && selectedOption === 'C' ? 'option-incorrect' : ''}`}
              onClick={() => {
                if (hasSubmitted && isCorrect) return;
                setSelectedOption('C');
                setHasSubmitted(false);
              }}
            >
              <span className="option-letter">C</span>
              <span className="option-text">
                The red notebook turns blue.
              </span>
            </button>
          </div>

          {/* Submit Button (Before submission) */}
          {!hasSubmitted && (
            <div className="card-actions-row">
              <button
                type="button"
                className={`museum-nav-btn nav-btn-primary full-width-btn ${
                  !selectedOption ? 'btn-disabled' : ''
                }`}
                disabled={!selectedOption}
                onClick={handleSubmitPrediction}
              >
                <span>Check Prediction</span>
                <span className="nav-btn-arrow">→</span>
              </button>
            </div>
          )}

          {/* Feedback & Actions After Submission */}
          {hasSubmitted && (
            <>
              {/* Correct Feedback (B) */}
              {isCorrect ? (
                <div className="feedback-card feedback-success" role="status">
                  <span className="feedback-sparkle">✦</span>
                  <div>
                    <strong className="feedback-title">Spot on!</strong>
                    <p className="feedback-message">
                      Exactly! The original red notebook is still there. The name tag <strong>b</strong> still identifies it.
                    </p>
                  </div>
                </div>
              ) : (
                /* Incorrect Feedback (A or C) */
                <div className="feedback-card feedback-hint" role="status">
                  <span className="feedback-sparkle">💡</span>
                  <div>
                    <strong className="feedback-title">Think carefully!</strong>
                    <p className="feedback-message">
                      Take another look. Did the original notebook actually move, or did only its name tag move?
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons based on answer */}
              <div className="card-actions-row">
                {isCorrect ? (
                  <button
                    type="button"
                    className="museum-nav-btn nav-btn-primary full-width-btn"
                    onClick={handleOpenConceptReveal}
                  >
                    <span>Discover What Happened</span>
                    <span className="nav-btn-arrow">→</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="museum-nav-btn nav-btn-secondary full-width-btn"
                    onClick={handleTryAgain}
                  >
                    <span>Try Another Prediction</span>
                    <span className="nav-btn-arrow">↺</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
