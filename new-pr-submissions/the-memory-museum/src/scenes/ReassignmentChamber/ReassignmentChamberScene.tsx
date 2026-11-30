import React, { useState, useMemo, useEffect } from 'react';
import type { ExplorerProfile } from '../../types';
import { EXPLORER_AVATARS } from '../../data/explorerAvatars';
import { resetPageScroll } from '../../lib/scrollUtils';
import { getShuffledQuizOptions, type QuizChoiceLetter, type QuizOptionDef } from '../../lib/quizShuffler';
import '../../styles/reassignmentChamber.css';

interface Props {
  learnerName?: string;
  explorerProfile?: ExplorerProfile;
  onProceed: () => void;
  onBack: () => void;
}

type ChamberStage = 'visual_mystery' | 'concept_discovery' | 'knowledge_check';

interface Particle {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

interface StoryQuestionDef {
  id: number;
  prompt: string;
  optionsKey: string;
  rawOptions: QuizOptionDef[];
}

const STAGE1_STORY_QUESTIONS: StoryQuestionDef[] = [
  {
    id: 1,
    prompt: 'When the name tag a moves to the blue notebook, what happens to the original red notebook?',
    optionsKey: 'reassignment_story_q1',
    rawOptions: [
      {
        id: 'stays_and_b_points',
        label: (
          <>
            The red notebook stays where it is, and <strong>b</strong> still points to it.
          </>
        ),
        isCorrect: true,
        explanation:
          'The original red notebook is still there. The name tag b still identifies it.',
      },
      {
        id: 'disappears',
        label: 'The red notebook disappears because no name tag points to it.',
        isCorrect: false,
        explanation:
          "The red notebook doesn't disappear—and notice that name tag b is still pointing directly to it on its pedestal.",
      },
    ],
  },
  {
    id: 2,
    prompt: 'Now that name tag a is on the blue notebook, does moving the name tag change what is written inside the red notebook?',
    optionsKey: 'reassignment_story_q2',
    rawOptions: [
      {
        id: 'never_changes_object',
        label: 'No, moving a name tag never changes what is written inside an object.',
        isCorrect: true,
        explanation:
          'Exactly! Moving a name tag only changes where the tag points. The red notebook itself is completely untouched.',
      },
      {
        id: 'swapped_content',
        label: 'Yes, whatever is in the blue notebook overwrites the red notebook.',
        isCorrect: false,
        explanation:
          'Objects do not exchange or overwrite contents when names are reassigned. Each notebook keeps its own data.',
      },
    ],
  },
];

interface ChamberQuizDef {
  id: number;
  title: string;
  context: string;
  codeSnippet: string;
  prompt: React.ReactNode;
  optionsKey: string;
  rawOptions: QuizOptionDef[];
}

const STAGE3_QUESTIONS: ChamberQuizDef[] = [
  {
    id: 1,
    title: 'Question 1 — Reassigning a Variable',
    context: 'Look at this Python code carefully. What happens when we reassign a?',
    codeSnippet: 'a = [5, 10]\nb = a\na = [50, 100]',
    prompt: (
      <>
        What does <code>b</code> contain?
      </>
    ),
    optionsKey: 'reassignment_kc_q1',
    rawOptions: [
      {
        id: 'original_list',
        label: '[5, 10]',
        isCorrect: true,
        explanation:
          'Exactly! Reassigning a moves its name tag to [50, 100], while b still refers to the original list [5, 10].',
      },
      {
        id: 'reassigned_list',
        label: '[50, 100]',
        isCorrect: false,
        explanation:
          'We assigned a new list to a, but variable b was not reassigned. It still points to [5, 10].',
      },
      {
        id: 'combined_list',
        label: '[5, 10, 50, 100]',
        isCorrect: false,
        explanation:
          'Reassignment replaces which object a points to; it does not append or combine lists.',
      },
      {
        id: 'none_val',
        label: 'None',
        isCorrect: false,
        explanation:
          'The original list was not cleared or deleted. Variable b remains securely bound to [5, 10].',
      },
    ],
  },
  {
    id: 2,
    title: 'Question 2 — Reassignment vs Mutation',
    context: 'Trace the names carefully after both reassignment and mutation.',
    codeSnippet: 'x = [1, 2]\ny = x\nx = [3, 4]\ny.append(5)',
    prompt: (
      <>
        What does <code>print(x)</code> output?
      </>
    ),
    optionsKey: 'reassignment_kc_q2',
    rawOptions: [
      {
        id: 'new_x',
        label: '[3, 4]',
        isCorrect: true,
        explanation:
          'x was reassigned to [3, 4]. When y was mutated with append(5), it changed the original list [1, 2, 5], not x!',
      },
      {
        id: 'original_mutated',
        label: '[1, 2, 5]',
        isCorrect: false,
        explanation:
          '[1, 2, 5] is what y points to! But x was reassigned to a brand-new list [3, 4].',
      },
      {
        id: 'both_affected',
        label: '[3, 4, 5]',
        isCorrect: false,
        explanation:
          'y.append(5) only appends to the list that y points to. Variable x points to [3, 4], which was never appended.',
      },
      {
        id: 'all_combined',
        label: '[1, 2, 3, 4, 5]',
        isCorrect: false,
        explanation:
          'Lists are separate objects in memory. They do not merge when one is reassigned and the other mutated.',
      },
    ],
  },
  {
    id: 3,
    title: 'Question 3 — Reassigning Numbers',
    context: 'Reassignment works the same way for numbers and text as it does for lists.',
    codeSnippet: 'num1 = 100\nnum2 = num1\nnum1 = 200\nprint(num2)',
    prompt: (
      <>
        What is printed by <code>print(num2)</code>?
      </>
    ),
    optionsKey: 'reassignment_kc_q3',
    rawOptions: [
      {
        id: 'val_100',
        label: '100',
        isCorrect: true,
        explanation:
          'Exactly! Reassigning num1 = 200 moves the name tag num1 to 200. The name tag num2 continues to point to 100.',
      },
      {
        id: 'val_200',
        label: '200',
        isCorrect: false,
        explanation:
          'Only num1 was reassigned to 200. Reassigning one variable never alters what other variables refer to.',
      },
      {
        id: 'val_300',
        label: '300',
        isCorrect: false,
        explanation:
          'Assignment with = never adds or calculates numbers unless + is used.',
      },
      {
        id: 'val_none',
        label: 'None',
        isCorrect: false,
        explanation:
          'Variable num2 is still bound to 100. It does not become None.',
      },
    ],
  },
  {
    id: 4,
    title: 'Question 4 — Memory Object Principle',
    context: 'Think about what happens to objects in memory when variables are reassigned.',
    codeSnippet: 'first = ["ruby", "emerald"]\nsecond = first\nfirst = ["diamond"]',
    prompt: (
      <>
        What happened to the list <code>['ruby', 'emerald']</code> in memory?
      </>
    ),
    optionsKey: 'reassignment_kc_q4',
    rawOptions: [
      {
        id: 'remains_memory',
        label: 'It remains in memory, and second still refers to it.',
        isCorrect: true,
        explanation:
          'Reassignment changes where name tag first points. The original list is completely unchanged, and second still identifies it.',
      },
      {
        id: 'transformed',
        label: "It was transformed into ['diamond'].",
        isCorrect: false,
        explanation:
          'Reassignment never transforms an existing object into another object. It only moves a name tag.',
      },
      {
        id: 'deleted',
        label: 'It was deleted from memory because first moved away.',
        isCorrect: false,
        explanation:
          'Because second is still pointing to it, the list is safe and remains alive in memory.',
      },
      {
        id: 'merged',
        label: "It was merged into ['ruby', 'emerald', 'diamond'].",
        isCorrect: false,
        explanation:
          'Reassignment does not merge lists. The two lists remain distinct objects in memory.',
      },
    ],
  },
];

export const ReassignmentChamberScene: React.FC<Props> = ({
  learnerName = 'Explorer',
  explorerProfile,
  onProceed,
  onBack,
}) => {
  // Current stage in the strict 3-stage journey
  const [stage, setStage] = useState<ChamberStage>('visual_mystery');

  // Stage 1 (Visual Mystery): Name Tag 'a' position & prediction
  const [tagPosition, setTagPosition] = useState<'red' | 'moving' | 'blue'>('blue');
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [stage1QIdx, setStage1QIdx] = useState<number>(0);
  const [stage1Choice, setStage1Choice] = useState<QuizChoiceLetter | null>(null);

  // Stage 3 (Knowledge Check): Quiz state
  const [stage3QIdx, setStage3QIdx] = useState<number>(0);
  const [stage3Answers, setStage3Answers] = useState<Record<number, QuizChoiceLetter | null>>({});
  const stage3Choice = stage3Answers[stage3QIdx] ?? null;

  // Advance transition flag
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);

