import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { resetPageScroll } from '../../lib/scrollUtils';
import '../../styles/sharedNotebook.css';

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

const SHARED_PREDICTION_OPTIONS = [
  {
    letter: 'A' as const,
    label: 'Yes, both name tags lead to the same notebook.',
    isCorrect: true,
    explanation: 'Both tags point to one notebook, so changes made through one appear for both.',
  },
  {
    letter: 'B' as const,
    label: 'No, each name tag keeps its own separate numbers.',
    isCorrect: false,
    explanation: 'Remember, both name tags are attached to the very same notebook on the table.',
  },
];

export const SharedNotebookScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  // View mode: Stage 1 (Visual Discovery) vs Stage 2 (Separate Full-Screen Concept Reveal)
  const [viewMode, setViewMode] = useState<SceneViewMode>('visual_discovery');
  const [animPhase, setAnimPhase] = useState<number>(0);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<'A' | 'B' | null>(null);
  const panelContentRef = useRef<HTMLDivElement | null>(null);

  // Automatically reset panel scroll when choice resets or view changes
  useEffect(() => {
    if (panelContentRef.current) {
      panelContentRef.current.scrollTop = 0;
    }
  }, [viewMode, selectedChoice === null]);

  const selectedOption = useMemo(
    () => SHARED_PREDICTION_OPTIONS.find((o) => o.letter === selectedChoice) ?? null,
    [selectedChoice]
  );
  const isCorrect = selectedOption?.isCorrect ?? false;

  // Background image preloading & loading status
  const [bgStatus, setBgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [currentBgSrc, setCurrentBgSrc] = useState<string>('/images/notebook-shared-writing.jpg');

  // Preload background image to prevent broken-image flashes and faded loading states
  useEffect(() => {
    let isMounted = true;
    const primarySrc = '/images/notebook-shared-writing.jpg';
    const fallbackSrc = '/images/scene7-notebook-shared-writing.jpg';

    const testImg = new Image();
    testImg.src = primarySrc;

    if (testImg.complete && testImg.naturalWidth > 0) {
      setBgStatus('loaded');
      return;
    }

    testImg.onload = () => {
      if (isMounted) {
        setBgStatus('loaded');
      }
    };

    testImg.onerror = () => {
      if (!isMounted) return;
      const fallbackImg = new Image();
      fallbackImg.src = fallbackSrc;
      fallbackImg.onload = () => {
        if (isMounted) {
          setCurrentBgSrc(fallbackSrc);
          setBgStatus('loaded');
        }
      };
      fallbackImg.onerror = () => {
        if (isMounted) {
          setBgStatus('error');
        }
      };
    };

    // Failsafe timer (600ms): guarantees the scene never stays faded or stuck in loading
    const failsafe = setTimeout(() => {
      if (isMounted) {
        setBgStatus((prev) => (prev === 'loading' ? 'loaded' : prev));
      }
    }, 600);

    return () => {
      isMounted = false;
      testImg.onload = null;
      testImg.onerror = null;
      clearTimeout(failsafe);
    };
  }, []);

  // Floating ambient golden particles in the museum sunlight
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: 28 + Math.random() * 46,
      top: 15 + Math.random() * 62,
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

  // Trigger demonstration when correct answer is selected
  const handleChoiceSelect = (letter: 'A' | 'B') => {
    setSelectedChoice(letter);
    const opt = SHARED_PREDICTION_OPTIONS.find((o) => o.letter === letter);
    if (opt?.isCorrect && animPhase === 0) {
      setAnimPhase(1);
    }
  };

  useEffect(() => {
    if (animPhase === 1) {
      const timer1 = setTimeout(() => {
        setAnimPhase(2); // Show 40 being appended
      }, 700);
      return () => clearTimeout(timer1);
    } else if (animPhase === 2) {
      const timer2 = setTimeout(() => {
        setAnimPhase(3); // Highlight first label & show connection
      }, 900);
      return () => clearTimeout(timer2);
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
  // STAGE 2 — FULL-SCREEN CONCEPT REVEAL (SEPARATE VIEW)
  // Temporarily removes the notebook background, character overlays, and side card.
  // ══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'concept_reveal') {
    return (
      <div
        className={`story-stage-viewport concept-reveal-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
        role="region"
        aria-label="Full-Screen Concept Reveal: One Notebook, Two Names"
      >
        <div className="concept-reveal-scroller">
          <div className="concept-reveal-canvas">
            {/* Museum Archive Tag */}
            <div className="concept-badge-row">
              <span className="concept-museum-pill">
                <span className="pill-star">✦</span>
                ARCHIVE OF LIVING OBJECTS · DISCOVERY
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="concept-hero-title">One Notebook, Two Names</h1>

            {/* Everyday Explanation */}
            <div className="concept-everyday-card">
              <p className="everyday-text">
                Imagine two friends looking at the same notebook. One friend writes something new inside it. Because they are both looking at the exact same notebook, both friends see the updated writing immediately.
              </p>
            </div>

            {/* Prominent Callout: Important Discovery */}
            <div className="concept-discovery-callout" role="note">
              <div className="callout-sparkle-icon" aria-hidden="true">💡</div>
              <p className="callout-discovery-text">
                Multiple names can refer to the exact same object in memory.
              </p>
            </div>

            {/* Reveal Python Term: ALIASING */}
            <div className="concept-term-card">
              <div className="term-pill-header">
                <span className="term-pill-tag">PYTHON TERM</span>
              </div>
              <h2 className="term-keyword-title">ALIASING</h2>
              <p className="term-main-definition">
                &ldquo;Aliasing occurs when multiple names refer to the exact same object in memory.&rdquo;
              </p>
              <ul className="term-bullet-list">
                <li>
                  Writing <code>second = first</code> does not create a new list or make a copy.
                </li>
                <li>Instead, it gives the existing list an additional name &mdash; an alias.</li>
                <li>
                  Because both names point to one shared list, any change made through one name is visible through the other.
                </li>
              </ul>
            </div>

            {/* STAGE 3 — Python Connection: Code, Output & Memory Map */}
            <div className="concept-python-dual-grid">
              {/* Left Column: Code & Output */}
              <div className="code-learning-card">
                <div className="panel-header-strip">
                  <span className="strip-title">PYTHON CODE EXAMPLE</span>
                </div>

                <div className="code-display-box">
                  <pre className="code-font">
                    <code>
                      <span className="c-line"><span className="c-var">first</span> = [<span className="c-num">10</span>, <span className="c-num">20</span>, <span className="c-num">30</span>]</span>
                      <span className="c-line"><span className="c-var">second</span> = <span className="c-var">first</span></span>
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
                      <span className="out-row">[10, 20, 30, 40]</span>
                      <span className="out-row">[10, 20, 30, 40]</span>
                    </code>
                  </pre>
                </div>
              </div>

              {/* Right Column: Memory Map */}
              <div className="memory-map-card">
                <div className="panel-header-strip">
                  <span className="strip-title">MEMORY MAP</span>
                </div>

                <div className="memory-diagram-stage" aria-label="Memory map diagram showing first and second pointing to one list">
                  {/* Label: first */}
                  <div className="mem-tag-pill tag-first">
                    <span className="mem-tag-icon">🏷️</span>
                    <span className="mem-tag-code">first</span>
                  </div>

                  {/* Animated SVG Convergence Lines */}
                  <svg className="memory-arrows-svg" viewBox="0 0 160 210" aria-hidden="true">
                    {/* Top Arrow: first -> shared list */}
                    <path
                      d="M 12 35 L 80 35 L 80 84"
                      className="arrow-path path-top-anim"
                    />
                    <polygon points="76,82 80,92 84,82" className="arrow-head" />

                    {/* Bottom Arrow: second -> shared list */}
                    <path
                      d="M 12 175 L 80 175 L 80 126"
                      className="arrow-path path-bottom-anim"
                    />
                    <polygon points="76,128 80,118 84,128" className="arrow-head" />
                  </svg>

                  {/* Central Shared Object */}
                  <div className="shared-list-object">
                    <div className="object-label">SHARED LIST OBJECT IN MEMORY</div>
                    <div className="object-value">
                      [10, 20, 30, <span className="highlight-new-val">40</span>]
                    </div>
                  </div>

                  {/* Label: second */}
                  <div className="mem-tag-pill tag-second">
                    <span className="mem-tag-icon">🏷️</span>
                    <span className="mem-tag-code">second</span>
                  </div>
                </div>

                <p className="memory-caption-text">
                  &ldquo;Both names point to the same list in memory. second is an alias for first.&rdquo;
                </p>
              </div>
            </div>

            {/* STAGE 4 — Key Takeaway Banner */}
            <div className="concept-takeaway-banner">
              <span className="takeaway-icon">✨</span>
              <p className="takeaway-text">
                &ldquo;Two names. One object. When multiple names refer to the same object, Python calls it Aliasing.&rdquo;
              </p>
            </div>

            {/* Footer Navigation */}
            <div className="concept-reveal-footer">
              <button
                type="button"
                className="concept-nav-back-btn"
                onClick={handleBackToVisualDiscovery}
                aria-label="Return to visual notebook demonstration"
              >
                <span className="nav-arrow">←</span>
                <span>Visual Demonstration</span>
              </button>

              <button
                type="button"
                className="concept-advance-cta-btn"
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
  // Focus on the open notebook demonstration, prediction question, and feedback
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className={`story-stage-viewport shared-scene-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
      role="region"
      aria-label="Stage 1: Visual Discovery — Shared Notebook Demonstration"
    >
      {/* ── Background Layer: Open Antique Exhibit Notebook ── */}
      <div className={`shared-bg-wrapper ${bgStatus === 'error' ? 'bg-fallback-active' : ''}`}>
        {bgStatus !== 'error' ? (
          <img
            src={currentBgSrc}
            alt=""
            role="presentation"
            aria-hidden="true"
            className={`shared-bg-image ${bgStatus === 'loaded' ? 'bg-image-visible' : 'bg-image-hidden'}`}
            draggable={false}
            onLoad={() => setBgStatus('loaded')}
            onError={() => {
              if (currentBgSrc !== '/images/scene7-notebook-shared-writing.jpg') {
                setCurrentBgSrc('/images/scene7-notebook-shared-writing.jpg');
              } else {
                setBgStatus('error');
              }
            }}
          />
        ) : (
          /* Lavender & Pearl museum background fallback */
          <div className="shared-bg-fallback" aria-hidden="true">
            <div className="fallback-pedestal-light" />
            <div className="fallback-museum-velvet" />
          </div>
        )}

        <div className={`shared-lighting-grade ${bgStatus === 'loaded' ? 'lighting-active' : ''}`} aria-hidden="true" />
        <div className={`shared-sunlight-beam ${bgStatus === 'loaded' ? 'lighting-active' : ''}`} aria-hidden="true" />
        <div className={`open-pages-glow ${bgStatus === 'loaded' ? 'lighting-active' : ''}`} aria-hidden="true" />

        {/* Scene Transition & Loading Veil */}
        <div
          className={`shared-loading-veil ${bgStatus !== 'loading' ? 'veil-dismissed' : ''}`}
          aria-hidden="true"
        />

        {/* ── Notebook Live Interactive Page Elements ── */}
        <div className="shared-notebook-overlay" aria-hidden="true">
          {/* Tag 'first' highlight aura on left page */}
          <div
            className={`shared-tag-aura tag-aura-first ${
              animPhase >= 3 ? 'aura-highlight-active' : ''
            }`}
          >
            <span className="aura-tag-chip">first</span>
          </div>

          {/* Tag 'second' highlight aura on left page */}
          <div
            className={`shared-tag-aura tag-aura-second ${
              animPhase >= 1 ? 'aura-highlight-active' : ''
            }`}
          >
            <span className="aura-tag-chip">second</span>
          </div>

          {/* Notebook Page Contents Overlay on Right Page */}
          <div className="shared-page-content-box">
            <div className="page-header-decor">
              <span className="decor-quill">✍️</span>
              <span className="decor-label">EXHIBIT SPECIMEN</span>
            </div>

            <div className="page-list-display">
              <span className="list-bracket">[</span>
              <span className="list-item">10</span>
              <span className="list-comma">,</span>
              <span className="list-item">20</span>
              <span className="list-comma">,</span>
              <span className="list-item">30</span>
              {animPhase >= 2 && (
                <>
                  <span className="list-comma comma-new">,</span>
                  <span className="list-item item-appended">40</span>
                </>
              )}
              <span className="list-bracket">]</span>
            </div>

            {animPhase >= 2 && (
              <div className="page-mutation-pill">
                <span className="pill-star">✦</span>
                <span>Added via second label • Notebook updated in place</span>
              </div>
            )}
          </div>

          {/* Dynamic SVG Connection Beams showing both labels connect to updated contents */}
          {animPhase >= 3 && (
            <div className="shared-connection-arcs" aria-hidden="true">
              <svg className="connection-svg" viewBox="0 0 600 400" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="sharedBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C6A5E8" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#E5BD70" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#8052AD" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                <path
                  d="M 125 180 C 220 160, 270 215, 370 220"
                  className="connection-path-glow path-top"
                />
                <path
                  d="M 140 280 C 230 290, 280 235, 370 235"
                  className="connection-path-glow path-bottom"
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* ── Ambient Floating Golden Particles in the Sunlight ── */}
      <div className="shared-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="shared-particle"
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
        className="shared-explorer-stage"
        aria-label={`${displayName} the explorer observing the shared notebook`}
      >
        <div className="character-contact-shadow" aria-hidden="true" />
        <img
          src={explorerImage}
          alt={`${displayName} the explorer`}
          className="shared-explorer-art"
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

      {/* ── Bottom-Right Navigation: Discover What Happened CTA ── */}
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
        className="shared-dialogue-panel"
        aria-label="Mira and explorer investigation dialogue"
      >
        {/* Double Delicate Lavender & Pearl Border */}
        <div className="shared-frame-border" aria-hidden="true">
          <span className="shared-frame-corner c-tl" />
          <span className="shared-frame-corner c-tr" />
          <span className="shared-frame-corner c-bl" />
          <span className="shared-frame-corner c-br" />
        </div>

        <div className="shared-panel-content" ref={panelContentRef}>
          {/* Header: Mira Speaker Row */}
          <div className="shared-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="shared-speaker-avatar"
            />
            <div className="shared-speaker-meta">
              <h2 className="shared-speaker-name">Mira</h2>
              <span className="shared-speaker-role">MUSEUM GUIDE · EXHIBIT A: THE SHARED NOTEBOOK</span>
            </div>
          </div>

          {/* Mira's Concise Introduction Dialogue */}
          <div className="shared-dialogue-flow">
            <p className="dialogue-line">
              &ldquo;Look closely at this open notebook. It has two name tags attached to it: first and second. Let&rsquo;s observe what happens when we use the second name tag to add another number!&rdquo;
            </p>
          </div>

          {/* Interactive Observation Section */}
          <div className="shared-prediction-section" role="region" aria-label="Interactive Observation">
            <h3 className="shared-question-heading">
              If we add 40 using the second name tag, will the first name tag see it too?
            </h3>

            {/* Two-Option Prediction Format */}
            <div className="shared-choices-group" role="radiogroup" aria-label="Prediction options">
              {SHARED_PREDICTION_OPTIONS.map((opt) => {
                const isSelected = selectedChoice === opt.letter;
                return (
                  <button
                    key={opt.letter}
                    type="button"
                    className={`shared-choice-btn ${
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
                className={`shared-feedback ${isCorrect ? 'feedback-success' : 'feedback-try-again'}`}
                role="status"
                style={{ marginTop: '10px' }}
              >
                <div className="feedback-header">
                  <span className="feedback-icon" aria-hidden="true">
                    {isCorrect ? '✨' : '🔎'}
                  </span>
                  <strong>{isCorrect ? 'Well spotted!' : 'Take another look!'}</strong>
                </div>
                <p className="feedback-body">
                  {selectedOption.explanation}
                </p>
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

export default SharedNotebookScene;
