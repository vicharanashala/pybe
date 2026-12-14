import React from 'react';

interface Props {
  isActive: boolean;
}

export const StoryTransition: React.FC<Props> = ({ isActive }) => {
  return (
    <div
      className={`story-transition-layer ${isActive ? 'transition-active' : ''}`}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 45,
        opacity: isActive ? 1 : 0,
        background: 'radial-gradient(circle at 50% 50%, rgba(255, 245, 215, 1) 0%, rgba(240, 180, 80, 0.9) 60%, rgba(26, 17, 12, 1) 100%)',
        transition: 'opacity 1.35s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    />
  );
};
