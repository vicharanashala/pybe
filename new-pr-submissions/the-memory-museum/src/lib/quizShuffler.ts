import React from 'react';

export type QuizChoiceLetter = 'A' | 'B' | 'C' | 'D';
export const QUIZ_LETTERS: QuizChoiceLetter[] = ['A', 'B', 'C', 'D'];

export interface QuizOptionDef<T = React.ReactNode> {
  id: string;
  label: T;
  isCorrect: boolean;
  explanation: string;
}

export interface ShuffledQuizOption<T = React.ReactNode> extends QuizOptionDef<T> {
  letter: QuizChoiceLetter;
}

const STORAGE_KEY = 'memory-museum-quiz-order-v5';

// Exactly 2 story questions + 4 knowledge-check questions per mystery = 12 total questions
export const ALL_QUESTION_KEYS = [
  // Mystery 1: Story / Reference Questions (2)
  'mystery1_labels',
  'mystery1_mutation',
  // Mystery 1: Knowledge-Check Questions (4)
  'mystery1_final_q1',
  'mystery1_final_q2',
  'mystery1_final_q3',
  'mystery1_final_q4',
  // Mystery 2: Story / Reference Questions (2)
  'reassignment_story_q1',
  'reassignment_story_q2',
  // Mystery 2: Knowledge-Check Questions (4)
  'reassignment_kc_q1',
  'reassignment_kc_q2',
  'reassignment_kc_q3',
  'reassignment_kc_q4',
] as const;

export type QuestionKey = (typeof ALL_QUESTION_KEYS)[number] | string;

// Fisher-Yates array shuffle
function shuffleArray<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

interface StoredJourneyOrder {
  // questionId -> array of option IDs in display order (index 0=A, 1=B, 2=C, 3=D)
  orderMap: Record<string, string[]>;
}

// Load current journey permutations from localStorage
function loadStoredJourneyOrder(): StoredJourneyOrder | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredJourneyOrder;
  } catch {
    return null;
  }
}

// Save journey permutations to localStorage
function saveJourneyOrder(journey: StoredJourneyOrder): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(journey));
  } catch {
    // Ignore storage quota errors
  }
}

// Clear quiz order on story restart
export function resetQuizOrder(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Get or initialize the stable option ordering for a specific question in this journey.
 * Keeps the order stable across re-renders and scene navigation, while randomizing when a new journey begins.
 */
export function getShuffledQuizOptions<T = React.ReactNode>(
  questionKey: QuestionKey,
  rawOptions: QuizOptionDef<T>[]
): ShuffledQuizOption<T>[] {
  let stored = loadStoredJourneyOrder();

  if (!stored) {
    stored = { orderMap: {} };

    // Varied and unpredictable correct-answer positions across journeys
    // Each set of 4 knowledge-check questions has a shuffled permutation of ['A', 'B', 'C', 'D']
    // Avoids fixed sequences (such as strictly A, B, C, D)
    let m1KcTargets = shuffleArray<QuizChoiceLetter>(['A', 'B', 'C', 'D']);
    if (m1KcTargets.join('') === 'ABCD') {
      [m1KcTargets[0], m1KcTargets[1]] = [m1KcTargets[1], m1KcTargets[0]];
    }

    let m2KcTargets = shuffleArray<QuizChoiceLetter>(['A', 'B', 'C', 'D']);
    if (m2KcTargets.join('') === 'ABCD') {
      [m2KcTargets[0], m2KcTargets[1]] = [m2KcTargets[1], m2KcTargets[0]];
    }

    const m1Story = shuffleArray<QuizChoiceLetter>(['A', 'B']);
    const m2Story = shuffleArray<QuizChoiceLetter>(['A', 'B']);

    const targetMap: Record<string, QuizChoiceLetter> = {
      // Mystery 1 Story Questions (2 options: A and B)
      mystery1_labels: m1Story[0],
      mystery1_mutation: m1Story[1],

      // Mystery 1 Knowledge-Check Questions (varied unpredictable positions)
      mystery1_final_q1: m1KcTargets[0],
      mystery1_final_q2: m1KcTargets[1],
      mystery1_final_q3: m1KcTargets[2],
      mystery1_final_q4: m1KcTargets[3],

      // Mystery 2 Story Questions (2 options: A and B)
      reassignment_story_q1: m2Story[0],
      reassignment_story_q2: m2Story[1],

      // Mystery 2 Knowledge-Check Questions (varied unpredictable positions)
      reassignment_kc_q1: m2KcTargets[0],
      reassignment_kc_q2: m2KcTargets[1],
      reassignment_kc_q3: m2KcTargets[2],
      reassignment_kc_q4: m2KcTargets[3],
    };

    Object.entries(targetMap).forEach(([key, letter]) => {
      stored!.orderMap[`__target_${key}`] = [letter];
    });
  }

  const existingOrder = stored.orderMap[questionKey];
  const optionIdMap = new Map(rawOptions.map((opt) => [opt.id, opt]));

  // If we already have a valid stored permutation of all IDs for this question, use it
  if (
    existingOrder &&
    existingOrder.length === rawOptions.length &&
    existingOrder.every((id) => optionIdMap.has(id))
  ) {
    return existingOrder.map((id, index) => ({
      ...optionIdMap.get(id)!,
      letter: QUIZ_LETTERS[index],
    }));
  }

  // Otherwise, compute a new permutation for this question
  const correctOpt = rawOptions.find((o) => o.isCorrect) ?? rawOptions[0];
  const distractors = shuffleArray(rawOptions.filter((o) => !o.isCorrect));

  // Determine target index for the correct option
  const targetLetterHint = stored.orderMap[`__target_${questionKey}`]?.[0] as QuizChoiceLetter | undefined;
  let targetIndex: number;
  if (
    targetLetterHint &&
    QUIZ_LETTERS.includes(targetLetterHint) &&
    QUIZ_LETTERS.indexOf(targetLetterHint) < rawOptions.length
  ) {
    targetIndex = QUIZ_LETTERS.indexOf(targetLetterHint);
  } else {
    targetIndex = Math.floor(Math.random() * rawOptions.length);
  }

  const orderedOptions: QuizOptionDef<T>[] = [];
  let distractorIdx = 0;

  for (let i = 0; i < rawOptions.length; i++) {
    if (i === targetIndex) {
      orderedOptions.push(correctOpt);
    } else {
      orderedOptions.push(distractors[distractorIdx++]);
    }
  }

  // Persist the option ID order for this question in this journey
  stored.orderMap[questionKey] = orderedOptions.map((o) => o.id);
  saveJourneyOrder(stored);

  return orderedOptions.map((opt, index) => ({
    ...opt,
    letter: QUIZ_LETTERS[index],
  }));
}
