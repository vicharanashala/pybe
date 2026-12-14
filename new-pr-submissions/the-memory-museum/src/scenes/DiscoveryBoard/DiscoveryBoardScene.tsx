import React, { useState, useMemo, useEffect } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { resetPageScroll } from '../../lib/scrollUtils';
import '../../styles/discoveryBoard.css';

interface Props {
  learnerName?: string;
  explorerProfile?: ExplorerProfile;
  onProceed: () => void;
  onBack: () => void;
}

interface ConceptCardDef {
  id: number;
  numberLabel: string;
  title: string;
  pythonConcept: string;
  explanation: string;
  technicalTerm: string;
  codeSnippet: string;
  keyTakeaway: string;
  mapType: 'aliasing' | 'mutation' | 'copy' | 'shallow' | 'reassignment';
}

const CONCEPTS: ConceptCardDef[] = [
  {
    id: 1,
    numberLabel: 'Discovery 1 of 5',
    title: 'The Mystery of Two Names',
    pythonConcept: 'Aliasing / Shared References',
    explanation:
      'When we assign an existing variable to another name, both names can refer to the same object.',
    technicalTerm: 'Aliasing',
    codeSnippet: `first = [10, 20]
second = first

# Both names point to the same list!`,
    keyTakeaway: 'Giving an object another name does not create another object.',
    mapType: 'aliasing',
  },
  {
    id: 2,
    numberLabel: 'Discovery 2 of 5',
    title: 'The Changing Object',
    pythonConcept: 'Mutation',
    explanation:
      'Modifying a shared mutable list in-place updates the object directly, visible through every name pointing to it.',
    technicalTerm: 'In-Place Mutation',
    codeSnippet: `first = [10, 20]
second = first
second.append(30)

# first is now [10, 20, 30] too!`,
    keyTakeaway: 'Mutation modifies the existing object; it does not move or copy name tags.',
    mapType: 'mutation',
  },
  {
    id: 3,
    numberLabel: 'Discovery 3 of 5',
    title: 'The Photocopy Machine',
    pythonConcept: 'Independent Outer Copies',
    explanation:
      'The .copy() method creates a separate outer list, so changes to one outer list never affect the other.',
    technicalTerm: 'Outer Copy (.copy)',
    codeSnippet: `first = [10, 20]
second = first.copy()
second.append(30)

# first: [10, 20] | second: [10, 20, 30]`,
    keyTakeaway: 'Changes to one outer list do not change the other.',
    mapType: 'copy',
  },
  {
    id: 4,
    numberLabel: 'Discovery 4 of 5',
    title: 'The Shared Inner Pages',
    pythonConcept: 'Shallow Copying',
    explanation:
      'A shallow copy duplicates only the outer list container; any nested mutable objects inside remain shared.',
    technicalTerm: 'Shallow Copying',
    codeSnippet: `first = [[10, 20], [30, 40]]
second = first.copy()
second[0].append(50)

# first[0] is also [10, 20, 50] (shared!)`,
    keyTakeaway: 'A shallow copy does not automatically make nested mutable objects independent.',
    mapType: 'shallow',
  },
  {
    id: 5,
    numberLabel: 'Discovery 5 of 5',
    title: 'The Moving Name Tag',
    pythonConcept: 'Reassignment',
    explanation:
      'Reassignment with = moves a name tag to a new object, leaving the original object completely untouched.',
    technicalTerm: 'Reassignment (=)',
    codeSnippet: `a = [10, 20]
b = a
a = [100, 200]

# b still points to original [10, 20]`,
    keyTakeaway: 'Reassignment changes which object a name refers to, leaving the original object untouched.',
    mapType: 'reassignment',
  },
];