  // Stage 1 story options & validation
  const stage1OptionsList = useMemo(() => {
    return STAGE1_STORY_QUESTIONS.map((q) =>
      getShuffledQuizOptions(q.optionsKey, q.rawOptions)
    );
  }, []);
  const currentStage1Q = STAGE1_STORY_QUESTIONS[stage1QIdx];
  const stage1Options = stage1OptionsList[stage1QIdx];
  const selectedStage1Option = useMemo(
    () => stage1Options.find((o) => o.letter === stage1Choice) ?? null,
    [stage1Options, stage1Choice]
  );
  const isStage1Correct = selectedStage1Option?.isCorrect ?? false;

  // Stage 3 knowledge-check options & validation
  const stage3OptionsList = useMemo(() => {
    return STAGE3_QUESTIONS.map((q) =>
      getShuffledQuizOptions(q.optionsKey, q.rawOptions)
    );
  }, []);
  const currentStage3Q = STAGE3_QUESTIONS[stage3QIdx];
  const stage3Options = stage3OptionsList[stage3QIdx];
  const selectedStage3Option = useMemo(
    () => stage3Options.find((o) => o.letter === stage3Choice) ?? null,
    [stage3Options, stage3Choice]
  );
  const isStage3Correct = selectedStage3Option?.isCorrect ?? false;

