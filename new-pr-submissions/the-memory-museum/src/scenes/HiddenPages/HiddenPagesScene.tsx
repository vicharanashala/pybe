import React, { useState, useMemo, useEffect } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { resetPageScroll } from '../../lib/scrollUtils';
import '../../styles/hiddenPages.css';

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

const HIDDEN_PREDICTION_OPTIONS = [
  {
    letter: 'A' as const,
    label: 'The original inner card will stay unchanged.',
    isCorrect: false,
    explanation: 'A natural guess! But observe closely—did the photocopy duplicate the cards tucked inside?',
  },
  {
    letter: 'B' as const,
    label: 'The original inner card will show the change too.',
    isCorrect: true,
    explanation: 'The outer notebooks are separate, but the inner card is still shared!',
  },
];

export const HiddenPagesScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  const [viewMode, setViewMode] = useState<SceneViewMode>('visual_discovery');
  const [animPhase, setAnimPhase] = useState<number>(0);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<'A' | 'B' | null>(null);

  const selectedOption = useMemo(
    () => HIDDEN_PREDICTION_OPTIONS.find((o) => o.letter === selectedChoice) ?? null,
    [selectedChoice]
  );
  const isCorrect = selectedOption?.isCorrect ?? false;

  // Floating ambient golden particles in museum spotlight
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

  const handleChoiceSelect = (letter: 'A' | 'B') => {
    setSelectedChoice(letter);
    const opt = HIDDEN_PREDICTION_OPTIONS.find((o) => o.letter === letter);
    if (opt?.isCorrect && animPhase === 0) {
      setAnimPhase(1);
    }
  };

  useEffect(() => {
    if (animPhase === 1) {
      const timer = setTimeout(() => {
        setAnimPhase(2); // Append to copied[0], pulsing connection to original[0]
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [animPhase]);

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
        className={`story-stage-viewport hidden-reveal-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
        role="region"
        aria-label="Full-Screen Concept Reveal: A Copy Can Still Share What's Inside"
      >
        <div className="hidden-reveal-scroller">
          <div className="hidden-reveal-canvas">
            {/* Museum Archive Badge */}
            <div className="reveal-badge-row">
              <span className="reveal-museum-pill">
                <span className="pill-star">✦</span>
                ARCHIVE OF LIVING OBJECTS · DISCOVERY
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="reveal-hero-title">
              A Copy Can Still Share What's Inside
            </h1>

            {/* Everyday Explanation */}
            <div className="reveal-everyday-card">
              <p className="everyday-text">
                We made a separate main notebook, but the smaller notebooks inside are still shared. Changing an inner notebook through either main notebook affects both.
              </p>
            </div>

            {/* Prominent Discovery Highlight */}
            <div className="reveal-discovery-callout" role="note">
              <div className="callout-sparkle-icon" aria-hidden="true">💡</div>
              <p className="callout-discovery-text">
                A shallow copy separates the outer list, but nested mutable objects can remain shared.
              </p>
            </div>

            {/* Technical Term Reveal: SHALLOW COPYING */}
            <div className="reveal-term-card">
              <div className="term-pill-header">
                <span className="term-pill-tag">PYTHON TERM</span>
              </div>
              <h2 className="term-keyword-title">SHALLOW COPYING</h2>
              <p className="term-main-definition">
                &ldquo;A shallow copy constructs a new compound object and then inserts references into it to the objects found in the original.&rdquo;
              </p>
              <div className="term-distinction-grid">
                <div className="distinction-item">
                  <span className="distinction-badge outer-badge">OUTER LISTS</span>
                  <span className="distinction-desc">Completely separate lists in memory.</span>
                </div>
                <div className="distinction-item">
                  <span className="distinction-badge inner-badge">INNER LISTS</span>
                  <span className="distinction-desc">Shared references pointing to the same objects.</span>
                </div>
                <div className="distinction-item">
                  <span className="distinction-badge change-badge">CHANGING INNER</span>
                  <span className="distinction-desc">Modifications appear through both outer lists.</span>
                </div>
              </div>
            </div>

            {/* STAGE 5 — Python Connection: Code & Output */}
            <div className="reveal-python-dual-grid">
              {/* Left Column: Code & Output */}
              <div className="code-learning-card">
                <div className="panel-header-strip">
                  <span className="strip-title">PYTHON CODE EXAMPLE</span>
                </div>

                <div className="code-display-box">
                  <pre className="code-font">
                    <code>
                      <span className="c-line"><span className="c-var">original</span> = [[<span className="c-num">1</span>, <span className="c-num">2</span>], [<span className="c-num">3</span>, <span className="c-num">4</span>]]</span>
                      <span className="c-line"><span className="c-var">copied</span> = <span className="c-var">original</span>.<span className="c-func">copy</span>()</span>
                      <span className="c-line c-blank" />
                      <span className="c-line"><span className="c-var">copied</span>[<span className="c-num">0</span>].<span className="c-func">append</span>(<span className="c-num">99</span>)</span>
                      <span className="c-line c-blank" />
                      <span className="c-line"><span className="c-builtin">print</span>(<span className="c-var">original</span>)</span>
                      <span className="c-line"><span className="c-builtin">print</span>(<span className="c-var">copied</span>)</span>
                    </code>
                  </pre>
                </div>

                <div className="output-display-box">
                  <span className="output-box-title">OUTPUT</span>
                  <pre className="output-font">
                    <code>
                      <span className="out-row">[[1, 2, 99], [3, 4]]</span>
                      <span className="out-row">[[1, 2, 99], [3, 4]]</span>
                    </code>
                  </pre>
                </div>
              </div>

              {/* Right Column: Memory Map Diagram */}
              <div className="memory-map-card">
                <div className="panel-header-strip">
                  <span className="strip-title">MEMORY MAP</span>
                </div>

                <div className="nested-memory-map-stage" aria-label="Memory diagram showing two outer lists pointing to the same nested lists">
                  {/* Outer List A (original) */}
                  <div className="map-branch-row">
                    <div className="map-name-tag tag-orig">
                      <span className="tag-icon">🏷️</span>
                      <span className="tag-txt">original</span>
                    </div>
                    <span className="map-pointer-arrow">─────►</span>
                    <div className="map-outer-box box-a">
                      <span className="outer-box-title">Outer List (original)</span>
                      <div className="outer-box-slots">
                        <span className="slot-item"><span>[0]</span> ──►</span>
                        <span className="slot-item"><span>[1]</span> ──►</span>
                      </div>
                    </div>
                  </div>

                  {/* Shared Inner Objects in Center with explicit connecting arrows */}
                  <div className="map-shared-inner-cluster">
                    {/* Inner List 1 (Modified) */}
                    <div className="shared-inner-item item-modified">
                      <div className="inner-label-chip">SHARED INNER LIST [0]</div>
                      <div className="inner-val-text">
                        [1, 2, <span className="highlight-new-val">99</span>]
                      </div>
                      <span className="inner-status-note">✦ Both point here ✦</span>
                    </div>

                    {/* Inner List 2 (Unmodified) */}
                    <div className="shared-inner-item item-unmodified">
                      <div className="inner-label-chip">SHARED INNER LIST [1]</div>
                      <div className="inner-val-text">[3, 4]</div>
                      <span className="inner-status-note">✦ Both point here ✦</span>
                    </div>
                  </div>

                  {/* Outer List B (copied) */}
                  <div className="map-branch-row">
                    <div className="map-name-tag tag-copy">
                      <span className="tag-icon">🏷️</span>
                      <span className="tag-txt">copied</span>
                    </div>
                    <span className="map-pointer-arrow">─────►</span>
                    <div className="map-outer-box box-b">
                      <span className="outer-box-title">Outer List (copied)</span>
                      <div className="outer-box-slots">
                        <span className="slot-item"><span>[0]</span> ──►</span>
                        <span className="slot-item"><span>[1]</span> ──►</span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="memory-caption-text">
                  &ldquo;original and copied are separate outer lists, but both point to the exact same inner lists [1, 2, 99] and [3, 4].&rdquo;
                </p>
              </div>
            </div>

            {/* STAGE 7 — Quick Takeaway */}
            <div className="reveal-takeaway-banner">
              <span className="takeaway-icon">✨</span>
              <p className="takeaway-text">
                &ldquo;A shallow copy separates the outer list, but nested mutable objects can remain shared.&rdquo;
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
                aria-label="Continue Investigation to the next mystery"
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
  // Two separate open notebooks with a glowing connection between their inner cards
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className={`story-stage-viewport hidden-scene-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
      role="region"
      aria-label="Scene: The Hidden Connection"
    >
      {/* ── Background Layer: Two Open Exhibit Notebooks with Glowing Connection ── */}
      <div className="hidden-bg-wrapper">
        <img
          src="/images/nested-notebooks-shallow-copy.jpg"
          alt="Two separate open ornate notebooks on purple velvet table with a glowing lavender connection between their inner pages"
          className="hidden-bg-image"
          draggable={false}
        />
        <div className="hidden-lighting-grade" aria-hidden="true" />
        <div className="hidden-sunlight-beam" aria-hidden="true" />

        {/* ── Interactive Overlays on the Two Open Notebooks ── */}
        <div className="hidden-exhibit-overlays" aria-hidden="true">
          {/* Left Notebook: Original */}
          <div className="nested-notebook-overlay book-left">
            <div className="nested-label-pill label-original">
              <span className="pill-icon">📖</span>
              <span className="pill-text">Original</span>
            </div>

            <div className="nested-page-display">
              <div className="nested-page-header">
                <span className="page-glyph">🌿</span>
                <span className="page-title">OUTER LIST A</span>
              </div>
              <div className="nested-list-expression">
                <span className="bracket-sym">[</span>
                <span className={`inner-chip-card ${animPhase >= 2 ? 'inner-pulsing' : ''}`}>
                  <span>[1, 2</span>
                  {animPhase >= 2 && <span className="nested-new-val">, 99</span>}
                  <span>]</span>
                </span>
                <span className="comma-sym">,</span>
                <span className="inner-chip-card chip-unmod">[3, 4]</span>
                <span className="bracket-sym">]</span>
              </div>
            </div>
          </div>

          {/* Glowing Lavender Connection Arc linking the inner cards */}
          <div className={`inner-cards-connection-beam ${animPhase >= 2 ? 'beam-supercharged' : ''}`}>
            <svg className="connection-beam-svg" viewBox="0 0 500 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="lavenderBeamGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#C6A5E8" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#C6A5E8" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <path
                d="M 50 100 Q 250 40 450 100"
                className="beam-curved-path"
              />
            </svg>
            <div className="beam-status-pill">
              <span className="pill-dot">✦</span>
              <span>Glowing inner connection</span>
            </div>
          </div>

          {/* Right Notebook: Photocopy */}
          <div className="nested-notebook-overlay book-right">
            <div className="nested-label-pill label-photocopy">
              <span className="pill-icon">⚡</span>
              <span className="pill-text">Photocopy</span>
            </div>

            <div className="nested-page-display">
              <div className="nested-page-header">
                <span className="page-glyph">⚡</span>
                <span className="page-title">OUTER LIST B</span>
              </div>
              <div className="nested-list-expression">
                <span className="bracket-sym">[</span>
                <span className={`inner-chip-card ${animPhase >= 2 ? 'inner-pulsing' : ''}`}>
                  <span>[1, 2</span>
                  {animPhase >= 2 && <span className="nested-new-val">, 99</span>}
                  <span>]</span>
                </span>
                <span className="comma-sym">,</span>
                <span className="inner-chip-card chip-unmod">[3, 4]</span>
                <span className="bracket-sym">]</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Ambient Floating Particles ── */}
      <div className="hidden-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="hidden-particle"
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
        className="hidden-explorer-stage"
        aria-label={`${displayName} the explorer observing the two connected notebooks`}
      >
        <div className="character-contact-shadow" aria-hidden="true" />
        <img
          src={explorerImage}
          alt={`${displayName} the explorer`}
          className="hidden-explorer-art"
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

      {/* ── Bottom-Right Navigation: Discover the Hidden Connection CTA ── */}
      {isCorrect && (
        <button
          type="button"
          className="museum-nav-btn nav-btn-next nav-btn-active"
          onClick={handleOpenConceptReveal}
          disabled={isAdvancing}
          aria-label="Discover the hidden connection"
        >
          <span className="nav-btn-text">Discover the Hidden Connection</span>
          <span className="nav-btn-arrow">→</span>
        </button>
      )}

      {/* ── Mira's Clean, Uncrowded Dialogue Card (Right-Hand Side) ── */}
      <aside
        className="hidden-dialogue-panel"
        aria-label="Mira's observation and dialogue"
      >
        {/* Double Delicate Lavender & Pearl Border */}
        <div className="hidden-frame-border" aria-hidden="true">
          <span className="hidden-frame-corner c-tl" />
          <span className="hidden-frame-corner c-tr" />
          <span className="hidden-frame-corner c-bl" />
          <span className="hidden-frame-corner c-br" />
        </div>

        <div className="hidden-panel-content">
          {/* Header: Mira Speaker Row */}
          <div className="hidden-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="hidden-speaker-avatar"
            />
            <div className="hidden-speaker-meta">
              <h2 className="hidden-speaker-name">Mira</h2>
              <span className="hidden-speaker-role">MUSEUM GUIDE · THE HIDDEN CONNECTION</span>
            </div>
          </div>

          {/* Mira's Introduction Dialogue */}
          <div className="hidden-dialogue-flow">
            <p className="dialogue-line">
              &ldquo;Our notebook contains smaller notebooks inside it. If we photocopy the main notebook, will those smaller notebooks become completely separate too?&rdquo;
            </p>
          </div>

          {/* Observation Section */}
          <div className="hidden-prediction-section" role="region" aria-label="Interactive Observation">
            <h3 className="hidden-question-heading">
              If we add 99 to the inner card of the copy, what will happen to the original?
            </h3>

            {/* Two-Option Prediction Format */}
            <div className="hidden-choices-group" role="radiogroup" aria-label="Prediction options">
              {HIDDEN_PREDICTION_OPTIONS.map((opt) => {
                const isSelected = selectedChoice === opt.letter;
                return (
                  <button
                    key={opt.letter}
                    type="button"
                    className={`hidden-choice-btn ${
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
                className={`hidden-feedback ${isCorrect ? 'feedback-success' : 'feedback-try-again'}`}
                role="status"
                style={{ marginTop: '10px' }}
              >
                <div className="feedback-header">
                  <span className="feedback-icon" aria-hidden="true">
                    {isCorrect ? '✨' : '🔎'}
                  </span>
                  <strong>{isCorrect ? 'Brilliant intuition!' : 'Take another look!'}</strong>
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

export default HiddenPagesScene;
