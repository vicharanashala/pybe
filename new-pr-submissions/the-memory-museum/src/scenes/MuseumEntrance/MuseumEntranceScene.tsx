import React, { useState, useMemo } from 'react';
import { DialoguePanel } from '../../components/DialoguePanel';
import { StoryTransition } from '../../components/StoryTransition';

interface Props {
  learnerName?: string;
  onEnter: () => void;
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

export const MuseumEntranceScene: React.FC<Props> = ({
  onEnter,
}) => {
  const [isEntering, setIsEntering] = useState(false);

  // Generate magical floating golden particles
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 3 + Math.random() * 5,
      duration: 6 + Math.random() * 8,
      delay: Math.random() * 5,
      opacity: 0.25 + Math.random() * 0.55,
    }));
  }, []);

  const handleEnterClick = () => {
    if (isEntering) return;
    setIsEntering(true);

    setTimeout(() => {
      onEnter();
    }, 1450);
  };

  return (
    <div
      className={`story-stage-viewport entrance-scene ${isEntering ? 'scene-entering' : ''}`}
      role="region"
      aria-label="The Memory Museum Entrance"
    >
      {/* ── Background Layer with Ambient Movement ── */}
      <div className="entrance-bg-wrapper">
        <img
          src="/images/museum-entrance-welcome.jpg"
          alt="The Memory Museum entrance with stone arches, carved wooden doors standing open, glowing lanterns, and Mira welcoming you"
          className={`entrance-bg-image ${isEntering ? 'camera-entering' : ''}`}
          draggable={false}
        />

        {/* Ambient Warm Golden Sunlight Grade */}
        <div className="entrance-lighting-grade" aria-hidden="true" />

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
        <div className="doorway-portal-glow" aria-hidden="true">
          <div className="portal-light-burst" />
        </div>

        {/* Golden Doorway Bloom Layer */}
        <StoryTransition isActive={isEntering} />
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

      {/* ── Interactive Story Dialogue Panel (Right-Hand Side) ── */}
      <DialoguePanel
        speakerName="Mira"
        speakerRole="MUSEUM GUIDE"
        avatarSrc="/characters/mira-guide-portrait.png"
        ctaText={isEntering ? 'Entering the Museum...' : 'Enter the Museum →'}
        ctaDisabled={isEntering}
        onCtaClick={handleEnterClick}
        hintText="✦ STEP THROUGH THE GRAND DOORS ✦"
        className={isEntering ? 'panel-fade-out' : ''}
      >
        <p className="dialogue-text dialogue-greeting">
          I&apos;m Mira, your museum guide. I&apos;ll be right here to help you uncover the museum&apos;s secrets.
        </p>
        <div className="dialogue-highlight-card">
          <p className="dialogue-text highlight">
            There are some fascinating mysteries waiting for us.
          </p>
        </div>
        <p className="dialogue-text dialogue-prompt">
          Ready to explore?
        </p>
      </DialoguePanel>
    </div>
  );
};
