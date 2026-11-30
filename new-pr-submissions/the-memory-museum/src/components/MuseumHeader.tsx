import React from 'react';

interface Props {
  soundOn: boolean;
  onToggleSound: () => void;
  onRestart: () => void;
  onChangeExplorer?: () => void;
  explorerName?: string;
}

export const MuseumHeader: React.FC<Props> = ({
  soundOn,
  onToggleSound,
  onRestart,
  onChangeExplorer,
  explorerName,
}) => {
  return (
    <header className="museum-minimal-header" role="banner">
      <div className="museum-brand">
        <span className="museum-brand-glyph" aria-hidden="true">🏛️</span>
        <div className="museum-brand-titles">
          <span className="museum-brand-name">THE MEMORY MUSEUM</span>
          <span className="museum-brand-subtitle">ARCHIVE OF LIVING OBJECTS</span>
        </div>
      </div>

      <div className="museum-header-controls">
        {onChangeExplorer && (
          <button
            type="button"
            className="museum-ctrl-btn"
            onClick={onChangeExplorer}
            title="Change your explorer name or character avatar"
          >
            <span aria-hidden="true">👤</span>
            <span>{explorerName ? `EXPLORER: ${explorerName.toUpperCase()}` : 'CHANGE EXPLORER'}</span>
          </button>
        )}

        <button
          type="button"
          className={`museum-ctrl-btn ${soundOn ? 'active' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundOn}
          title={soundOn ? 'Mute ambient sound' : 'Play ambient sound'}
        >
          <span aria-hidden="true">{soundOn ? '🔊' : '🔈'}</span>
          <span>{soundOn ? 'SOUND ON' : 'SOUND OFF'}</span>
        </button>

        <button
          type="button"
          className="museum-ctrl-btn"
          onClick={onRestart}
          title="Restart the museum investigation"
        >
          <span aria-hidden="true">↺</span>
          <span>RESTART</span>
        </button>
      </div>
    </header>
  );
};
