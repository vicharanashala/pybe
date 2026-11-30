import React, { useState, useMemo } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';

interface Props {
  learnerName?: string;
  explorerProfile?: ExplorerProfile;
  onProceed: () => void;
  onBack?: () => void;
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

export const MuseumInteriorScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
}) => {
  const [isAdvancing, setIsAdvancing] = useState(false);

  // Floating ambient golden magical particles
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 3 + Math.random() * 4.5,
      duration: 6 + Math.random() * 8,
      delay: Math.random() * 5,
      opacity: 0.2 + Math.random() * 0.5,
    }));
  }, []);

  // Determine the explorer full-body transparent image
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

  const handleLookAroundClick = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);

    setTimeout(() => {
      onProceed();
    }, 900);
  };

  return (
    <div
      className="story-stage-viewport interior-scene-viewport"
      role="region"
      aria-label="Scene 4: Inside the Memory Museum"
    >
      {/* ── Background Layer with Rich Museum Interior Hall ── */}
      <div className="interior-bg-wrapper">
        <img
          src="/images/museum-interior-hall.jpg"
          alt="The magnificent sunlit museum interior with glass dome ceiling, marble columns, purple banners, and antique display cases"
          className="interior-bg-image"
          draggable={false}
        />
        <div className="interior-lighting-grade" aria-hidden="true" />
        <div className="interior-floor-sheen" aria-hidden="true" />
      </div>

      {/* ── Ambient Floating Golden Particles ── */}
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

      {/* ── Characters Staging Area: Mira & Explorer Strolling Together ── */}
      <div
        className={`interior-characters-stage ${isAdvancing ? 'characters-advancing' : ''}`}
        aria-label="Mira and Explorer"
      >
        {/* Mira Character */}
        <div className="mira-character-wrap">
          <div className="character-contact-shadow" aria-hidden="true" />
          <img
            src="/characters/mira_full_guide.png"
            alt="Mira the museum guide smiling warmly and gesturing towards the grand hall"
            className="mira-character-art"
            draggable={false}
          />
        </div>

        {/* Selected Explorer Character */}
        <div className="explorer-character-wrap">
          <div className="character-contact-shadow" aria-hidden="true" />
          <img
            src={explorerImage}
            alt={`${displayName} the explorer standing ready for adventure`}
            className="explorer-character-art"
            draggable={false}
          />
        </div>
      </div>

      {/* ── Mira's Dialogue Panel (Right-Hand Side) ── */}
      <aside
        className={`interior-dialogue-panel ${isAdvancing ? 'interior-panel-transitioning' : ''}`}
        aria-label="Mira's dialogue"
      >
        {/* Double Golden Ornate Border */}
        <div className="interior-frame-border" aria-hidden="true">
          <span className="interior-frame-corner c-tl" />
          <span className="interior-frame-corner c-tr" />
          <span className="interior-frame-corner c-bl" />
          <span className="interior-frame-corner c-br" />
        </div>

        <div className="interior-panel-content">
          {/* Speaker Header Row */}
          <div className="interior-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="interior-speaker-avatar"
            />
            <div className="interior-speaker-meta">
              <h2 className="interior-speaker-name">Mira</h2>
              <span className="interior-speaker-role">MUSEUM GUIDE</span>
            </div>
          </div>

          {/* Mira's Exact Dialogue */}
          <p className="interior-dialogue-text">
            Come along, <strong className="interior-explorer-name-highlight">{displayName}</strong>! There's so much to see here. I have a feeling today is going to be quite an interesting day.
          </p>

          {/* Primary Action Button: "Let's Look Around →" */}
          <div className="interior-action-wrap">
            <button
              type="button"
              className="interior-look-around-cta"
              onClick={handleLookAroundClick}
              disabled={isAdvancing}
            >
              <span className="cta-radiant-glow" aria-hidden="true" />
              <span className="cta-label">Let's Look Around →</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
