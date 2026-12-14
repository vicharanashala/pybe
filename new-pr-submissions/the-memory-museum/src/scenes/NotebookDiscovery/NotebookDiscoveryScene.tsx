import React, { useState, useMemo } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import '../../styles/notebookDiscovery.css';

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

export const NotebookDiscoveryScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  const [isInspecting, setIsInspecting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Floating ambient golden magical particles in the god-ray spotlight
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 26 }, (_, i) => ({
      id: i,
      left: 36 + Math.random() * 28, // concentrated along the god-ray beam
      top: 10 + Math.random() * 75,
      size: 2.5 + Math.random() * 4.5,
      duration: 5 + Math.random() * 7,
      delay: Math.random() * 4,
      opacity: 0.25 + Math.random() * 0.55,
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

  const handleInspect = () => {
    if (isInspecting) return;
    setIsInspecting(true);

    setTimeout(() => {
      onProceed();
    }, 950);
  };

  return (
    <div
      className={`story-stage-viewport discovery-scene-viewport ${isInspecting ? 'scene-camera-zooming' : ''}`}
      role="region"
      aria-label="Scene 5: Something Unusual - The Antique Notebook"
    >
      {/* ── Background Layer: Gallery Exhibit with Display Table ── */}
      <div className={`discovery-bg-wrapper ${isInspecting ? 'bg-zoomed' : ''}`}>
        <img
          src="/images/notebook-display-table.jpg"
          alt="Antique leather-bound notebook resting on a purple velvet display table in a sunlit museum gallery"
          className="discovery-bg-image"
          draggable={false}
        />
        {/* God-ray and Warm Sunlight Sheen */}
        <div className="discovery-lighting-grade" aria-hidden="true" />
        <div className="discovery-table-spotlight" aria-hidden="true" />
      </div>

      {/* ── Ambient Floating Golden Particles in the Spotlight Beam ── */}
      <div className="discovery-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="discovery-particle"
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

      {/* ── Interactive Notebook Hotspot Area ── */}
      <div
        className={`notebook-hotspot-zone ${isHovered ? 'hotspot-hovered' : ''} ${isInspecting ? 'hotspot-inspecting' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Antique leather-bound notebook on display table. Click to inspect closer."
        onClick={handleInspect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleInspect();
          }
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Pulsing Golden Aura Glow */}
        <div className="notebook-glow-aura" aria-hidden="true" />

        {/* Discovery Sparkle Bursts */}
        <div className="notebook-sparkle-burst" aria-hidden="true">
          <span className="sparkle s1" />
          <span className="sparkle s2" />
          <span className="sparkle s3" />
          <span className="sparkle s4" />
        </div>

        {/* Floating "Inspect" Indicator Pill */}
        <div className="notebook-inspect-indicator">
          <span className="indicator-icon" aria-hidden="true">🔍</span>
          <span className="indicator-text">Inspect Notebook</span>
        </div>
      </div>

      {/* ── Bottom-Left Navigation: Previous Button ── */}
      <button
        type="button"
        className="museum-nav-btn nav-btn-prev"
        onClick={onBack}
        disabled={isInspecting}
        aria-label="Return to previous scene"
      >
        <span className="nav-btn-arrow">←</span>
        <span className="nav-btn-text">Previous</span>
      </button>

      {/* ── Characters Staging Area: Mira & Explorer by the Display Table ── */}
      <div
        className={`discovery-characters-stage ${isInspecting ? 'characters-inspecting-fade' : ''}`}
        aria-label="Mira and Explorer inspecting the display table"
      >
        {/* Mira Character */}
        <div className="discovery-mira-wrap">
          <div className="character-contact-shadow" aria-hidden="true" />
          <img
            src="/characters/mira_full_guide.png"
            alt="Mira the museum guide looking curiously at the antique notebook"
            className="discovery-mira-art"
            draggable={false}
          />
        </div>

        {/* Selected Explorer Character */}
        <div className="discovery-explorer-wrap">
          <div className="character-contact-shadow" aria-hidden="true" />
          <img
            src={explorerImage}
            alt={`${displayName} the explorer observing the strange notebook`}
            className="discovery-explorer-art"
            draggable={false}
          />
        </div>
      </div>

      {/* ── Mira's Dialogue Panel (Right-Hand Side) ── */}
      <aside
        className={`discovery-dialogue-panel ${isInspecting ? 'discovery-panel-fading' : ''}`}
        aria-label="Mira's observation"
      >
        {/* Double Golden Ornate Border */}
        <div className="discovery-frame-border" aria-hidden="true">
          <span className="discovery-frame-corner c-tl" />
          <span className="discovery-frame-corner c-tr" />
          <span className="discovery-frame-corner c-bl" />
          <span className="discovery-frame-corner c-br" />
        </div>

        <div className="discovery-panel-content">
          {/* Speaker Header Row */}
          <div className="discovery-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="discovery-speaker-avatar"
            />
            <div className="discovery-speaker-meta">
              <h2 className="discovery-speaker-name">Mira</h2>
              <span className="discovery-speaker-role">MUSEUM GUIDE</span>
            </div>
          </div>

          {/* Mira's Exact Dialogue */}
          <p className="discovery-dialogue-text">
            Oh! That's strange. I don't remember seeing this notebook here before. Come closer and take a look.
          </p>

          {/* Invitation CTA Button: "Take a closer look →" */}
          <div className="discovery-action-wrap">
            <button
              type="button"
              className="discovery-closer-look-cta"
              onClick={handleInspect}
              disabled={isInspecting}
            >
              <span className="cta-radiant-glow" aria-hidden="true" />
              <span className="cta-label">Take a closer look →</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
