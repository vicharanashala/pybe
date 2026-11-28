import React, { useState, useMemo, useEffect } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { resetPageScroll } from '../../lib/scrollUtils';
import '../../styles/photocopyMystery.css';

interface Props {
  learnerName?: string;
  explorerProfile?: ExplorerProfile;
  onProceed: () => void;
  onBack: () => void;
}

type SceneViewMode = 'visual_discovery' | 'concept_reveal';

interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

const PHOTOCOPY_PREDICTION_OPTIONS = [
  {
    letter: 'A' as const,
    label: 'Two separate notebooks with their own pages.',
    isCorrect: true,
    explanation: 'A photocopy creates a brand-new, independent notebook in memory.',
  },
  {
    letter: 'B' as const,
    label: 'One notebook with two different labels.',
    isCorrect: false,
    explanation: 'Unlike adding a label, photocopying produces a fresh duplicate book.',
  },
];

export const PhotocopyMysteryScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  const [viewMode, setViewMode] = useState<SceneViewMode>('visual_discovery');
  const [isCopied, setIsCopied] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [animPhase, setAnimPhase] = useState<number>(0);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<'A' | 'B' | null>(null);

  const selectedOption = useMemo(
    () => PHOTOCOPY_PREDICTION_OPTIONS.find((o) => o.letter === selectedChoice) ?? null,
    [selectedChoice]
  );
  const isCorrect = selectedOption?.isCorrect ?? false;

  // Floating ambient golden particles in the museum light
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: 20 + Math.random() * 60,
      top: 15 + Math.random() * 60,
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

  // Handle photocopy creation
  const handleMakeCopy = () => {
    if (isScanning || isCopied) return;
    setIsScanning(true);
    setTimeout(() => {
      setIsCopied(true);
      setIsScanning(false);
      setAnimPhase(2);
    }, 1100);
  };

  const handleChoiceSelect = (letter: 'A' | 'B') => {
    setSelectedChoice(letter);
    const opt = PHOTOCOPY_PREDICTION_OPTIONS.find((o) => o.letter === letter);
    if (opt?.isCorrect && !isCopied && !isScanning) {
      handleMakeCopy();
    }
  };

  // Reset scroll whenever switching between exhibit and concept reveal
  useEffect(() => {
    resetPageScroll();
  }, [viewMode]);

  const handleOpenConceptReveal = () => {
    resetPageScroll();
    setViewMode('concept_reveal');
  };

  const handleBackToVisualDiscovery = () => {
    resetPageScroll();
    setViewMode('visual_discovery');
  };

  const handleFinalProceed = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    setTimeout(() => {
      onProceed();
    }, 450);
  };

  // ══════════════════════════════════════════════════════════════════════════
  // STAGE 2 — SEPARATE FULL-SCREEN CONCEPT REVEAL VIEW
  // Temporarily removes the notebook background, character overlays & side card
  // ══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'concept_reveal') {
    return (
      <div
        className={`story-stage-viewport photocopy-reveal-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
        role="region"
        aria-label="Full-Screen Concept Reveal: Two Notebooks, Two Separate Objects"
      >
        <div className="photocopy-reveal-scroller">
          <div className="photocopy-reveal-canvas">
            {/* Museum Archive Badge */}
            <div className="reveal-badge-row">
              <span className="reveal-museum-pill">
                <span className="pill-star">✦</span>
                ARCHIVE OF LIVING OBJECTS · DISCOVERY
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="reveal-hero-title">
              Two Notebooks, Two Separate Objects
            </h1>

            {/* Everyday Explanation */}
            <div className="reveal-everyday-card">
              <p className="everyday-text">
                When we make a photocopy, we get another notebook. The new notebook has its own pages. Writing in one notebook does not automatically change the other.
              </p>
            </div>

            {/* Discovery Highlight Callout */}
            <div className="reveal-discovery-callout" role="note">
              <div className="callout-sparkle-icon" aria-hidden="true">💡</div>
              <p className="callout-discovery-text">
                A separate copy can be changed without changing the original outer list.
              </p>
            </div>

            {/* Term Reveal: SHALLOW COPYING */}
            <div className="reveal-term-card">
              <div className="term-pill-header">
                <span className="term-pill-tag">PYTHON TERM</span>
              </div>
              <h2 className="term-keyword-title">SHALLOW COPYING</h2>
              <p className="term-main-definition">
                "Shallow copying creates a new outer collection. The original and the copy are separate outer lists, so adding or removing an item from one does not change the other."
              </p>
            </div>

            {/* STAGE FOUR — Python Connection: Code, Output & Memory Map */}
            <div className="reveal-python-dual-grid">
              {/* Left Column: Code & Output */}
              <div className="code-learning-card">
                <div className="panel-header-strip">
                  <span className="strip-title">PYTHON CODE EXAMPLE</span>
                </div>

                <div className="code-display-box">
                  <pre className="code-font">
                    <code>
                      <span className="c-line"><span className="c-var">first</span> = [<span className="c-num">10</span>, <span className="c-num">20</span>, <span className="c-num">30</span>]</span>
                      <span className="c-line"><span className="c-var">second</span> = <span className="c-var">first</span>.<span className="c-func">copy</span>()</span>
                      <span className="c-line c-blank" />
                      <span className="c-line"><span className="c-var">second</span>.<span className="c-func">append</span>(<span className="c-num">40</span>)</span>
                      <span className="c-line c-blank" />
                      <span className="c-line"><span className="c-builtin">print</span>(<span className="c-var">first</span>)</span>
                      <span className="c-line"><span className="c-builtin">print</span>(<span className="c-var">second</span>)</span>
                    </code>
                  </pre>
                </div>

                <div className="output-display-box">
                  <span className="output-box-title">OUTPUT</span>
                  <pre className="output-font">
                    <code>
                      <span className="out-row">[10, 20, 30]</span>
                      <span className="out-row">[10, 20, 30, 40]</span>
                    </code>
                  </pre>
                </div>
              </div>

              {/* Right Column: Memory Map with Two Separate Outer Lists */}
              <div className="memory-map-card">
                <div className="panel-header-strip">
                  <span className="strip-title">MEMORY MAP</span>
                </div>

                <div className="memory-diagram-stage" aria-label="Memory map diagram showing two separate lists">
                  {/* Row 1: first points to [10, 20, 30] */}
                  <div className="mem-track-row">
                    <div className="mem-tag-pill tag-first">
                      <span className="mem-tag-icon">🏷️</span>
                      <span className="mem-tag-code">first</span>
                    </div>

                    <div className="mem-arrow-track" aria-hidden="true">
                      <span className="arrow-line">──────►</span>
                    </div>

                    <div className="mem-list-obj-box">
                      <span className="obj-category-label">ORIGINAL LIST</span>
                      <span className="obj-value-text">[10, 20, 30]</span>
                    </div>
                  </div>

                  {/* Row 2: second points to [10, 20, 30, 40] */}
                  <div className="mem-track-row">
                    <div className="mem-tag-pill tag-second">
                      <span className="mem-tag-icon">🏷️</span>
                      <span className="mem-tag-code">second</span>
                    </div>

                    <div className="mem-arrow-track" aria-hidden="true">
                      <span className="arrow-line">──────►</span>
                    </div>

                    <div className="mem-list-obj-box copy-box-accent">
                      <span className="obj-category-label">SEPARATE COPIED LIST</span>
                      <span className="obj-value-text">
                        [10, 20, 30, <span className="highlight-new-val">40</span>]
                      </span>
                    </div>
                  </div>
                </div>

                <p className="memory-caption-text">
                  "Unlike the previous mystery, these names point to two different outer lists."
                </p>
              </div>
            </div>

            {/* Curiosity Teaser: Nested Objects */}
            <div className="reveal-nested-teaser-card" role="note">
              <div className="teaser-badge">
                <span className="teaser-star">🔍</span>
                <span>COMING NEXT IN THE MUSEUM</span>
              </div>
              <p className="teaser-text">
                "But wait! What if our notebook contains smaller notebooks inside it? Will making a photocopy separate everything inside too?"
              </p>
            </div>

            {/* Final Takeaway */}
            <div className="reveal-takeaway-banner">
              <span className="takeaway-icon">✨</span>
              <p className="takeaway-text">
                "One original. One separate copy. Changes to the outer list stay separate."
              </p>
            </div>

            {/* Footer Navigation */}
            <div className="reveal-footer-bar">
              <button
                type="button"
                className="reveal-nav-back-btn"
                onClick={handleBackToVisualDiscovery}
                aria-label="Return to visual notebook demonstration"
              >
                <span className="nav-arrow">←</span>
                <span>Visual Demonstration</span>
              </button>

              <button
                type="button"
                className="reveal-advance-cta-btn"
                onClick={handleFinalProceed}
                disabled={isAdvancing}
                aria-label="Continue Investigation to the next scene"
              >
                <span className="cta-radiant-glow" aria-hidden="true" />
                <span className="cta-label">Continue Investigation →</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // STAGE 1 — VISUAL DISCOVERY VIEW
  // Visual demonstration of Original vs Photocopy notebooks on the velvet table
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className={`story-stage-viewport photocopy-scene-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
      role="region"
      aria-label="Scene: The Photocopy Mystery"
    >
      {/* ── Background Layer: Two Ornate Leather Exhibit Notebooks ── */}
      <div className="photocopy-bg-wrapper">
        <img
          src="/images/photocopy-machine-notebooks.jpg"
          alt="Two ornate brown notebooks side-by-side on purple velvet museum table in grand lavender library"
          className="photocopy-bg-image"
          draggable={false}
        />
        <div className="photocopy-lighting-grade" aria-hidden="true" />
        <div className="photocopy-sunlight-beam" aria-hidden="true" />

        {/* Photocopying Beam Effect when copying */}
        {isScanning && (
          <div className="photocopy-scan-beam" aria-hidden="true">
            <div className="scan-line-laser" />
            <div className="scan-ambient-glow" />
          </div>
        )}

        {/* ── Interactive Overlays on the Two Notebooks ── */}
        <div className="photocopy-exhibit-overlays" aria-hidden="true">
          {/* Left Notebook: Original */}
          <div className="notebook-specimen-overlay specimen-left">
            <div className="notebook-label-badge label-original">
              <span className="badge-tag-icon">📖</span>
              <span className="badge-tag-text">Original</span>
            </div>

            <div className="specimen-content-card card-original">
              <div className="specimen-card-header">
                <span className="card-dot">✦</span>
                <span>ORIGINAL NOTEBOOK</span>
              </div>
              <div className="specimen-list-val">
                [10, 20, 30]
              </div>
            </div>
          </div>

          {/* Right Notebook: Photocopy (Appears with animation) */}
          <div className={`notebook-specimen-overlay specimen-right ${isCopied ? 'specimen-active' : 'specimen-ghost'}`}>
            <div className="notebook-label-badge label-photocopy">
              <span className="badge-tag-icon">⚡</span>
              <span className="badge-tag-text">Photocopy</span>
            </div>

            {isCopied && (
              <div className="specimen-content-card card-photocopy">
                <div className="specimen-card-header">
                  <span className="card-dot">✦</span>
                  <span>PHOTOCOPY NOTEBOOK</span>
                </div>
                <div className="specimen-list-val">
                  <span>[10, 20, 30</span>
                  {animPhase >= 2 && (
                    <span className="item-appended">, 40</span>
                  )}
                  <span>]</span>
                </div>
                {animPhase >= 2 && (
                  <div className="mutation-notice-chip">
                    <span>✦ Modified only here</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Ambient Floating Particles ── */}
      <div className="photocopy-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="photocopy-particle"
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
        className="photocopy-explorer-stage"
        aria-label={`${displayName} the explorer observing the two notebooks`}
      >
        <div className="character-contact-shadow" aria-hidden="true" />
        <img
          src={explorerImage}
          alt={`${displayName} the explorer`}
          className="photocopy-explorer-art"
          draggable={false}
        />
      </div>

      {/* ── Bottom-Left Navigation: Previous Button ── */}
      <button
        type="button"
        className="museum-nav-btn nav-btn-prev"
        onClick={onBack}
        disabled={isAdvancing}
        aria-label="Return to previous screen"
      >
        <span className="nav-btn-arrow">←</span>
        <span className="nav-btn-text">Previous</span>
      </button>

      {/* ── Bottom-Right Navigation: Discover What Happened CTA (Appears when demonstration done) ── */}
      {isCorrect && (
        <button
          type="button"
          className="museum-nav-btn nav-btn-next nav-btn-active"
          onClick={handleOpenConceptReveal}
          disabled={isAdvancing}
          aria-label="Discover what happened"
        >
          <span className="nav-btn-text">Discover What Happened</span>
          <span className="nav-btn-arrow">→</span>
        </button>
      )}

      {/* ── Mira's Clean, Uncrowded Dialogue & Observation Panel (Right-Hand Side) ── */}
      <aside
        className="photocopy-dialogue-panel"
        aria-label="Mira's dialogue and observation inquiry"
      >
        {/* Double Delicate Lavender & Pearl Border */}
        <div className="photocopy-frame-border" aria-hidden="true">
          <span className="photocopy-frame-corner c-tl" />
          <span className="photocopy-frame-corner c-tr" />
          <span className="photocopy-frame-corner c-bl" />
          <span className="photocopy-frame-corner c-br" />
        </div>

        <div className="photocopy-panel-content">
          {/* Header: Mira Speaker Row */}
          <div className="photocopy-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="photocopy-speaker-avatar"
            />
            <div className="photocopy-speaker-meta">
              <h2 className="photocopy-speaker-name">Mira</h2>
              <span className="photocopy-speaker-role">MUSEUM GUIDE · THE PHOTOCOPY MYSTERY</span>
            </div>
          </div>

          {/* Mira's Introduction Dialogue */}
          <div className="photocopy-dialogue-flow">
            <p className="dialogue-line">
              "Look! We have our original notebook. What if we make a photocopy of it? Will we have one notebook with two names, or two separate notebooks?"
            </p>
          </div>

          {/* Prediction Question Section */}
          <div className="photocopy-prediction-section" role="region" aria-label="Photocopy Prediction">
            <h3 className="photocopy-question-heading">
              When we photocopy this notebook, what will we have?
            </h3>

            {/* Two-Option Prediction Format */}
            <div className="photocopy-choices-group" role="radiogroup" aria-label="Prediction options">
              {PHOTOCOPY_PREDICTION_OPTIONS.map((opt) => {
                const isSelected = selectedChoice === opt.letter;
                return (
                  <button
                    key={opt.letter}
                    type="button"
                    className={`photocopy-choice-btn ${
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

            {/* Brief, Friendly Feedback after Selection */}
            {selectedOption && (
              <div
                className={`photocopy-feedback ${isCorrect ? 'feedback-success' : 'feedback-try-again'}`}
                role="status"
                style={{ marginTop: '10px' }}
              >
                <div className="feedback-header">
                  <span className="feedback-icon" aria-hidden="true">
                    {isCorrect ? '✨' : '🔎'}
                  </span>
                  <strong>{isCorrect ? 'Spot on!' : 'Take another look!'}</strong>
                </div>
                <p className="feedback-body">
                  {selectedOption.explanation}
                </p>
                {!isCorrect && (
                  <button
                    type="button"
                    className="feedback-retry-btn"
                    onClick={() => setSelectedChoice(null)}
                    style={{
                      marginTop: '6px',
                      background: 'transparent',
                      border: '1px solid #E07A5F',
                      color: '#7D2E24',
                      borderRadius: '6px',
                      padding: '3px 10px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ↺ Try again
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

export default PhotocopyMysteryScene;