  // Reset scroll whenever switching between exhibit, concept discovery, and knowledge check questions
  useEffect(() => {
    resetPageScroll();
  }, [stage, stage1QIdx, stage3QIdx]);

  // Ambient particles
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: 10 + Math.random() * 80,
      top: 10 + Math.random() * 80,
      size: 2.5 + Math.random() * 3.5,
      duration: 5.5 + Math.random() * 6.5,
      delay: Math.random() * 4,
      opacity: 0.25 + Math.random() * 0.55,
    }));
  }, []);

  // Transparent explorer avatar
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



  // Tag 'a' animation trigger
  const handleTriggerMove = (target: 'red' | 'blue') => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTagPosition('moving');

    setTimeout(() => {
      setTagPosition(target);
      setIsAnimating(false);
    }, 1600);
  };

  // Backward navigation across the stages and multi-part questions
  const handleStepBack = () => {
    if (stage === 'knowledge_check') {
      if (stage3QIdx > 0) {
        setStage3QIdx((prev) => prev - 1);
      } else {
        setStage('concept_discovery');
      }
    } else if (stage === 'concept_discovery') {
      setStage('visual_mystery');
    } else {
      if (stage1QIdx > 0) {
        setStage1QIdx(0);
        setStage1Choice(null);
      } else {
        onBack();
      }
    }
  };

  // Final navigation to Discovery Board
  const handleFinalProceed = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    setTimeout(() => {
      onProceed();
    }, 450);
  };

  // ══════════════════════════════════════════════════════════════════════════
  // STAGE 2 — FULL-SCREEN CONCEPT DISCOVERY
  // One dedicated full-screen explanation following the exact teaching sequence
  // ══════════════════════════════════════════════════════════════════════════
  if (stage === 'concept_discovery') {
    return (
      <div
        className={`story-stage-viewport chamber-concept-viewport ${
          isAdvancing ? 'scene-transitioning-out' : ''
        }`}
        role="region"
        aria-label="Stage 2: Full-Screen Concept Discovery"
      >
        <div className="chamber-scroll-frame">
          <div className="chamber-content-stack">
            {/* Museum Header Badge */}
            <div className="concept-badge-row">
              <span className="concept-museum-pill">
                <span className="pill-star">✦</span>
                STAGE 2 OF 3 · FULL-SCREEN CONCEPT DISCOVERY
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="concept-hero-title">
              Only the Name Tag Moved!
            </h1>

            {/* 1. Everyday Situation */}
            <div className="concept-card concept-everyday-card">
              <span className="card-micro-label">THE EVERYDAY SITUATION</span>
              <p className="everyday-text">
                The original red notebook did not move or change. Only the name tag <strong>a</strong> moved to the blue notebook. The other name tag <strong>b</strong> still identifies the original notebook.
              </p>
            </div>

            {/* 2. Python Term Reveal */}
            <div className="concept-card concept-term-card">
              <span className="card-micro-label">PYTHON CORE TERM</span>
              <h2 className="term-keyword-title">REASSIGNMENT</h2>
              <p className="term-main-definition">
                "Reassignment happens when a variable name is made to refer to a different object."
              </p>
            </div>

            {/* 3. One Accurate Python Example */}
            <div className="concept-card concept-code-card">
              <div className="code-header-row">
                <span className="card-micro-label">PYTHON EXAMPLE</span>
                <span className="code-lang-tag">Python 3</span>
              </div>
              <pre className="concept-code-block">
                <code>{`a = [10, 20]
b = a

a = [100, 200]

print(a)
print(b)`}</code>
              </pre>
              <div className="code-output-box">
                <span className="output-label">Output:</span>
                <pre className="output-text">
                  <code>{`[100, 200]
[10, 20]`}</code>
                </pre>
              </div>
            </div>

            {/* 4. One Clear Before-and-After Memory Map */}
            <div className="concept-card concept-memory-map-card">
              <span className="card-micro-label">MEMORY MAP: BEFORE & AFTER</span>
              <div className="memory-diagram-row">
                {/* BEFORE STATE */}
                <div className="memory-state-col">
                  <span className="state-badge">BEFORE</span>
                  <div className="memory-graph-box">
                    <div className="names-stack">
                      <span className="tag-chip">a</span>
                      <span className="tag-chip">b</span>
                    </div>
                    <div className="pointer-arrow">──►</div>
                    <div className="memory-obj red-obj">
                      <span className="obj-label">Red notebook</span>
                      <span className="obj-data">[10, 20]</span>
                    </div>
                  </div>
                </div>

                <div className="memory-state-divider">➔</div>

                {/* AFTER STATE */}
                <div className="memory-state-col">
                  <span className="state-badge state-badge-active">AFTER</span>
                  <div className="memory-graph-box split-graph">
                    <div className="graph-link">
                      <span className="tag-chip">b</span>
                      <span className="pointer-arrow">──►</span>
                      <div className="memory-obj red-obj">
                        <span className="obj-label">Red notebook</span>
                        <span className="obj-data">[10, 20]</span>
                      </div>
                    </div>
                    <div className="graph-link">
                      <span className="tag-chip tag-chip-blue">a</span>
                      <span className="pointer-arrow">──►</span>
                      <div className="memory-obj blue-obj">
                        <span className="obj-label">Blue notebook</span>
                        <span className="obj-data">[100, 200]</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. One Concise Takeaway */}
            <div className="concept-card concept-takeaway-card">
              <div className="takeaway-badge-row">
                <span className="takeaway-star">✦</span>
                <span className="takeaway-kicker">KEY TAKEAWAY</span>
              </div>
              <p className="takeaway-lead">
                Reassignment changes which object a name refers to. It does not change the original object.
              </p>
            </div>

            {/* Bottom Actions Row */}
            <div className="concept-reveal-bottom-bar">
              <button
                type="button"
                className="museum-nav-btn concept-btn-return"
                onClick={handleStepBack}
              >
                <span className="nav-btn-arrow">←</span>
                <span>Return to Exhibit</span>
              </button>
              <button
                type="button"
                className="museum-nav-btn concept-btn-continue"
                onClick={() => setStage('knowledge_check')}
              >
                <span>Check Your Understanding</span>
                <span className="nav-btn-arrow">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // STAGE 3 — FINAL KNOWLEDGE CHECK
  // Tests reassignment with one fresh question before the Final Discovery Board
  // ══════════════════════════════════════════════════════════════════════════
  if (stage === 'knowledge_check') {
    return (
      <div
        className={`story-stage-viewport chamber-quiz-viewport ${
          isAdvancing ? 'scene-transitioning-out' : ''
        }`}
        role="region"
        aria-label="Stage 3: Final Knowledge Check"
      >
        <div className="chamber-scroll-frame">
          <div className="quiz-stage-card">
            {/* Header Badge */}
            <div className="concept-badge-row">
              <span className="concept-museum-pill">
                <span className="pill-star">✦</span>
                MYSTERY 2 KNOWLEDGE CHECK · QUESTION {stage3QIdx + 1} OF {STAGE3_QUESTIONS.length}
              </span>
            </div>

            <h1 className="quiz-hero-title">Test Your Understanding</h1>
            <p className="quiz-intro-copy">
              {currentStage3Q.context}
            </p>

            {/* Code Challenge Card */}
            <div className="quiz-code-card">
              <div className="code-header-row">
                <span className="card-micro-label">CODE SNIPPET</span>
                <span className="code-lang-tag">Python 3</span>
              </div>
              <pre className="quiz-code-block">
                <code>{currentStage3Q.codeSnippet}</code>
              </pre>
            </div>

            {/* Question Heading */}
            <h2 className="quiz-question-prompt">
              {currentStage3Q.prompt}
            </h2>

            {/* Four Options Grid */}
            <div className="quiz-options-grid" role="radiogroup" aria-label="Knowledge check options">
              {stage3Options.map((opt) => {
                const isSelected = stage3Choice === opt.letter;
                const isCorrect = isStage3Correct && isSelected;
                const isIncorrect = isSelected && !isStage3Correct;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isStage3Correct}
                    className={`quiz-option-card ${
                      isCorrect
                        ? 'quiz-option-correct'
                        : isIncorrect
                        ? 'quiz-option-incorrect'
                        : ''
                    }`}
                    onClick={() =>
                      setStage3Answers((prev) => ({
                        ...prev,
                        [stage3QIdx]: opt.letter,
                      }))
                    }
                  >
                    <span className="option-badge">{opt.letter}</span>
                    <span className="option-code-text">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Feedback Slot */}
            {selectedStage3Option && (
              <div className="quiz-feedback-box">
                {isStage3Correct ? (
                  <div className="feedback-container feedback-box-success" role="status">
                    <span className="feedback-sparkle-icon">✦</span>
                    <div>
                      <strong className="feedback-headline">Correct!</strong>
                      <p className="feedback-copy">{selectedStage3Option.explanation}</p>
                    </div>
                  </div>
                ) : (
                  <div className="feedback-container feedback-box-hint" role="status">
                    <span className="feedback-sparkle-icon">💡</span>
                    <div>
                      <strong className="feedback-headline">Think carefully!</strong>
                      <p className="feedback-copy">{selectedStage3Option.explanation}</p>
                      <button
                        type="button"
                        className="feedback-retry-btn"
                        onClick={() =>
                          setStage3Answers((prev) => ({
                            ...prev,
                            [stage3QIdx]: null,
                          }))
                        }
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

            {/* Actions Row */}
            <div className="concept-reveal-bottom-bar">
              <button
                type="button"
                className="museum-nav-btn concept-btn-return"
                onClick={handleStepBack}
              >
                <span className="nav-btn-arrow">←</span>
                <span>{stage3QIdx > 0 ? 'Previous Question' : 'Review Concept'}</span>
              </button>

              {isStage3Correct && (
                <button
                  type="button"
                  className="museum-nav-btn concept-btn-continue"
                  onClick={() => {
                    if (stage3QIdx < STAGE3_QUESTIONS.length - 1) {
                      setStage3QIdx((prev) => prev + 1);
                    } else {
                      handleFinalProceed();
                    }
                  }}
                >
                  <span>
                    {stage3QIdx < STAGE3_QUESTIONS.length - 1
                      ? 'Next Knowledge Question'
                      : 'View Final Discoveries'}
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
  // STAGE 1 — THE VISUAL MYSTERY
  // One single visual demonstration scene on the pedestals background
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div
      className={`story-stage-viewport chamber-scene-viewport ${
        isAdvancing ? 'scene-transitioning-out' : ''
      }`}
      role="region"
      aria-label="Stage 1: The Visual Mystery"
    >
      {/* ── Background Layer with Museum Atmosphere ── */}
      <div className="chamber-bg-wrapper">
        <img
          src="/images/scene12-moving-nametag.jpg"
          alt="Two ornate notebooks on pedestals: red notebook on left with tag b, blue notebook on right with moving tag a"
          className="chamber-bg-image"
          draggable={false}
        />
        <div className="chamber-lighting-grade" aria-hidden="true" />
      </div>

      {/* ── Ambient Floating Particles ── */}
      <div className="chamber-particles-container" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="chamber-particle"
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

      {/* ── Main Two-Column Exhibit Layout (60% demonstration / 37% dialogue) ── */}
      <div className="chamber-stage-layout">
        {/* LEFT 60%: NOTEBOOK DEMONSTRATION & PEDESTALS */}
        <section
          className="chamber-demonstration-zone"
          aria-label="Visual Mystery Demonstration"
        >
          {/* Left Pedestal Overlay (Red Notebook with permanent tag 'b') */}
          <div className="pedestal-marker marker-left-red">
            <div className="specimen-capsule capsule-red">
              <span className="specimen-pill">Original Notebook (Red)</span>
              <div className="pedestal-tags-row">
                <span className="museum-parchment-tag tag-fixed-b">b</span>
                {tagPosition === 'red' && (
                  <span className="museum-parchment-tag tag-origin-a">a</span>
                )}
              </div>
            </div>
          </div>

          {/* Animated Name Tag 'a' In-Flight */}
          {tagPosition === 'moving' && (
            <div className="moving-tag-in-flight">
              <span className="museum-parchment-tag tag-hero-a">a</span>
              <span className="tag-sparkle-trail" />
            </div>
          )}

          {/* Right Pedestal Overlay (Blue Notebook) */}
          <div className="pedestal-marker marker-right-blue">
            <div className="specimen-capsule capsule-blue">
              <span className="specimen-pill">Second Notebook (Blue)</span>
              {tagPosition === 'blue' && (
                <div className="pedestal-tags-row">
                  <span className="museum-parchment-tag tag-arrived-a">a</span>
                </div>
              )}
            </div>
          </div>

          {/* Mira & Explorer Characters (Bottom Left Framing) */}
          <div className="chamber-characters-stage" aria-label="Mira and Explorer characters">
            <div className="chamber-mira-wrap">
              <img
                src="/characters/mira_full_guide.png"
                alt="Mira the museum guide"
                className="chamber-mira-art"
                draggable={false}
              />
            </div>
            <div className="chamber-explorer-wrap">
              <img
                src={explorerImage}
                alt={`${displayName} the explorer observing`}
                className="chamber-explorer-art"
                draggable={false}
              />
            </div>
          </div>
        </section>

        {/* RIGHT 37%: MIRA'S DIALOGUE & PREDICTION PANEL (ZERO OVERFLOW) */}
        <aside
          className="chamber-dialogue-panel"
          role="region"
          aria-label="Exhibit Dialogue and Prediction Investigation"
        >
          {/* Scrollable Interaction Content Area */}
          <div className="chamber-panel-scroll">
            {/* Header Row */}
            <div className="panel-speaker-header">
              <div className="speaker-avatar-name">
                <img
                  src="/characters/mira-guide-portrait.png"
                  alt="Mira"
                  className="panel-speaker-avatar"
                />
                <div>
                  <h2 className="panel-speaker-title">Mira</h2>
                  <span className="panel-speaker-role">MUSEUM GUIDE · THE REASSIGNMENT CHAMBER</span>
                </div>
              </div>
              <span className="panel-chapter-tag">Stage 1 of 3</span>
            </div>

            {/* Mira's Dialogue */}
            <div className="panel-dialogue-bubble">
              <p className="dialogue-text">
                "Look carefully, {displayName}! The name tag <strong>a</strong> has moved to another notebook. But what happened to the original notebook?"
              </p>
            </div>

            {/* Visual Animation Replay */}
            <div className="panel-action-strip">
              <span className="strip-caption">Movement:</span>
              <button
                type="button"
                className="action-toggle-pill"
                disabled={isAnimating}
                onClick={() => handleTriggerMove(tagPosition === 'blue' ? 'red' : 'blue')}
              >
                {isAnimating
                  ? '✨ Moving Name Tag...'
                  : tagPosition === 'blue'
                  ? '↺ Reset to Red Notebook'
                  : '➔ Watch Tag \'a\' Move'}
              </button>
            </div>

            {/* Prediction Question Section */}
            <div className="panel-prediction-box">
              <span className="prediction-kicker">OBSERVATION QUESTION {stage1QIdx + 1} OF 2</span>
              <h3 className="prediction-heading">
                {currentStage1Q.prompt}
              </h3>

              {/* Observation Answer Options */}
              <div className="prediction-options-list" role="radiogroup" aria-label="Observation options">
                {stage1Options.map((opt) => {
                  const isSelected = stage1Choice === opt.letter;
                  const isCorrect = isSelected && isStage1Correct;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={isStage1Correct}
                      className={`prediction-option-row ${
                        isSelected
                          ? isCorrect
                            ? 'option-state-selected option-state-correct'
                            : 'option-state-selected option-state-incorrect'
                          : ''
                      }`}
                      onClick={() => setStage1Choice(opt.letter)}
                    >
                      <span className="option-badge">{opt.letter}</span>
                      <span className="option-label-text">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dedicated Feedback Slot */}
              {selectedStage1Option && (
                <div className="panel-feedback-slot">
                  {isStage1Correct ? (
                    <div className="feedback-container feedback-box-success" role="status">
                      <span className="feedback-sparkle-icon">✦</span>
                      <div>
                        <strong className="feedback-headline">Exactly!</strong>
                        <p className="feedback-copy">
                          {selectedStage1Option.explanation}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="feedback-container feedback-box-hint" role="status">
                      <span className="feedback-sparkle-icon">💡</span>
                      <div>
                        <strong className="feedback-headline">Take another look!</strong>
                        <p className="feedback-copy">
                          {selectedStage1Option.explanation}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Inline Action Button for Retry */}
                  {!isStage1Correct && (
                    <div className="panel-feedback-action">
                      <button
                        type="button"
                        className="museum-nav-btn panel-cta-btn panel-cta-secondary"
                        onClick={() => setStage1Choice(null)}
                      >
                        <span>Try Another Prediction</span>
                        <span className="nav-btn-arrow">↺</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Dedicated Navigation Area Below Interaction Content */}
          {isStage1Correct && (
            <div className="chamber-panel-nav-area">
              {stage1QIdx === 0 ? (
                <button
                  type="button"
                  className="museum-nav-btn chamber-panel-discover-btn"
                  onClick={() => {
                    setStage1QIdx(1);
                    setStage1Choice(null);
                  }}
                  disabled={isAdvancing}
                  aria-label="Next observation question"
                >
                  <span>Next Observation Question</span>
                  <span className="nav-btn-arrow">→</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="museum-nav-btn chamber-panel-discover-btn"
                  onClick={() => setStage('concept_discovery')}
                  disabled={isAdvancing}
                  aria-label="Discover what happened"
                >
                  <span>Discover What Happened</span>
                  <span className="nav-btn-arrow">→</span>
                </button>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* ── Fixed Bottom-Left Navigation: Previous Button ── */}
      <button
        type="button"
        className="museum-nav-btn nav-btn-prev"
        onClick={handleStepBack}
        disabled={isAdvancing}
        aria-label="Return to previous screen"
      >
        <span className="nav-btn-arrow">←</span>
        <span>Previous</span>
      </button>
    </div>
  );
};
