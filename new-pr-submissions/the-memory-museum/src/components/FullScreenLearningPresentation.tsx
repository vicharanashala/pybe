import React, { useState } from 'react';
import '../styles/fullScreenPresentation.css';

export interface LearningStep1 {
  illustration: React.ReactNode;
  explanationBefore: string;
  highlightedPhrase: string;
  explanationAfter: string;
  nextButtonText?: string;
}

export interface LearningStep2 {
  explanationBefore: string;
  highlightedPhrase: string;
  explanationAfter: string;
  keyIdea: string;
  nextButtonText?: string;
}

export interface LearningStep3 {
  subtitle: string;
  codeLines: string[];
  outputLines: string[];
  memoryMap: React.ReactNode;
  infoNote: string;
  nextButtonText?: string;
}

export interface FullScreenLearningProps {
  mysteryLabel: string; // e.g. "MYSTERY 2 • GALLERY OF NAMES"
  conceptTitle: string; // e.g. "The Moving Name Tag"
  conceptName: string; // e.g. "Reassignment"
  conceptIcon: string; // e.g. "🏷️"
  bgImage?: string;
  step1: LearningStep1;
  step2: LearningStep2;
  step3: LearningStep3;
  onComplete: () => void;
  onBack: () => void;
  explorerImage?: string;
  displayName?: string;
  currentSubStep?: 1 | 2 | 3;
  onSubStepChange?: (step: 1 | 2 | 3) => void;
  layoutVariant?: 'center' | 'sideCard';
}

