import React from 'react';

interface Props {
  speakerName?: string;
  speakerRole?: string;
  avatarSrc?: string;
  children: React.ReactNode;
  ctaText?: string;
  ctaDisabled?: boolean;
  onCtaClick?: () => void;
  hintText?: string;
  className?: string;
}

export const DialoguePanel: React.FC<Props> = ({
  speakerName = 'Mira',
  speakerRole = 'MUSEUM GUIDE',
  avatarSrc = '/characters/mira-guide-portrait.png',
  children,
  ctaText = 'Continue Investigation →',
  ctaDisabled = false,
  onCtaClick,
  hintText = '✦ STEP FORWARD TO INVESTIGATE ✦',
  className = '',
}) => {
  return (
    <aside className={`story-dialogue-panel ${className}`} aria-label={`${speakerName}'s Dialogue`}>
      <div className="panel-frame-border" aria-hidden="true" />
      <div className="panel-corner corner-tl" aria-hidden="true" />
      <div className="panel-corner corner-tr" aria-hidden="true" />
      <div className="panel-corner corner-bl" aria-hidden="true" />
      <div className="panel-corner corner-br" aria-hidden="true" />

      {/* Speaker Header */}
      <div className="dialogue-speaker-badge">
        <div className="speaker-portrait-frame">
          <img
            src={avatarSrc}
            alt={`${speakerName}, ${speakerRole}`}
            className="speaker-portrait-img"
          />
        </div>
        <div className="speaker-identity">
          <span className="speaker-name-title">{speakerName}</span>
          <span className="speaker-tag">
            <span aria-hidden="true">✦</span> {speakerRole}
          </span>
        </div>
      </div>

      {/* Prose Body */}
      <div className="dialogue-prose">
        {children}
      </div>

      {/* CTA Button */}
      {ctaText && onCtaClick && (
        <div className="dialogue-actions">
          <button
            type="button"
            className="story-cta-button"
            onClick={onCtaClick}
            disabled={ctaDisabled}
          >
            <span className="button-shimmer-glow" aria-hidden="true" />
            <span className="story-cta-label">{ctaText}</span>
          </button>
        </div>
      )}

      {hintText && (
        <div className="dialogue-hint-line" aria-hidden="true">
          <span>{hintText}</span>
        </div>
      )}
    </aside>
  );
};
