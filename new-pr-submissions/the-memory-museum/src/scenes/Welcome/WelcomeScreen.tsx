import React, { useState, useMemo } from 'react';

interface Props {
  soundOn: boolean;
  onToggleSound: () => void;
  onRestart: () => void;
  onBegin: () => void;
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

export const WelcomeScreen: React.FC<Props> = ({
  soundOn,
  onToggleSound,
  onRestart,
  onBegin,
}) => {
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Floating ambient golden magical particles
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 3 + Math.random() * 5,
      duration: 6 + Math.random() * 8,
      delay: Math.random() * 5,
      opacity: 0.25 + Math.random() * 0.55,
    }));
  }, []);

  const handleBeginClick = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);

    // Audio ambience activation if not playing
    if (!soundOn) {
      onToggleSound();
    }

    // Smooth transition into character setup
    setTimeout(() => {
      onBegin();
    }, 900);
  };

  return (
    <div
      className={`story-stage-viewport welcome-screen-viewport ${isTransitioning ? 'welcome-transitioning' : ''}`}
      role="region"
      aria-label="Welcome to The Memory Museum"
    >
      {/* ── Background Layer with Ambient Movement ── */}
      <div className="welcome-bg-wrapper">
        <img
          src="/images/museum-entrance-welcome.jpg"
          alt="The Memory Museum entrance with stone arches, open wooden doors, glowing lanterns, and Mira welcoming you"
          className={`welcome-bg-image ${isTransitioning ? 'entrance-glow-boost' : ''}`}
          draggable={false}
        />

        {/* Ambient Warm Golden Sunlight Grade */}
        <div className="welcome-lighting-grade" aria-hidden="true" />

        {/* Left Lantern Glow */}
        <div className="lantern-glow lantern-glow-left" aria-hidden="true">
          <div className="lantern-pulse-ring" />
          <div className="lantern-core-light" />
        </div>

        {/* Right Lantern Glow */}
        <div className="lantern-glow lantern-glow-right" aria-hidden="true">
          <div className="lantern-pulse-ring" />
          <div className="lantern-core-light" />
        </div>

        {/* Central Doorway Rotunda Glow */}
        <div className={`doorway-portal-glow ${isTransitioning ? 'portal-glow-enhanced' : ''}`} aria-hidden="true">
          <div className="portal-light-burst" />
        </div>

        {/* Subtle Ambient Light Shimmer over Mira */}
        <div className="mira-ambient-aura" aria-hidden="true" />
      </div>

      {/* ── Floating Magical Golden Particles ── */}
      <div className="magical-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="magical-particle"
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

      {/* ── Top Navigation Bar ── */}
      <header className="welcome-topbar" role="banner">
        {/* Top-Left Museum Branding */}
        <div className="welcome-brand">
          <div className="temple-icon-wrapper" aria-hidden="true">
            <svg viewBox="0 0 48 38" className="temple-icon-svg" fill="currentColor">
              {/* Pediment / Roof */}
              <polygon points="24,2 2,13 46,13" />
              <rect x="0" y="13" width="48" height="3" rx="1" />
              {/* 4 Classical Columns */}
              <rect x="5" y="18" width="5.5" height="15" rx="1" />
              <rect x="16" y="18" width="5.5" height="15" rx="1" />
              <rect x="26.5" y="18" width="5.5" height="15" rx="1" />
              <rect x="37.5" y="18" width="5.5" height="15" rx="1" />
              {/* Stepped Base */}
              <rect x="2" y="33" width="44" height="2.5" rx="1" />
              <rect x="0" y="35.5" width="48" height="2.5" rx="1" />
            </svg>
          </div>

          <div className="welcome-brand-text">
            <h1 className="welcome-museum-title">THE MEMORY MUSEUM</h1>
            <span className="welcome-museum-subtitle">ARCHIVE OF LIVING OBJECTS</span>
          </div>
        </div>

        {/* Top-Right Circular Controls */}
        <nav className="welcome-controls" aria-label="Audio and Settings">
          <button
            type="button"
            className={`welcome-circular-btn ${soundOn ? 'sound-active' : ''}`}
            onClick={onToggleSound}
            aria-pressed={soundOn}
            title={soundOn ? 'Mute ambient sound' : 'Play ambient sound'}
          >
            {soundOn ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="welcome-circular-btn"
            onClick={onRestart}
            title="Restart exploration from the beginning"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
          </button>
        </nav>
      </header>

      {/* ── Welcome Panel (Right Side of Screen) ── */}
      <aside className={`welcome-ornate-panel ${isTransitioning ? 'panel-transitioning' : ''}`} aria-label="Welcome Card">
        {/* Double Gold Ornate Border Frame */}
        <div className="ornate-frame-border" aria-hidden="true">
          <span className="frame-corner c-tl" />
          <span className="frame-corner c-tr" />
          <span className="frame-corner c-bl" />
          <span className="frame-corner c-br" />
        </div>

        <div className="panel-inner-content">
          {/* Decorative Eyebrow */}
          <div className="decorative-eyebrow-row">
            <span className="eyebrow-line" aria-hidden="true" />
            <span className="eyebrow-text">
              <span className="sparkle-gem" aria-hidden="true">✦</span> A NEW ADVENTURE BEGINS <span className="sparkle-gem" aria-hidden="true">✦</span>
            </span>
            <span className="eyebrow-line" aria-hidden="true" />
          </div>

          {/* Main Title with Laurel Wreaths */}
          <div className="welcome-title-group">
            {/* Left Laurel Wreath SVG */}
            <svg className="laurel-wreath laurel-left" viewBox="0 0 32 80" aria-hidden="true">
              <path d="M26,75 Q20,50 18,25 Q16,10 24,2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M22,70 C16,68 14,60 18,54 C22,60 22,68 22,70 Z" fill="currentColor" opacity="0.9" />
              <path d="M20,56 C14,54 11,44 16,38 C20,44 20,54 20,56 Z" fill="currentColor" opacity="0.9" />
              <path d="M19,40 C12,38 10,28 15,22 C19,28 19,38 19,40 Z" fill="currentColor" opacity="0.9" />
              <path d="M20,24 C13,20 12,12 17,6 C21,12 21,22 20,24 Z" fill="currentColor" opacity="0.9" />
              <path d="M24,10 C20,6 20,2 24,2 C27,4 27,8 24,10 Z" fill="currentColor" opacity="0.9" />
            </svg>

            <div className="welcome-title-text">
              <span className="welcome-lead">Welcome to</span>
              <h2 className="welcome-main-title">The Memory Museum!</h2>
            </div>

            {/* Right Laurel Wreath SVG */}
            <svg className="laurel-wreath laurel-right" viewBox="0 0 32 80" aria-hidden="true">
              <path d="M6,75 Q12,50 14,25 Q16,10 8,2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10,70 C16,68 18,60 14,54 C10,60 10,68 10,70 Z" fill="currentColor" opacity="0.9" />
              <path d="M12,56 C18,54 21,44 16,38 C12,44 12,54 12,56 Z" fill="currentColor" opacity="0.9" />
              <path d="M13,40 C20,38 22,28 17,22 C13,28 13,38 13,40 Z" fill="currentColor" opacity="0.9" />
              <path d="M12,24 C19,20 20,12 15,6 C11,12 11,22 12,24 Z" fill="currentColor" opacity="0.9" />
              <path d="M8,10 C12,6 12,2 8,2 C5,4 5,8 8,10 Z" fill="currentColor" opacity="0.9" />
            </svg>
          </div>

          {/* Central Star Flourish */}
          <div className="title-star-flourish" aria-hidden="true">
            <span className="flourish-star">✦</span>
          </div>

          {/* Mira's Warm Welcome Speech */}
          <p className="welcome-mira-speech">
            &ldquo;Hello, explorer! I&apos;m so happy you&apos;re here. A wonderful world of curious discoveries is waiting just beyond these doors.&rdquo;
          </p>

          {/* Parchment Invitation Ribbon */}
          <div className="invitation-ribbon-pill">
            <span className="ribbon-text">Shall we step inside together?</span>
          </div>

          {/* Glowing Primary CTA Button */}
          <div className="welcome-action-wrap">
            <button
              type="button"
              className="welcome-adventure-cta"
              onClick={handleBeginClick}
              disabled={isTransitioning}
            >
              <span className="cta-radiant-glow" aria-hidden="true" />
              <span className="cta-label">Begin My Adventure →</span>
            </button>
          </div>

          {/* Bottom Curiosity Tagline */}
          <div className="welcome-tagline-row">
            <span className="tagline-dash" aria-hidden="true">—</span>
            <span className="tagline-text">Come as you are. Curiosity is all you need.</span>
            <span className="tagline-dash" aria-hidden="true">—</span>
          </div>
        </div>
      </aside>
    </div>
  );
};