export const DiscoveryBoardScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  // 1 to 5 = Discovery Cards, 6 = Master Archive Revision
  const [activeStep, setActiveStep] = useState<number>(1);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  // Explorer portrait avatar
  const explorerAvatarSrc = useMemo(() => {
    if (explorerProfile?.avatarId) {
      const found = EXPLORER_AVATARS.find((a) => a.id === explorerProfile.avatarId);
      if (found) return found.portraitImage || found.fullImage;
    }
    return '/characters/explorer-sam-port.png';
  }, [explorerProfile?.avatarId]);

  const displayName = useMemo(() => {
    const candidate = explorerProfile?.name?.trim() || learnerName?.trim();
    return candidate && candidate.length > 0 ? candidate : 'Explorer';
  }, [explorerProfile?.name, learnerName]);

  // Reset scroll whenever switching cards or opening Master Archive
  useEffect(() => {
    resetPageScroll();
  }, [activeStep]);

  const handleNext = () => {
    if (activeStep < 6) {
      setDirection('forward');
      setActiveStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (activeStep > 1) {
      setDirection('backward');
      setActiveStep((prev) => prev - 1);
    } else {
      onBack();
    }
  };

  const handleJumpToCard = (cardIndex: number) => {
    if (cardIndex >= 1 && cardIndex <= 6) {
      setDirection(cardIndex > activeStep ? 'forward' : 'backward');
      setActiveStep(cardIndex);
    }
  };

  const currentConcept = activeStep >= 1 && activeStep <= 5 ? CONCEPTS[activeStep - 1] : null;

  return (
    <div
      className="board-scene-viewport"
      role="main"
      aria-label="The Memory Museum - Final Discovery Board & Master Archive"
    >
      {/* Background Layer: Museum Library Hall Archives */}
      <div className="board-bg-wrapper">
        <img
          src="/images/museum-library-hall.jpg"
          alt="Museum Library Archives"
          className="board-bg-image"
        />
        <div className="board-lighting-grade" />
      </div>

      {/* Ambient Floating Dust Motes */}
      <div className="board-particles-container" aria-hidden="true">
        {[
          { top: '16%', left: '12%', size: 4, dur: '7.5s', del: '0s' },
          { top: '28%', left: '44%', size: 4.5, dur: '9s', del: '1.2s' },
          { top: '18%', left: '78%', size: 3.5, dur: '6.8s', del: '2.4s' },
          { top: '62%', left: '88%', size: 4.5, dur: '8.2s', del: '1.5s' },
        ].map((p, i) => (
          <span
            key={i}
            className="board-particle"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: p.dur,
              animationDelay: p.del,
            }}
          />
        ))}
      </div>

      {/* Main Single Scrollable Stage Area */}
      <div className="flashcard-stage-container">
        {/* ══════════════════════════════════════════════════════════════
            CARDS 1 TO 5: THE FIVE MEMORY DISCOVERY CARDS
            ══════════════════════════════════════════════════════════════ */}
        {activeStep <= 5 && currentConcept && (
          <section
            key={`card-${currentConcept.id}`}
            className={`flashcard-card card-slide-${direction}`}
            aria-label={`Discovery Card: ${currentConcept.title}`}
          >
            {/* Delicate Golden Border Accent */}
            <div className="flashcard-frame-border" aria-hidden="true">
              <span className="flashcard-frame-corner c-tl" />
              <span className="flashcard-frame-corner c-tr" />
              <span className="flashcard-frame-corner c-bl" />
              <span className="flashcard-frame-corner c-br" />
            </div>

            <div className="flashcard-card-content">
              {/* TOP SECTION: Meta Row & Concise Headline */}
              <header className="flashcard-header">
                <div className="flashcard-meta-row">
                  <div className="flashcard-act-badge">
                    <span className="act-star">✦</span>
                    <span>{currentConcept.numberLabel.toUpperCase()}</span>
                  </div>
                  <div className="flashcard-term-badge">
                    <span className="term-label">Concept:</span>
                    <span className="term-val">{currentConcept.technicalTerm}</span>
                  </div>
                </div>

                <div className="flashcard-title-row">
                  <h1 className="flashcard-title">{currentConcept.title}</h1>
                  <span className="flashcard-concept-tag">{currentConcept.pythonConcept}</span>
                </div>
                <p className="flashcard-explanation">{currentConcept.explanation}</p>
              </header>

              {/* MIDDLE SECTION: Code on Left, Visual Memory Map on Right */}
              <div className="flashcard-body-grid">
                {/* Column 1: Python Code Panel (Deep Plum Museum Contrast) */}
                <div className="flashcard-code-column">
                  <div className="flashcard-code-window">
                    <div className="code-header-bar">
                      <span className="code-lang-label">PYTHON 3</span>
                      <div className="code-dots" aria-hidden="true">
                        <span className="code-dot dot-1" />
                        <span className="code-dot dot-2" />
                        <span className="code-dot dot-3" />
                      </div>
                    </div>
                    <pre className="code-pre-block">
                      <code>{currentConcept.codeSnippet}</code>
                    </pre>
                  </div>
                </div>

                {/* Column 2: Visual Memory Map (Light Pearl / Lavender Theme) */}
                <div className="flashcard-map-column">
                  <div className="flashcard-map-box">
                    <div className="map-box-header">
                      <span className="map-header-icon" aria-hidden="true">🧭</span>
                      <span className="map-header-title">Visual Memory Map</span>
                    </div>

                    <div className="map-diagram-viewport">
                      {/* Discovery 1: Aliasing - Both names point to the same list */}
                      {currentConcept.mapType === 'aliasing' && (
                        <div className="map-diagram-aliasing">
                          <div className="map-tags-col">
                            <span className="map-tag tag-first">first</span>
                            <span className="map-tag tag-second">second</span>
                          </div>
                          <svg className="map-converge-svg" viewBox="0 0 54 60" aria-hidden="true">
                            <path d="M 4 16 L 28 16 L 42 30" className="map-svg-path" />
                            <path d="M 4 44 L 28 44 L 42 30" className="map-svg-path" />
                            <polygon points="40,26 50,30 40,34" className="map-svg-head" />
                          </svg>
                          <div className="map-object-card obj-single">
                            <div className="object-header-mini">Shared List Object</div>
                            <div className="object-data-val">[10, 20]</div>
                            <div className="object-note">Both names point to the exact same list!</div>
                          </div>
                        </div>
                      )}

                      {/* Discovery 2: Mutation - Modifying in-place via second */}
                      {currentConcept.mapType === 'mutation' && (
                        <div className="map-diagram-mutation">
                          <div className="map-tags-col">
                            <span className="map-tag tag-first">first</span>
                            <span className="map-tag tag-second">second</span>
                          </div>
                          <svg className="map-converge-svg" viewBox="0 0 54 60" aria-hidden="true">
                            <path d="M 4 16 L 28 16 L 42 30" className="map-svg-path" />
                            <path d="M 4 44 L 28 44 L 42 30" className="map-svg-path" />
                            <polygon points="40,26 50,30 40,34" className="map-svg-head" />
                          </svg>
                          <div className="map-object-card obj-mutated">
                            <div className="object-header-mini">Single List (In-Place Mutation)</div>
                            <div className="object-data-val">
                              [10, 20, <span className="highlight-mutated">30</span>]
                            </div>
                            <div className="object-note">Updated via second; first sees 30 too!</div>
                          </div>
                        </div>
                      )}

                      {/* Discovery 3: Independent Outer Copies */}
                      {currentConcept.mapType === 'copy' && (
                        <div className="map-diagram-copy">
                          <div className="copy-row">
                            <span className="map-tag tag-first">first</span>
                            <span className="copy-arrow">──►</span>
                            <div className="map-object-card obj-copy-a">
                              <span className="object-header-mini">Original List</span>
                              <span className="object-data-val">[10, 20]</span>
                            </div>
                          </div>
                          <div className="copy-row">
                            <span className="map-tag tag-second">second</span>
                            <span className="copy-arrow">──►</span>
                            <div className="map-object-card obj-copy-b">
                              <span className="object-header-mini">Independent Copy</span>
                              <span className="object-data-val">
                                [10, 20, <span className="highlight-mutated">30</span>]
                              </span>
                            </div>
                          </div>
                          <div className="map-copy-footer-note">
                            ✓ Two completely separate list objects in memory
                          </div>
                        </div>
                      )}

                      {/* Discovery 4: Shallow Copying - Shared Nested List */}
                      {currentConcept.mapType === 'shallow' && (
                        <div className="map-diagram-shallow">
                          <svg className="shallow-svg-diagram" viewBox="0 0 440 120" aria-hidden="true">
                            {/* Variable: first */}
                            <rect x="6" y="10" width="64" height="28" rx="6" fill="#F4ECFA" stroke="#9463BD" strokeWidth="1.5" />
                            <text x="38" y="28" fill="#382642" fontSize="12" fontFamily="Fira Code, monospace" fontWeight="bold" textAnchor="middle">first</text>

                            {/* Arrow first -> outer list 1 */}
                            <line x1="72" y1="24" x2="120" y2="24" stroke="#9463BD" strokeWidth="2" />
                            <polygon points="118,20 126,24 118,28" fill="#9463BD" />

                            {/* Outer List 1 */}
                            <rect x="128" y="8" width="88" height="32" rx="7" fill="#FFFFFF" stroke="#D6AD61" strokeWidth="1.8" />
                            <text x="150" y="28" fill="#56366F" fontSize="11" fontFamily="Fira Code, monospace" fontWeight="bold">[0]</text>
                            <line x1="172" y1="8" x2="172" y2="40" stroke="#E9D9F5" strokeWidth="1.5" />
                            <text x="194" y="28" fill="#8052AD" fontSize="11" fontFamily="Fira Code, monospace" fontWeight="bold">[1]</text>

                            {/* Variable: second */}
                            <rect x="6" y="82" width="64" height="28" rx="6" fill="#F4ECFA" stroke="#9463BD" strokeWidth="1.5" />
                            <text x="38" y="100" fill="#382642" fontSize="12" fontFamily="Fira Code, monospace" fontWeight="bold" textAnchor="middle">second</text>

                            {/* Arrow second -> outer list 2 */}
                            <line x1="72" y1="96" x2="120" y2="96" stroke="#9463BD" strokeWidth="2" />
                            <polygon points="118,92 126,96 118,100" fill="#9463BD" />

                            {/* Outer List 2 */}
                            <rect x="128" y="80" width="88" height="32" rx="7" fill="#FFFFFF" stroke="#D6AD61" strokeWidth="1.8" />
                            <text x="150" y="100" fill="#56366F" fontSize="11" fontFamily="Fira Code, monospace" fontWeight="bold">[0]</text>
                            <line x1="172" y1="80" x2="172" y2="112" stroke="#E9D9F5" strokeWidth="1.5" />
                            <text x="194" y="100" fill="#8052AD" fontSize="11" fontFamily="Fira Code, monospace" fontWeight="bold">[1]</text>

                            {/* Converging dashed arrows to shared inner list */}
                            <path d="M 150 40 L 150 56 L 244 56" fill="none" stroke="#8052AD" strokeWidth="1.8" strokeDasharray="3 3" />
                            <path d="M 150 80 L 150 64 L 244 64" fill="none" stroke="#8052AD" strokeWidth="1.8" strokeDasharray="3 3" />
                            <polygon points="242,57 250,60 242,63" fill="#8052AD" />

                            {/* Shared Inner List Box */}
                            <rect x="252" y="38" width="176" height="44" rx="8" fill="#FAF5FE" stroke="#8052AD" strokeWidth="1.8" />
                            <text x="340" y="54" fill="#683B94" fontSize="9.5" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle">SHARED NESTED LIST [0]</text>
                            <text x="340" y="72" fill="#382642" fontSize="13" fontFamily="Fira Code, monospace" fontWeight="bold" textAnchor="middle">[[10, 20, 50]]</text>
                          </svg>
                          <div className="map-copy-footer-note">
                            ⚠️ Outer lists are separate, but nested mutable objects remain shared!
                          </div>
                        </div>
                      )}

                      {/* Discovery 5: Reassignment - 'a' moves to new object, 'b' untouched */}
                      {currentConcept.mapType === 'reassignment' && (
                        <div className="map-diagram-reassignment">
                          <div className="reassign-row">
                            <span className="map-tag tag-moved">a</span>
                            <span className="reassign-arrow">──►</span>
                            <div className="map-object-card obj-reassigned-new">
                              <span className="object-header-mini">New List Created by =</span>
                              <span className="object-data-val">[100, 200]</span>
                              <span className="reassign-note">Name tag moved to this new list</span>
                            </div>
                          </div>

                          <div className="reassign-row">
                            <span className="map-tag tag-retained">b</span>
                            <span className="reassign-arrow">──►</span>
                            <div className="map-object-card obj-reassigned-orig">
                              <span className="object-header-mini">Original List</span>
                              <span className="object-data-val">[10, 20]</span>
                              <span className="reassign-note">Remains completely untouched!</span>
                            </div>
                          </div>
                          <div className="map-copy-footer-note">
                            Reassignment only moves a name tag; it never mutates the original object.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* BOTTOM SECTION: Key Takeaway Banner */}
              <div className="flashcard-takeaway-banner">
                <span className="takeaway-icon" aria-hidden="true">💡</span>
                <div className="takeaway-content">
                  <strong className="takeaway-label">Remember this:</strong>
                  <span className="takeaway-text">{currentConcept.keyTakeaway}</span>
                </div>
              </div>

              {/* CARD FOOTER: Integrated In-Flow Navigation (Zero Overlapping) */}
              <footer className="flashcard-footer-nav">
                <div className="footer-nav-left">
                  {activeStep > 1 ? (
                    <button
                      type="button"
                      className="disc-nav-btn disc-btn-prev"
                      onClick={handlePrev}
                      aria-label="Previous Discovery"
                    >
                      <span className="nav-arrow">←</span>
                      <span>Previous Discovery</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="disc-nav-btn disc-btn-prev disc-btn-hidden"
                      disabled
                      aria-hidden="true"
                    >
                      <span className="nav-arrow">←</span>
                      <span>Previous Discovery</span>
                    </button>
                  )}
                </div>

                {/* 5 Dots Indicator */}
                <div className="flashcard-progress-widget">
                  <div className="flashcard-dots-row" aria-label={`Discovery ${activeStep} of 5`}>
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`progress-dot-btn ${
                          idx === activeStep
                            ? 'dot-active'
                            : idx < activeStep
                            ? 'dot-completed'
                            : 'dot-upcoming'
                        }`}
                        onClick={() => handleJumpToCard(idx)}
                        aria-label={`Jump to Discovery ${idx}`}
                        title={`Discovery ${idx}`}
                      >
                        <span className="dot-inner" />
                      </button>
                    ))}
                  </div>
                  <span className="progress-counter-text">
                    Discovery {activeStep} of 5
                  </span>
                </div>

                <div className="footer-nav-right">
                  {activeStep < 5 ? (
                    <button
                      type="button"
                      className="disc-nav-btn disc-btn-next"
                      onClick={handleNext}
                      aria-label="Next Discovery"
                    >
                      <span>Next Discovery</span>
                      <span className="nav-arrow">→</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="disc-nav-btn disc-btn-archive"
                      onClick={handleNext}
                      aria-label="View Master Archive"
                    >
                      <span>View Master Archive</span>
                      <span className="nav-arrow">→</span>
                    </button>
                  )}
                </div>
              </footer>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════
            CARD 6: THE COMPLETE PYTHON MEMORY REVISION (MASTER ARCHIVE)
            ══════════════════════════════════════════════════════════════ */}
        {activeStep === 6 && (
          <section
            className={`flashcard-card summary-card card-slide-${direction}`}
            aria-label="The Complete Python Memory Revision - Master Archive"
          >
            {/* Delicate Golden Border Accent */}
            <div className="flashcard-frame-border" aria-hidden="true">
              <span className="flashcard-frame-corner c-tl" />
              <span className="flashcard-frame-corner c-tr" />
              <span className="flashcard-frame-corner c-bl" />
              <span className="flashcard-frame-corner c-br" />
            </div>

            <div className="flashcard-card-content archive-content-padding">
              {/* TOP SECTION */}
              <header className="summary-header">
                <div className="summary-badge-pill">
                  <span className="act-star">✦</span>
                  <span>ARCHIVE OF LIVING OBJECTS · MASTER REVISION</span>
                </div>
                <h1 className="summary-title">The Complete Python Memory Revision</h1>
                <p className="summary-subtitle">
                  Five important discoveries from our two museum mysteries, brought together in one final memory guide.
                </p>
                <div className="archive-gold-divider" aria-hidden="true" />
              </header>

              {/* EXPLORER ACHIEVEMENT CARD */}
              <div className="summary-curator-callout">
                <div className="curator-avatar-wrap">
                  <img
                    src={explorerAvatarSrc}
                    alt={displayName}
                    className="curator-avatar-img"
                  />
                </div>
                <div className="curator-callout-text">
                  <span className="curator-pill">CERTIFIED MEMORY EXPLORER</span>
                  <h2 className="curator-name">{displayName}</h2>
                  <p className="curator-praise">
                    You successfully solved the mysteries of shared references, mutation, shallow copying and reassignment in Python.
                  </p>
                </div>
              </div>

              {/* CORE MEMORY RULES (Visually Appealing Concept Grid) */}
              <section className="summary-rules-section" aria-label="Core Memory Rules">
                <div className="section-header-row">
                  <span className="section-gold-kicker">CORE MEMORY RULES</span>
                  <h3 className="section-subheading">Five Fundamental Truths</h3>
                </div>

                <div className="rules-cards-grid">
                  <div className="rule-card">
                    <div className="rule-card-header">
                      <span className="rule-icon">🏷️</span>
                      <h4 className="rule-title">Variables and References</h4>
                    </div>
                    <p className="rule-definition">"Names refer to objects."</p>
                  </div>

                  <div className="rule-card">
                    <div className="rule-card-header">
                      <span className="rule-icon">✍️</span>
                      <h4 className="rule-title">Mutation</h4>
                    </div>
                    <p className="rule-definition">"Changes an existing object in-place."</p>
                  </div>

                  <div className="rule-card">
                    <div className="rule-card-header">
                      <span className="rule-icon">👥</span>
                      <h4 className="rule-title">Aliasing</h4>
                    </div>
                    <p className="rule-definition">"Multiple names can refer to the same object."</p>
                  </div>

                  <div className="rule-card">
                    <div className="rule-card-header">
                      <span className="rule-icon">📄</span>
                      <h4 className="rule-title">Shallow Copying</h4>
                    </div>
                    <p className="rule-definition">"Creates a new outer container but may share nested objects."</p>
                  </div>

                  <div className="rule-card rule-card-wide">
                    <div className="rule-card-header">
                      <span className="rule-icon">🔄</span>
                      <h4 className="rule-title">Reassignment</h4>
                    </div>
                    <p className="rule-definition">"Changes which object a name refers to."</p>
                  </div>
                </div>
              </section>

              {/* FINAL VISUAL COMPARISON (Three Equal Visual Memory Maps) */}
              <section className="summary-comparison-section" aria-label="Final Visual Comparison">
                <div className="section-header-row">
                  <span className="section-gold-kicker">VISUAL REVISION</span>
                  <h3 className="section-subheading">Three Key Behaviors Compared</h3>
                </div>

                <div className="summary-comparison-grid">
                  {/* Pillar 1: Shared Object */}
                  <div className="comparison-box box-shared">
                    <div className="comp-header">
                      <span className="comp-icon">👥</span>
                      <h4 className="comp-title">1. Shared Object</h4>
                    </div>
                    <div className="comp-formula">Two names → One object</div>
                    <div className="comp-mini-map">
                      <div className="mini-tags">
                        <span className="mini-tag">a</span>
                        <span className="mini-tag">b</span>
                      </div>
                      <span className="mini-arrow">──►</span>
                      <div className="mini-object">[10, 20]</div>
                    </div>
                    <p className="comp-detail">
                      Both names refer to the exact same list. Modifying through either is visible through both.
                    </p>
                  </div>

                  {/* Pillar 2: Shallow Copy */}
                  <div className="comparison-box box-shallow">
                    <div className="comp-header">
                      <span className="comp-icon">📄</span>
                      <h4 className="comp-title">2. Shallow Copy</h4>
                    </div>
                    <div className="comp-formula">Two outer lists → Shared nested object</div>
                    <div className="comp-mini-map">
                      <div className="mini-outer-stack">
                        <span className="mini-outer">Outer 1</span>
                        <span className="mini-outer">Outer 2</span>
                      </div>
                      <span className="mini-arrow">──►</span>
                      <div className="mini-object mini-nested">[nested]</div>
                    </div>
                    <p className="comp-detail">
                      Outer lists are separate; nested mutable items remain shared between copies.
                    </p>
                  </div>

                  {/* Pillar 3: Reassignment */}
                  <div className="comparison-box box-reassign">
                    <div className="comp-header">
                      <span className="comp-icon">🔄</span>
                      <h4 className="comp-title">3. Reassignment</h4>
                    </div>
                    <div className="comp-formula">One name moves → Other name stays</div>
                    <div className="comp-mini-map">
                      <div className="mini-reassign-col">
                        <div className="mini-row"><span className="mini-tag">b</span><span className="mini-arrow">►</span><span className="mini-object">[10, 20]</span></div>
                        <div className="mini-row"><span className="mini-tag">a</span><span className="mini-arrow">►</span><span className="mini-object mini-blue">[100, 200]</span></div>
                      </div>
                    </div>
                    <p className="comp-detail">
                      Moves the name tag to a new object; leaves the original object completely untouched.
                    </p>
                  </div>
                </div>
              </section>

              {/* MIRA'S WARM CLOSING MESSAGE */}
              <div className="summary-mira-finale">
                <div className="mira-finale-avatar-wrap">
                  <img
                    src="/characters/mira-guide-portrait.png"
                    alt="Mira Museum Guide"
                    className="mira-finale-avatar"
                  />
                </div>
                <div className="mira-finale-text">
                  <span className="mira-finale-label">MIRA'S CLOSING FAREWELL</span>
                  <p className="mira-finale-quote">
                    "You followed the clues, explored the exhibits and solved both mysteries. Along the way, you discovered how Python names, objects and memory really work. You didn't just memorise definitions — you uncovered the answers yourself. Congratulations, explorer!"
                  </p>
                </div>
              </div>

              {/* SUMMARY ACTIONS (In-flow, never overlapping) */}
              <footer className="summary-footer-actions">
                <button
                  type="button"
                  className="disc-nav-btn disc-btn-prev"
                  onClick={() => handleJumpToCard(5)}
                  aria-label="Back to Discovery 5"
                >
                  <span className="nav-arrow">←</span>
                  <span>Previous Discovery</span>
                </button>

                <button
                  type="button"
                  className="disc-nav-btn disc-btn-restart"
                  onClick={onProceed}
                  aria-label="Restart Museum Journey"
                >
                  <span>Restart Journey ↺</span>
                </button>
              </footer>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default DiscoveryBoardScene;
