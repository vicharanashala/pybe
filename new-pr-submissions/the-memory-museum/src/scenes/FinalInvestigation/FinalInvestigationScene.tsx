import React, { useState, useMemo, useEffect } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { resetPageScroll } from '../../lib/scrollUtils';
import { getShuffledQuizOptions, type QuizChoiceLetter, type QuizOptionDef } from '../../lib/quizShuffler';
import '../../styles/finalInvestigation.css';
import '../../styles/reassignmentChamber.css';

interface Props {
  learnerName?: string;
  explorerProfile?: ExplorerProfile;
  onProceed: () => void;
  onBack: () => void;
}

type SceneView = 'opening' | 'quiz' | 'transition';

interface FinalQuestionDef {
  id: number;
  clueNumber: number;
  title: string;
  context?: string;
  prompt: string;
  codeSnippet: string;
  isOptionCode?: boolean;
  optionsKey: string;
  rawOptions: QuizOptionDef<string>[];
}

const Q1_OPTIONS: QuizOptionDef<string>[] = [
  {
    id: 'both_same',
    label: 'Both names refer to the same list.',
    isCorrect: true,
    explanation: 'Exactly! Both names lead to one shared list.',
  },
  {
    id: 'separate_lists',
    label: 'Python creates two separate lists.',
    isCorrect: false,
    explanation: 'Assignment (=) never creates a copy of a list. It only binds a second name to the exact same list object.',
  },
  {
    id: 'name_refers_name',
    label: 'The name second refers to the name first, not the list.',
    isCorrect: false,
    explanation: 'In Python, variable names never refer to other names. The right-hand expression evaluates to the list object, and second is bound directly to that object.',
  },
  {
    id: 'list_moved',
    label: 'The list is moved to second, leaving first empty.',
    isCorrect: false,
    explanation: 'Assignment does not move or empty existing objects. The list remains untouched, and first continues to refer to it.',
  },
];

const Q2_OPTIONS: QuizOptionDef<string>[] = [
  {
    id: 'four_items',
    label: '[10, 20, 30, 40]',
    isCorrect: true,
    explanation: 'Wonderful! You changed the shared list through the second name, so the first name sees the change too.',
  },
  {
    id: 'three_items',
    label: '[10, 20, 30]',
    isCorrect: false,
    explanation: 'first and second refer to the very same list in memory. Mutating the list via second.append(40) modifies the shared object, so first also shows [10, 20, 30, 40].',
  },
  {
    id: 'single_item',
    label: '[40]',
    isCorrect: false,
    explanation: 'append(40) adds 40 to the end of the existing elements in place. It does not replace the list with just [40].',
  },
  {
    id: 'none_val',
    label: 'None',
    isCorrect: false,
    explanation: 'While the append() method returns None, the list object itself is modified in place and now holds [10, 20, 30, 40].',
  },
];

const Q3_OPTIONS: QuizOptionDef<string>[] = [
  {
    id: 'unmodified',
    label: '[10, 20, 30]',
    isCorrect: true,
    explanation:
      'copy() creates an independent outer list, so modifying second does not affect first.',
  },
  {
    id: 'both_modified',
    label: '[10, 20, 30, 40]',
    isCorrect: false,
    explanation:
      'second = first.copy() creates a separate duplicate. Unlike second = first, appending to second does not affect first.',
  },
  {
    id: 'single_item',
    label: '[40]',
    isCorrect: false,
    explanation:
      'The original list was not overwritten. first still contains its original elements [10, 20, 30].',
  },
  {
    id: 'none_val',
    label: 'None',
    isCorrect: false,
    explanation:
      'first remains securely bound to [10, 20, 30]. It does not become None.',
  },
];

