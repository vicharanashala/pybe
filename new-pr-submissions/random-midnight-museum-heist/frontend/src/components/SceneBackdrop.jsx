import React, { useState } from 'react';
import { MuseumDustMotes } from './MuseumVisuals';

const SCENE_BACKGROUNDS = {
  home: '/assets/museum-exterior.jpg',
  intro: '/assets/museum-training-room.jpg',
  briefing: '/assets/museum-training-room.jpg',
  'level-1': '/assets/level1-entrance-gate.jpg',
  'level-2': '/assets/level2-corridor.jpg',
  'level-3': '/assets/level3-art-gallery.jpg',
  'level-4': '/assets/level4-diamond-vault.jpg',
  'level-5': '/assets/level5-exit-chamber.jpg',
  'teach-1': '/assets/museum-training-room.jpg',
  'teach-2': '/assets/museum-training-room.jpg',
  'teach-3': '/assets/museum-training-room.jpg',
  'teach-4': '/assets/museum-training-room.jpg',
  'teach-5': '/assets/museum-training-room.jpg',
  complete: '/assets/museum-exterior.jpg',
};

export function SceneBackdrop({ screen, assetBase = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const rawSrc = SCENE_BACKGROUNDS[screen] || SCENE_BACKGROUNDS.home;
  const src = assetBase ? `${assetBase}${rawSrc}` : rawSrc;
  const isHome = screen === 'home' || screen === 'complete';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080809]" aria-hidden="true">
      {failedSrc !== src && (
        <img
          key={src}
          src={src}
          alt=""
          onError={() => setFailedSrc(src)}
          className="w-full h-full object-cover animate-kenburns opacity-85 transition-opacity duration-700"
        />
      )}

      {/* Atmospheric cinematic lighting & readability scrim */}
      <div
        className={`absolute inset-0 ${
          isHome
            ? 'bg-gradient-to-b from-[#080809]/65 via-[#080809]/45 to-[#080809]/92'
            : 'bg-gradient-to-b from-[#080809]/78 via-[#0a090a]/68 to-[#080809]/94'
        }`}
      />
      {/* Subtle radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(5,5,6,0.72)_100%)]" />

      <MuseumDustMotes />
    </div>
  );
}