export const FullScreenLearningPresentation: React.FC<FullScreenLearningProps> = ({
  mysteryLabel,
  conceptTitle,
  conceptName,
  conceptIcon,
  bgImage = '/images/museum-interior-hall.jpg',
  step1,
  step2,
  step3,
  onComplete,
  onBack,
  explorerImage = '/characters/maya_clean_transparent.png',
  displayName = 'Explorer',
  currentSubStep: externalStep,
  onSubStepChange,
  layoutVariant = 'center',
}) => {
  const [internalStep, setInternalStep] = useState<1 | 2 | 3>(1);
  const activeStep = externalStep ?? internalStep;

  const setStep = (s: 1 | 2 | 3) => {
    if (onSubStepChange) {
      onSubStepChange(s);
    } else {
      setInternalStep(s);
    }
  };

  const handleNext = () => {
    if (activeStep === 1) {
      setStep(2);
    } else if (activeStep === 2) {
      setStep(3);
    } else if (activeStep === 3) {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (activeStep === 3) {
      setStep(2);
    } else if (activeStep === 2) {
      setStep(1);
    } else if (activeStep === 1) {
      onBack();
    }
  };

  const isSideLayout = layoutVariant === 'sideCard';

  return (
    <div
      className={`fsl-viewport ${isSideLayout ? 'fsl-viewport-side' : ''}`}
      role="region"
      aria-label={`Learning Presentation: ${conceptTitle}`}
    >
      {/* ── Background Layer with Light Sunlit Museum Atmosphere ── */}
      <div className="fsl-bg-wrapper">
        <img src={bgImage} alt="Museum Hall" className="fsl-bg-image" draggable={false} />
        <div className="fsl-lighting-grade" aria-hidden="true" />
      </div>

      {/* ── Ambient Soft Gold Floating Particles ── */}
      <div className="fsl-particles-container" aria-hidden="true">
        {[
          { top: '15%', left: '20%', size: 4, dur: '7s' },
          { top: '35%', left: '48%', size: 5, dur: '9s' },
          { top: '22%', left: '76%', size: 3.5, dur: '6s' },
          { top: '65%', left: '84%', size: 4, dur: '8s' },
        ].map((p, i) => (
          <span
            key={i}
            className="fsl-particle"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: p.dur,
            }}
          />
        ))}
      </div>

      {/* ── Characters on Bottom-Left (Mira & Explorer) ── */}
      <div className="fsl-characters-stage" aria-hidden="true">
        <img
          src="/characters/mira_full_guide.png"
          alt="Mira the museum guide"
          className="fsl-mira-art"
          draggable={false}
        />
        <img
          src={explorerImage}
          alt={`${displayName} the explorer`}
          className="fsl-explorer-art"
          draggable={false}
        />
      </div>

      {/* ── Main Full-Screen Presentation Card ── */}
      <div className={`fsl-stage-container ${isSideLayout ? `fsl-layout-side fsl-step${activeStep}-active` : ''}`}>
        <div className="fsl-presentation-card">
          <div className="fsl-frame-border" aria-hidden="true" />

          <div className="fsl-card-content">
            {/* ══════════════════════════════════════════════════════════
                STEP 1: STORY SITUATION & EXPLANATION
                ══════════════════════════════════════════════════════════ */}
            {activeStep === 1 && (
              <>
                <div className="fsl-card-header">
                  <span className="fsl-mystery-pill">+ {mysteryLabel} +</span>
                  <h1 className="fsl-card-title">{conceptTitle}</h1>
                </div>

                <div className="fsl-step1-body">
                  <div className="fsl-illustration-frame">{step1.illustration}</div>

                  <div className="fsl-explanation-banner">
                    <p>
                      {step1.explanationBefore}{' '}
                      <span className="fsl-highlight-pill">{step1.highlightedPhrase}</span>{' '}
                      {step1.explanationAfter}
                    </p>
                  </div>
                </div>

                <div className="fsl-card-footer">
                  <button
                    type="button"
                    className="fsl-nav-btn fsl-btn-prev"
                    onClick={handlePrev}
                    aria-label="Previous scene"
                  >
                    <span>← Previous</span>
                  </button>

                  <div className="fsl-progress-dots" aria-label="Step 1 of 3">
                    <span className="fsl-dot fsl-dot-active" />
                    <span className="fsl-dot" />
                    <span className="fsl-dot" />
                  </div>

                  <button
                    type="button"
                    className="fsl-nav-btn fsl-btn-next-sage"
                    onClick={handleNext}
                    aria-label="Continue to Python"
                  >
                    <span>{step1.nextButtonText || 'Continue to Python →'}</span>
                  </button>
                </div>
              </>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 2: CONCEPT REVEAL ("What just happened?")
                ══════════════════════════════════════════════════════════ */}
            {activeStep === 2 && (
              <>
                <div className="fsl-card-header">
                  <span className="fsl-mystery-pill">+ {mysteryLabel} +</span>
                  <h1 className="fsl-card-title">What just happened?</h1>
                </div>

                <div className="fsl-step2-body">
                  <div className="fsl-hero-concept-box">
                    <span className="fsl-hero-icon" aria-hidden="true">
                      {conceptIcon}
                    </span>
                    <span className="fsl-hero-term">{conceptName}</span>
                  </div>

                  <p className="fsl-concept-explanation-text">
                    {step2.explanationBefore}{' '}
                    <span className="fsl-highlight-pill">{step2.highlightedPhrase}</span>{' '}
                    {step2.explanationAfter}
                  </p>

                  <div className="fsl-key-idea-card">
                    <span className="fsl-idea-icon" aria-hidden="true">
                      💡
                    </span>
                    <p className="fsl-idea-text">
                      <strong>Key Idea:</strong> {step2.keyIdea}
                    </p>
                  </div>
                </div>

                <div className="fsl-card-footer">
                  <button
                    type="button"
                    className="fsl-nav-btn fsl-btn-prev"
                    onClick={handlePrev}
                    aria-label="Back to story explanation"
                  >
                    <span>← Previous</span>
                  </button>

                  <div className="fsl-progress-dots" aria-label="Step 2 of 3">
                    <span className="fsl-dot" />
                    <span className="fsl-dot fsl-dot-active" />
                    <span className="fsl-dot" />
                  </div>

                  <button
                    type="button"
                    className="fsl-nav-btn fsl-btn-next-sage"
                    onClick={handleNext}
                    aria-label="Explore the code"
                  >
                    <span>{step2.nextButtonText || 'Explore the code →'}</span>
                  </button>
                </div>
              </>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 3: PYTHON CODE & VISUAL MEMORY MAP
                ══════════════════════════════════════════════════════════ */}
            {activeStep === 3 && (
              <>
                <div className="fsl-step3-header">
                  <div className="fsl-speaker-meta-group">
                    <img
                      src="/characters/mira-guide-portrait.png"
                      alt="Mira"
                      className="fsl-speaker-avatar"
                    />
                    <h2 className="fsl-step3-title">{conceptTitle}</h2>
                  </div>

                  <span className="fsl-mystery-pill">+ {mysteryLabel} +</span>

                  <span className="fsl-concept-badge">CONCEPT: {conceptName}</span>
                </div>

                <p className="fsl-step3-subtitle">{step3.subtitle}</p>

                <div className="fsl-step3-grid">
                  {/* Left Column: Python Code & Output */}
                  <div className="fsl-code-column">
                    <div className="fsl-code-window">
                      <div className="fsl-window-header">
                        <span className="fsl-window-title">🐍 PYTHON CODE</span>
                        <div className="fsl-window-dots" aria-hidden="true">
                          <span className="fsl-window-dot" />
                          <span className="fsl-window-dot" />
                          <span className="fsl-window-dot" />
                        </div>
                      </div>
                      <pre className="fsl-code-body">
                        <code>
                          {step3.codeLines.map((line, idx) => (
                            <div key={idx} className="fsl-code-line">
                              <span className="fsl-line-num">{idx + 1}</span>
                              <span className="fsl-line-text">{line}</span>
                            </div>
                          ))}
                        </code>
                      </pre>
                    </div>

                    <div className="fsl-output-window">
                      <div className="fsl-output-header">
                        <span>▶ OUTPUT</span>
                      </div>
                      <pre className="fsl-output-body">
                        <code>{step3.outputLines.join('\n')}</code>
                      </pre>
                    </div>
                  </div>

                  {/* Right Column: Visual Memory Map */}
                  <div className="fsl-map-column">
                    <div className="fsl-map-container">
                      <div className="fsl-map-header">
                        <span className="fsl-map-header-icon" aria-hidden="true">
                          🌿
                        </span>
                        <span className="fsl-map-header-title">VISUAL MEMORY MAP</span>
                      </div>

                      <div className="fsl-map-viewport">{step3.memoryMap}</div>

                      <div className="fsl-info-callout">
                        <span className="fsl-info-icon" aria-hidden="true">
                          ℹ️
                        </span>
                        <p className="fsl-info-text">{step3.infoNote}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="fsl-card-footer">
                  <button
                    type="button"
                    className="fsl-nav-btn fsl-btn-prev"
                    onClick={handlePrev}
                    aria-label="Back to concept explanation"
                  >
                    <span>← Previous</span>
                  </button>

                  <div className="fsl-progress-dots" aria-label="Step 3 of 3">
                    <span className="fsl-dot" />
                    <span className="fsl-dot" />
                    <span className="fsl-dot fsl-dot-active" />
                  </div>

                  <button
                    type="button"
                    className="fsl-nav-btn fsl-btn-next-sage"
                    onClick={handleNext}
                    aria-label="Next Discovery"
                  >
                    <span>{step3.nextButtonText || 'Next Discovery →'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