const Q4_OPTIONS: QuizOptionDef<string>[] = [
  {
    id: 'shared_inner',
    label: '[[1, 2, 99], [3, 4]]',
    isCorrect: true,
    explanation: 'The outer lists are separate, but the nested list is shared.',
  },
  {
    id: 'unmodified',
    label: '[[1, 2], [3, 4]]',
    isCorrect: false,
    explanation:
      'original.copy() only makes a shallow copy of the outer list. The inner list [1, 2] is shared between both, so appending to copied[0] also modifies original[0].',
  },
  {
    id: 'appended_outer',
    label: '[[1, 2], [3, 4], 99]',
    isCorrect: false,
    explanation:
      'copied[0].append(99) appends into the inner list at index 0, not to the outer list.',
  },
  {
    id: 'both_inner_modified',
    label: '[[1, 2, 99], [3, 4, 99]]',
    isCorrect: false,
    explanation:
      'Only the nested list at index 0 was modified. The inner list at index 1 ([3, 4]) remains unchanged.',
  },
];

const QUESTIONS: FinalQuestionDef[] = [
  {
    id: 1,
    clueNumber: 1,
    title: 'Question 1 — Two Names',
    context: 'Two name tags point to the same notebook.',
    prompt: 'In Python, what happens when we write:',
    codeSnippet: 'first = [10, 20, 30]\nsecond = first',
    isOptionCode: false,
    optionsKey: 'mystery1_final_q1',
    rawOptions: Q1_OPTIONS,
  },
  {
    id: 2,
    clueNumber: 2,
    title: 'Question 2 — Changing the Notebook',
    context: 'Look at how the shared list is updated in place.',
    prompt: 'What will first show?',
    codeSnippet: 'first = [10, 20, 30]\nsecond = first\n\nsecond.append(40)',
    isOptionCode: true,
    optionsKey: 'mystery1_final_q2',
    rawOptions: Q2_OPTIONS,
  },
  {
    id: 3,
    clueNumber: 3,
    title: 'Question 3 — Making a Copy',
    context: 'A photocopy creates an independent outer list.',
    prompt: 'What will first show?',
    codeSnippet: 'first = [10, 20, 30]\nsecond = first.copy()\n\nsecond.append(40)',
    isOptionCode: true,
    optionsKey: 'mystery1_final_q3',
    rawOptions: Q3_OPTIONS,
  },
  {
    id: 4,
    clueNumber: 4,
    title: 'Question 4 — The Nested List Mystery',
    context: 'A shallow copy was made, but watch what happens to nested lists.',
    prompt: 'What will original show?',
    codeSnippet: 'original = [[1, 2], [3, 4]]\ncopied = original.copy()\n\ncopied[0].append(99)',
    isOptionCode: true,
    optionsKey: 'mystery1_final_q4',
    rawOptions: Q4_OPTIONS,
  },
];

interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

