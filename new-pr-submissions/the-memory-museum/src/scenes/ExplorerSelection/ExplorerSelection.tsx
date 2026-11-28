import React, { useState, useMemo } from 'react';
import type { ExplorerProfile, ExplorerAvatar } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';

interface Props {
  initialProfile?: ExplorerProfile;
  soundOn: boolean;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (profile: ExplorerProfile) => void;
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

export const ExplorerSelection: React.FC<Props> = ({
  initialProfile,
  soundOn,
  onToggleSound,
  onBack,
  onComplete,
}) => {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(
    initialProfile?.avatarId ?? EXPLORER_AVATARS[0].id
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAvatar: ExplorerAvatar = useMemo(() => {
    return (
      EXPLORER_AVATARS.find((a) => a.id === selectedAvatarId) ??
      EXPLORER_AVATARS[0]
    );
  }, [selectedAvatarId]);

  const isValid = name.trim().length > 0 && Boolean(selectedAvatarId);

  // Floating ambient golden magical particles
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 3 + Math.random() * 4,
      duration: 7 + Math.random() * 7,
      delay: Math.random() * 4,
      opacity: 0.2 + Math.random() * 0.45,
    }));
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);

    const profile: ExplorerProfile = {
      name: name.trim(),
      avatarId: selectedAvatar.id,
      avatarTitle: selectedAvatar.title,
      avatarImage: selectedAvatar.cardImage ?? selectedAvatar.fullImage,
    };

    setTimeout(() => {
      onComplete(profile);
    }, 450);
  };

  return (
    <div
      className="story-stage-viewport explorer-selection-viewport"
      role="region"
      aria-label="Meet Your Explorer - Character Selection"
    >
      {/* ── Background Layer with Rich Library Hall Artwork ── */}
      <div className="explorer-bg-wrapper" aria-hidden="true">
        <img
          src="/images/museum-library-hall.jpg"
          alt="Grand museum hall with glass dome ceiling, columns, purple banners, and sunlit books"
          className="explorer-bg-image"
          draggable={false}
        />
        {/* Soft Natural Sunlight Grade */}
        <div className="explorer-lighting-grade" />
      </div>

      {/* ── Ambient Floating Particles ── */}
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

      {/* ── Top Navigation Bar (Consistent with Scene 1) ── */}
      <header className="explorer-topbar" role="banner">
        <div className="explorer-topbar-left">
          <button
            type="button"
            className="explorer-nav-back-btn"
            onClick={onBack}
            title="Return to museum entrance"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Back</span>
          </button>

          <div className="explorer-brand">
            <div className="temple-icon-wrapper" aria-hidden="true">
              <svg viewBox="0 0 48 38" className="temple-icon-svg" fill="currentColor">
                <polygon points="24,2 2,13 46,13" />
                <rect x="0" y="13" width="48" height="3" rx="1" />
                <rect x="5" y="18" width="5.5" height="15" rx="1" />
                <rect x="16" y="18" width="5.5" height="15" rx="1" />
                <rect x="26.5" y="18" width="5.5" height="15" rx="1" />
                <rect x="37.5" y="18" width="5.5" height="15" rx="1" />
                <rect x="2" y="33" width="44" height="2.5" rx="1" />
                <rect x="0" y="35.5" width="48" height="2.5" rx="1" />
              </svg>
            </div>
            <div className="explorer-brand-text">
              <h1 className="explorer-museum-title">THE MEMORY MUSEUM</h1>
              <span className="explorer-museum-subtitle">ARCHIVE OF LIVING OBJECTS</span>
            </div>
          </div>
        </div>

        <nav className="explorer-controls" aria-label="Audio Controls">
          <button
            type="button"
            className={`explorer-circular-btn ${soundOn ? 'sound-active' : ''}`}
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
        </nav>
      </header>

      {/* ── Central Large Cream Selection Panel ── */}
      <main
        className={`parchment-panel ${isSubmitting ? 'panel-transitioning' : ''}`}
        role="region"
        aria-label="Meet Your Explorer Selection Card"
      >
        {/* Double Gold Ornate Border Frame */}
        <div className="parchment-frame-border" aria-hidden="true" />

        {/* 4 Sculpted Corner Notches / Accents */}
        <div className="ornate-frame-corners" aria-hidden="true">
          <span className="frame-corner c-tl" />
          <span className="frame-corner c-tr" />
          <span className="frame-corner c-bl" />
          <span className="frame-corner c-br" />
        </div>

        <div className="parchment-inner-content">
          {/* ── Heading Group Flanked by Golden Laurel Wreaths ── */}
          <div className="explorer-header-group">
            {/* Left Laurel Wreath SVG */}
            <svg className="laurel-wreath-decor" viewBox="0 0 32 80" aria-hidden="true">
              <path d="M26,75 Q20,50 18,25 Q16,10 24,2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M22,70 C16,68 14,60 18,54 C22,60 22,68 22,70 Z" fill="currentColor" opacity="0.9" />
              <path d="M20,56 C14,54 11,44 16,38 C20,44 20,54 20,56 Z" fill="currentColor" opacity="0.9" />
              <path d="M19,40 C12,38 10,28 15,22 C19,28 19,38 19,40 Z" fill="currentColor" opacity="0.9" />
              <path d="M20,24 C13,20 12,12 17,6 C21,12 21,22 20,24 Z" fill="currentColor" opacity="0.9" />
              <path d="M24,10 C20,6 20,2 24,2 C27,4 27,8 24,10 Z" fill="currentColor" opacity="0.9" />
            </svg>

            <h2 className="explorer-title">Meet Your Explorer</h2>

            {/* Right Laurel Wreath SVG */}
            <svg className="laurel-wreath-decor" viewBox="0 0 32 80" aria-hidden="true">
              <path d="M6,75 Q12,50 14,25 Q16,10 8,2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10,70 C16,68 18,60 14,54 C10,60 10,68 10,70 Z" fill="currentColor" opacity="0.9" />
              <path d="M12,56 C18,54 21,44 16,38 C12,44 12,54 12,56 Z" fill="currentColor" opacity="0.9" />
              <path d="M13,40 C20,38 22,28 17,22 C13,28 13,38 13,40 Z" fill="currentColor" opacity="0.9" />
              <path d="M12,24 C19,20 20,12 15,6 C11,12 11,22 12,24 Z" fill="currentColor" opacity="0.9" />
              <path d="M8,10 C12,6 12,2 8,2 C5,4 5,8 8,10 Z" fill="currentColor" opacity="0.9" />
            </svg>
          </div>

          {/* ── Soft Lavender Subtitle Ribbon ── */}
          <div className="subtitle-ribbon-wrapper">
            <div className="subtitle-ribbon">
              <span className="ribbon-star" aria-hidden="true">✦</span>
              <span className="subtitle-ribbon-text">
                Choose a character and give them a name
              </span>
              <span className="ribbon-star" aria-hidden="true">✦</span>
            </div>
          </div>

          {/* ── Character Selection Cards (Single Horizontal Row) ── */}
          <div
            className="char-cards-grid"
            role="radiogroup"
            aria-label="Select an explorer character"
          >
            {EXPLORER_AVATARS.map((avatar) => {
              const isSelected = avatar.id === selectedAvatarId;
              return (
                <div
                  key={avatar.id}
                  className={`char-card-item ${isSelected ? 'selected' : ''}`}
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={avatar.name}
                  tabIndex={0}
                  onClick={() => setSelectedAvatarId(avatar.id)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      setSelectedAvatarId(avatar.id);
                    }
                  }}
                >
                  {/* Circular Selection Indicator */}
                  <div className={`card-indicator-badge ${isSelected ? 'selected' : 'unselected'}`}>
                    {isSelected && (
                      <svg className="checkmark-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>

                  {/* Character Illustration */}
                  <img
                    src={avatar.cardImage ?? avatar.fullImage}
                    alt={avatar.name}
                    className="char-card-img"
                    draggable={false}
                  />
                </div>
              );
            })}
          </div>

          {/* ── Explorer Name Input Section ── */}
          <form className="name-input-section" onSubmit={handleSubmit}>
            <div className="name-title-flourish-row">
              <span className="name-flourish-line" aria-hidden="true" />
              <span className="name-flourish-star" aria-hidden="true">✦</span>
              <label htmlFor="explorer-name-input" className="name-section-title">
                What should we call you?
              </label>
              <span className="name-flourish-star" aria-hidden="true">✦</span>
              <span className="name-flourish-line" aria-hidden="true" />
            </div>

            <div className="name-input-pill-wrapper">
              <svg className="user-silhouette-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
              <input
                id="explorer-name-input"
                type="text"
                className="explorer-text-input"
                placeholder="Enter your explorer name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                autoComplete="off"
              />
            </div>
          </form>

          {/* ── Continue Button (Deep Sage-Green with Flanking Flourishes) ── */}
          <div className="explorer-bottom-row">
            <div className="continue-center-group">
              {/* Left Flourish */}
              <svg className="scroll-flourish sf-left" viewBox="0 0 36 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M34,10 L16,10 M16,10 C12,10 10,4 6,4 C3,4 1,6 1,9 C1,12 4,14 7,14 C10,14 12,11 12,8" />
                <polygon points="26,6 30,10 26,14" fill="currentColor" />
              </svg>

              <button
                type="button"
                className="explorer-continue-cta"
                disabled={!isValid || isSubmitting}
                onClick={() => handleSubmit()}
              >
                Continue →
              </button>

              {/* Right Flourish */}
              <svg className="scroll-flourish sf-right" viewBox="0 0 36 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M34,10 L16,10 M16,10 C12,10 10,4 6,4 C3,4 1,6 1,9 C1,12 4,14 7,14 C10,14 12,11 12,8" />
                <polygon points="26,6 30,10 26,14" fill="currentColor" />
              </svg>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
