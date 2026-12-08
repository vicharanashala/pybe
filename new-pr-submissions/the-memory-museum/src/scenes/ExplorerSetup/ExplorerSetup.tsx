import React, { useState, useMemo } from 'react';
import type { ExplorerProfile, ExplorerAvatar } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';

interface Props {
  initialProfile?: ExplorerProfile;
  onComplete: (profile: ExplorerProfile) => void;
}

export const ExplorerSetup: React.FC<Props> = ({
  initialProfile,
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

  const isValid = name.trim().length > 0 && Boolean(selectedAvatar);

  // Floating background particles
  const particles = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 3 + Math.random() * 4,
      duration: 7 + Math.random() * 6,
      delay: Math.random() * 4,
      opacity: 0.2 + Math.random() * 0.5,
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
      avatarImage: selectedAvatar.fullImage,
    };

    setTimeout(() => {
      onComplete(profile);
    }, 750);
  };

  return (
    <div
      className={`explorer-setup-viewport ${isSubmitting ? 'setup-submitting' : ''}`}
      role="region"
      aria-label="Explorer Character Creation"
    >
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

      <div className="setup-container">
        {/* Header */}
        <header className="setup-header">
          <div className="setup-title-badge">
            <span aria-hidden="true">✦</span> CHARACTER ACCREDITATION <span aria-hidden="true">✦</span>
          </div>
          <h1 className="setup-heading">Before We Begin...</h1>
          <p className="setup-subtitle">
            Every great mystery needs an explorer. First, tell us who you are!
          </p>
        </header>

        <div className="setup-main-grid">
          {/* Left Column: Form & Selection */}
          <section className="setup-controls-col" aria-label="Explorer Details">
            {/* Name Input */}
            <div className="input-group-panel">
              <label htmlFor="explorer-name-input" className="panel-label">
                <span className="label-icon">✍️</span> What should we call you?
              </label>
              <div className="input-wrapper">
                <input
                  id="explorer-name-input"
                  type="text"
                  className="explorer-name-field"
                  placeholder="Enter your explorer name..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={22}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSubmit();
                  }}
                />
                <span className="input-field-glow" aria-hidden="true" />
              </div>
              <span className="input-hint">
                This name will be embossed on your museum pass and used by Mira.
              </span>
            </div>

            {/* Avatar Selector */}
            <div className="avatar-selection-panel">
              <span className="panel-label">
                <span className="label-icon">🧭</span> Choose Your Explorer Persona
              </span>

              <div
                className="avatars-grid"
                role="radiogroup"
                aria-label="Select an explorer avatar"
              >
                {EXPLORER_AVATARS.map((avatar) => {
                  const isSelected = avatar.id === selectedAvatarId;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`avatar-choice-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedAvatarId(avatar.id)}
                    >
                      <div className="avatar-thumb-wrapper">
                        <img
                          src={avatar.portraitImage}
                          alt={`${avatar.name}, ${avatar.title}`}
                          className="avatar-thumb-img"
                        />
                        {isSelected && (
                          <span className="avatar-selected-badge" aria-hidden="true">
                            ✓
                          </span>
                        )}
                      </div>

                      <div className="avatar-card-info">
                        <strong className="avatar-card-name">{avatar.name}</strong>
                        <span className="avatar-card-title">{avatar.title}</span>
                      </div>
                      <span className="card-glow-overlay" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Right Column: Live Badge Preview */}
          <aside className="setup-preview-col" aria-label="Live Explorer Badge Preview">
            <div className="badge-plaque">
              <div className="plaque-header">
                <span className="plaque-seal">🏛️</span>
                <div className="plaque-titles">
                  <strong>THE MEMORY MUSEUM</strong>
                  <small>OFFICIAL EXPLORER BADGE</small>
                </div>
              </div>

              {/* Full Character Figure Preview */}
              <div className="plaque-avatar-display">
                <img
                  src={selectedAvatar.fullImage}
                  alt={selectedAvatar.name}
                  className="plaque-character-image"
                />
                <div className="character-pedestal-light" aria-hidden="true" />
              </div>

              {/* Badge Details */}
              <div className="plaque-info-plate">
                <span className="plaque-role-eyebrow">ACCREDITED EXPLORER</span>
                <h3 className="plaque-name-display">
                  {name.trim() ? name.trim() : 'Your Name'}
                </h3>
                <span className="plaque-persona-title">
                  ✦ {selectedAvatar.title} ✦
                </span>
                <p className="plaque-tagline">{selectedAvatar.tagline}</p>
              </div>

              <div className="plaque-id-strip">
                <span>PASS ID: #MM-{selectedAvatar.id.toUpperCase()}-2026</span>
                <span>STATUS: VERIFIED</span>
              </div>
            </div>

            {/* Action Button */}
            <button
              type="button"
              className="story-cta-button begin-adventure-btn"
              disabled={!isValid || isSubmitting}
              onClick={() => handleSubmit()}
            >
              <span className="button-shimmer-glow" aria-hidden="true" />
              <span className="story-cta-label">
                {isSubmitting ? 'Entering the Museum...' : 'Begin My Adventure →'}
              </span>
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};