export const FinalInvestigationScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  const [currentView, setCurrentView] = useState<SceneView>('opening');
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [answersByQuestion, setAnswersByQuestion] = useState<Record<number, QuizChoiceLetter | null>>({});
  const [isAdvancing, setIsAdvancing] = useState(false);

  // Memoize shuffled options for each question so order is stable across navigations
  const questionOptions = useMemo(() => {
    return QUESTIONS.map((q) => getShuffledQuizOptions(q.optionsKey, q.rawOptions));
  }, []);

  const currentQ = QUESTIONS[questionIdx];
  const currentOptions = questionOptions[questionIdx];
  const selectedAnswer = answersByQuestion[questionIdx] ?? null;
  const selectedOption = useMemo(
    () => currentOptions.find((o) => o.letter === selectedAnswer) ?? null,
    [currentOptions, selectedAnswer]
  );
  const isAnswerCorrect = selectedOption?.isCorrect ?? false;

  // Reset scroll whenever switching between opening and quiz or advancing questions
  useEffect(() => {
    resetPageScroll();
  }, [currentView, questionIdx]);

  // Floating ambient golden particles in museum light
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: 18 + Math.random() * 64,
      top: 10 + Math.random() * 65,
      size: 2.5 + Math.random() * 3.5,
      duration: 5.5 + Math.random() * 6.5,
      delay: Math.random() * 4,
      opacity: 0.25 + Math.random() * 0.55,
    }));
  }, []);

  // Determine explorer full avatar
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

  const handleStartInvestigation = () => {
    setCurrentView('quiz');
    setQuestionIdx(0);
  };

  const handleSelectOption = (opt: QuizChoiceLetter) => {
    setAnswersByQuestion((prev) => ({
      ...prev,
      [questionIdx]: opt,
    }));
  };

  const handlePrevQuestion = () => {
    if (questionIdx > 0) {
      setQuestionIdx((prev) => prev - 1);
    } else {
      setCurrentView('opening');
    }
  };

  const handleFinalProceed = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    setTimeout(() => {
      onProceed();
    }, 450);
  };

  const handleNextQuestion = () => {
    if (questionIdx < QUESTIONS.length - 1) {
      setQuestionIdx((prev) => prev + 1);
    } else {
      // Question 4 completed: navigate to transition bridge
      setCurrentView('transition');
    }
  };

  // ══════════════════════════════════════════════════════════════════════════
  // VIEW 2 — CENTRED "TEST YOUR UNDERSTANDING" QUESTION CARD
  // Matches the exact design language of the Reassignment Chamber quiz screen
  // ══════════════════════════════════════════════════════════════════════════
  if (currentView === 'quiz') {
    return (
      <div
        className={`story-stage-viewport chamber-quiz-viewport ${
          isAdvancing ? 'scene-transitioning-out' : ''
        }`}
        role="region"
        aria-label={`Mystery 1 Knowledge Check: Question ${currentQ.id} of ${QUESTIONS.length}`}
      >
        <div className="chamber-scroll-frame">
          <div className="quiz-stage-card">
            {/* Museum Header Badge */}
            <div className="concept-badge-row">
              <span className="concept-museum-pill">
                <span className="pill-star">✦</span>
                MYSTERY 1 KNOWLEDGE CHECK · QUESTION {currentQ.id} OF {QUESTIONS.length}
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="quiz-hero-title">Test Your Understanding</h1>
            <p className="quiz-intro-copy">
              {currentQ.context || 'Look at this Python code carefully and test your understanding.'}
            </p>

            {/* Code Challenge Card with Plum Background */}
            <div className="quiz-code-card">
              <div className="code-header-row">
                <span className="card-micro-label">CODE SNIPPET</span>
                <span className="code-lang-tag">Python 3</span>
              </div>
              <pre className="quiz-code-block">
                <code>{currentQ.codeSnippet}</code>
              </pre>
            </div>

            {/* Question Heading */}
            <h2 className="quiz-question-prompt">
              {currentQ.prompt}
            </h2>

            {/* Answer Options Grid */}
            <div className="quiz-options-grid" role="radiogroup" aria-label="Answer options">
              {currentOptions.map((opt) => {
                const isSelected = selectedAnswer === opt.letter;
                const isCorrect = isAnswerCorrect && isSelected;
                const isIncorrect = isSelected && !isAnswerCorrect;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isAnswerCorrect}
                    className={`quiz-option-card ${
                      isCorrect
                        ? 'quiz-option-correct'
                        : isIncorrect
                        ? 'quiz-option-incorrect'
                        : ''
                    }`}
                    onClick={() => handleSelectOption(opt.letter)}
                  >
                    <span className="option-badge">{opt.letter}</span>
                    <span className={currentQ.isOptionCode ? 'option-code-text' : 'option-plain-text'}>
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Feedback Slot */}
            {selectedOption && (
              <div className="quiz-feedback-box">
                {isAnswerCorrect ? (
                  <div className="feedback-container feedback-box-success" role="status">
                    <span className="feedback-sparkle-icon">✦</span>
                    <div>
                      <strong className="feedback-headline">Correct!</strong>
                      <p className="feedback-copy">{selectedOption.explanation}</p>
                    </div>
                  </div>
                ) : (
                  <div className="feedback-container feedback-box-hint" role="status">
                    <span className="feedback-sparkle-icon">💡</span>
                    <div>
                      <strong className="feedback-headline">Take another look!</strong>
                      <p className="feedback-copy">{selectedOption.explanation}</p>
                      <button
                        type="button"
                        className="feedback-retry-btn"
                        onClick={() => {
                          setAnswersByQuestion((prev) => ({
                            ...prev,
                            [questionIdx]: null,
                          }));
                        }}
                        style={{
                          marginTop: '8px',
                          background: 'transparent',
                          border: '1px solid #A47ACB',
                          color: '#653E87',
                          borderRadius: '8px',
                          padding: '4px 12px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        ↺ Try again
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Navigation Actions Row */}
            <div className="concept-reveal-bottom-bar">
              <button
                type="button"
                className="museum-nav-btn concept-btn-return"
                onClick={handlePrevQuestion}
                aria-label="Return to previous screen"
              >
                <span className="nav-btn-arrow">←</span>
                <span>{questionIdx === 0 ? 'Review Opening' : 'Previous Question'}</span>
              </button>

              {isAnswerCorrect && (
                <button
                  type="button"
                  className="museum-nav-btn concept-btn-continue"
                  onClick={handleNextQuestion}
                  disabled={isAdvancing}
                  aria-label={
                    questionIdx < QUESTIONS.length - 1
                      ? 'Next knowledge-check question'
                      : 'Continue to Next Mystery'
                  }
                >
                  <span>
                    {questionIdx < QUESTIONS.length - 1
                      ? 'Next Knowledge Question'
                      : 'Continue to Next Mystery'}
                  </span>
                  <span className="nav-btn-arrow">→</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // VIEW 3 — TRANSITION TO THE REASSIGNMENT CHAMBER
  // Natural story bridge connecting shared references to reassignment
  // ══════════════════════════════════════════════════════════════════════════
  if (currentView === 'transition') {
    return (
      <div
        className={`story-stage-viewport final-investigation-viewport ${
          isAdvancing ? 'scene-transitioning-out' : ''
        }`}
        role="region"
        aria-label="Scene: Transition to The Reassignment Chamber"
      >
        {/* Background Layer: Grand Exhibit Table with Notebooks, Magnifying Glass & Scroll */}
        <div className="investigation-bg-wrapper">
          <img
            src="/images/final-investigation-exhibits.jpg"
            alt="The Memory Museum grand exhibit table"
            className="investigation-bg-image"
            draggable={false}
          />
          <div className="investigation-lighting-grade" aria-hidden="true" />
          <div className="investigation-sunlight-beam" aria-hidden="true" />
          <div className="investigation-exhibit-overlays" aria-hidden="true">
            <div className="table-connection-pulse" />
          </div>
        </div>

        {/* Ambient Floating Particles */}
        <div className="investigation-particles-container" aria-hidden="true">
          {particles.map((p) => (
            <span
              key={p.id}
              className="investigation-particle"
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

        {/* Foreground Explorer Character Staging (Bottom-Left) */}
        <div
          className="investigation-explorer-stage"
          aria-label={`${displayName} the explorer observing the transition to the next chamber`}
        >
          <div className="character-contact-shadow" aria-hidden="true" />
          <img
            src={explorerImage}
            alt={`${displayName} the explorer`}
            className="investigation-explorer-art"
            draggable={false}
          />
        </div>

        {/* Bottom-Left Navigation: Previous Button (Returns to Quiz Question 4) */}
        <button
          type="button"
          className="museum-nav-btn nav-btn-prev"
          onClick={() => {
            setCurrentView('quiz');
            setQuestionIdx(QUESTIONS.length - 1);
          }}
          disabled={isAdvancing}
          aria-label="Return to previous question"
        >
          <span className="nav-btn-arrow">←</span>
          <span className="nav-btn-text">Previous</span>
        </button>

        {/* Transition Dialogue Panel (Right-Hand Side) */}
        <aside
          className="investigation-dialogue-panel transition-dialogue-panel"
          aria-label="Mira's bridge to the Reassignment Chamber"
        >
          {/* Delicate Frame Border */}
          <div className="investigation-frame-border" aria-hidden="true">
            <span className="investigation-frame-corner c-tl" />
            <span className="investigation-frame-corner c-tr" />
            <span className="investigation-frame-corner c-bl" />
            <span className="investigation-frame-corner c-br" />
          </div>

          <div className="investigation-panel-content">
            {/* Header: Mira Speaker */}
            <div className="investigation-speaker-row">
              <img
                src="/characters/mira-guide-portrait.png"
                alt="Mira"
                className="investigation-speaker-avatar"
              />
              <div className="investigation-speaker-meta">
                <h2 className="investigation-speaker-name">Mira</h2>
                <span className="investigation-speaker-role">MUSEUM GUIDE · EXHIBIT TRANSITION</span>
              </div>
            </div>

            {/* Mira Dialogue: Discoveries & Next Mystery Question */}
            <div className="investigation-dialogue-flow">
              <p className="dialogue-line">
                "We've uncovered something fascinating! Names can share the same notebook, and even a photocopy can have shared pages inside."
              </p>
              <p className="dialogue-line" style={{ marginTop: '8px' }}>
                "But I have one more question. What happens when a name tag moves away from one notebook and attaches itself to another?"
              </p>
            </div>

            {/* Visual Hint: Two Notebooks and Moving Name Tag */}
            <div className="transition-visual-hint" aria-hidden="true">
              <div className="hint-notebook hint-notebook-red">
                <div className="hint-notebook-spine" />
                <div className="hint-notebook-cover">
                  <span className="hint-notebook-tag-socket">🏷️ b</span>
                  <span className="hint-notebook-val">[10, 20]</span>
                </div>
              </div>

              <div className="hint-trajectory-col">
                <svg className="hint-trajectory-svg" viewBox="0 0 120 32" fill="none">
                  <path
                    d="M 10 22 Q 60 4 110 22"
                    stroke="#8052AD"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                  />
                  <polygon points="107,18 115,22 107,26" fill="#8052AD" />
                </svg>
                <div className="hint-moving-tag">
                  <span className="hint-tag-string" />
                  <span className="hint-tag-label">a</span>
                </div>
              </div>

              <div className="hint-notebook hint-notebook-blue">
                <div className="hint-notebook-spine" />
                <div className="hint-notebook-cover">
                  <span className="hint-notebook-tag-socket hint-empty-socket">⋯</span>
                  <span className="hint-notebook-val">[50, 100]</span>
                </div>
              </div>
            </div>

            {/* Title of the Next Exhibit */}
            <div className="transition-next-exhibit-section">
              <span className="transition-exhibit-badge">
                <span className="pill-star">✦</span> NEXT EXHIBIT
              </span>
              <h3 className="transition-exhibit-title">The Reassignment Chamber</h3>
            </div>

            {/* Single Clear CTA */}
            <div className="investigation-action-stage">
              <button
                type="button"
                className="begin-investigation-cta-btn transition-proceed-btn"
                onClick={handleFinalProceed}
                disabled={isAdvancing}
                aria-label="Enter the Reassignment Chamber"
              >
                <span className="cta-label">Enter the Reassignment Chamber</span>
                <span className="nav-btn-arrow">→</span>
                <span className="cta-radiant-glow" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // VIEW 1 — VISUAL OPENING & BRIEFING EXHIBIT
  // Full-screen background showing the two open notebooks, magnifying glass & scroll
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className={`story-stage-viewport final-investigation-viewport ${isAdvancing ? 'scene-transitioning-out' : ''}`}
      role="region"
      aria-label="Scene: Final Investigation of The Notebook Mystery"
    >
      {/* ── Background Layer: Grand Exhibit Table with Notebooks, Magnifying Glass & Scroll ── */}
      <div className="investigation-bg-wrapper">
        <img
          src="/images/final-investigation-exhibits.jpg"
          alt="Two open ornate notebooks on purple velvet table with magnifying glass, parchment scroll, and glowing connection between inner leaf cards"
          className="investigation-bg-image"
          draggable={false}
        />
        <div className="investigation-lighting-grade" aria-hidden="true" />
        <div className="investigation-sunlight-beam" aria-hidden="true" />

        {/* Exhibit Table Overlays */}
        <div className="investigation-exhibit-overlays" aria-hidden="true">
          <div className="table-connection-pulse" />
        </div>
      </div>

      {/* ── Ambient Floating Particles ── */}
      <div className="investigation-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="investigation-particle"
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

      {/* ── Foreground Explorer Character Staging (Bottom-Left) ── */}
      <div
        className="investigation-explorer-stage"
        aria-label={`${displayName} the explorer observing the investigation table`}
      >
        <div className="character-contact-shadow" aria-hidden="true" />
        <img
          src={explorerImage}
          alt={`${displayName} the explorer`}
          className="investigation-explorer-art"
          draggable={false}
        />
      </div>

      {/* ── Bottom-Left Navigation: Previous Button ── */}
      <button
        type="button"
        className="museum-nav-btn nav-btn-prev"
        onClick={onBack}
        disabled={isAdvancing}
        aria-label="Return to previous screen"
      >
        <span className="nav-btn-arrow">←</span>
        <span className="nav-btn-text">Previous</span>
      </button>

      {/* ── VIEW 1: OPENING DIALOGUE CARD (Right-Hand Side) ── */}
      <aside
        className="investigation-dialogue-panel"
        aria-label="Mira's investigation briefing"
      >
        {/* Delicate Frame Border */}
        <div className="investigation-frame-border" aria-hidden="true">
          <span className="investigation-frame-corner c-tl" />
          <span className="investigation-frame-corner c-tr" />
          <span className="investigation-frame-corner c-bl" />
          <span className="investigation-frame-corner c-br" />
        </div>

        <div className="investigation-panel-content">
          {/* Header: Mira Speaker */}
          <div className="investigation-speaker-row">
            <img
              src="/characters/mira-guide-portrait.png"
              alt="Mira"
              className="investigation-speaker-avatar"
            />
            <div className="investigation-speaker-meta">
              <h2 className="investigation-speaker-name">Mira</h2>
              <span className="investigation-speaker-role">MUSEUM GUIDE · MYSTERY 1 KNOWLEDGE CHECK</span>
            </div>
          </div>

          {/* Briefing Speech */}
          <div className="investigation-dialogue-flow">
            <p className="dialogue-line">
              "We've uncovered some surprising things about these notebooks! Before we move to the next exhibit, let's see how much you've discovered. Can you solve a few questions on your own?"
            </p>
          </div>

          {/* Checklist of Discoveries */}
          <div className="investigation-recap-box">
            <div className="recap-header">
              <span className="recap-star">✦</span>
              <span>WHAT YOU'VE EXPLORED</span>
            </div>
            <ul className="recap-list">
              <li>Two names connected to one notebook</li>
              <li>Changing the notebook through either name</li>
              <li>Making a separate photocopy</li>
              <li>Discovering that a shallow copy can still share nested objects</li>
            </ul>
          </div>

          {/* CTA Button */}
          <div className="investigation-action-stage">
            <button
              type="button"
              className="begin-investigation-cta-btn"
              onClick={handleStartInvestigation}
              aria-label="Begin the investigation"
            >
              <span className="cta-sparkle">🔍</span>
              <span className="cta-label">Begin the Investigation →</span>
              <span className="cta-radiant-glow" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default FinalInvestigationScene;
