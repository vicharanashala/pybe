import { runSharedPython } from './pybeRunner';

export const LEVEL1_MAX_ATTEMPTS = 6;
export const LEVEL2_LOCATIONS = ['Art Gallery', 'Library', 'Ancient History Hall', 'Storage Room'];
export const LEVEL3_CORRECT_CLUES = [
  'Find the painting',
  'Look behind the painting',
  'Discover the hidden key',
];
export const LEVEL4_ALL_OBSTACLES = [
  'Laser Beam',
  'Security Camera',
  'Motion Sensor',
  'Pressure Plate',
  'Alarm System',
];
export const LEVEL5_SYMBOLS = ['Red', 'Blue', 'Green', 'Yellow'];
export const LEVEL5_ROUNDS = {
  1: { round: 1, length: 3, difficulty: 'Easy' },
  2: { round: 2, length: 5, difficulty: 'Medium' },
};

const LEVEL5_WIN_MESSAGES = {
  1: 'Excellent work, Alex! The first security layer is disabled.',
  2: 'You did it, Alex! The final security system has been defeated!',
};

const state = {
  level1Secret: null,
  level1AttemptsLeft: LEVEL1_MAX_ATTEMPTS,
  level1Guesses: [],
  level1Won: false,

  level2GuardLocation: null,
  level2Won: false,

  level3ShuffledClues: [],
  level3Won: false,

  level4Obstacles: [],
  level4Won: false,

  level5Round: 1,
  level5Sequences: {},
  level5ClearedRounds: [],
  level5Won: false,
};

async function runJsonFromPython(pyCode) {
  const res = await runSharedPython(pyCode);
  if (!res.executed || res.stderr) {
    throw new Error(
      res.stderr ||
        'PyBe shared Python runtime (Pyodide) is unavailable. Please ensure you have internet access on first launch and try again.'
    );
  }
  try {
    return JSON.parse((res.stdout || '').trim());
  } catch {
    throw new Error('Unexpected response from PyBe shared Python runtime.');
  }
}

export function resetSession() {
  state.level1Secret = null;
  state.level1AttemptsLeft = LEVEL1_MAX_ATTEMPTS;
  state.level1Guesses = [];
  state.level1Won = false;
  state.level2GuardLocation = null;
  state.level2Won = false;
  state.level3ShuffledClues = [];
  state.level3Won = false;
  state.level4Obstacles = [];
  state.level4Won = false;
  state.level5Round = 1;
  state.level5Sequences = {};
  state.level5ClearedRounds = [];
  state.level5Won = false;
  return { reset: true };
}

export async function level1Start() {
  const data = await runJsonFromPython(
    'import random, json\nprint(json.dumps({"secret": random.randint(0, 50)}))'
  );
  state.level1Secret = Number(data.secret);
  state.level1AttemptsLeft = LEVEL1_MAX_ATTEMPTS;
  state.level1Guesses = [];
  state.level1Won = false;
  return {
    attemptsLeft: state.level1AttemptsLeft,
    maxAttempts: LEVEL1_MAX_ATTEMPTS,
    guesses: [],
    won: false,
  };
}

export async function level1Guess(rawGuess) {
  if (state.level1Secret === null) {
    throw new Error('Security gate has not been initialized yet.');
  }
  if (state.level1Won || state.level1AttemptsLeft <= 0) {
    return {
      status: state.level1Won ? 'won' : 'lost',
      attemptsLeft: state.level1AttemptsLeft,
      guesses: [...state.level1Guesses],
      won: state.level1Won,
      message: state.level1Won
        ? 'Correct! Security gate unlocked!'
        : 'Access denied! Reset the gate to try again.',
      secretNumber: state.level1Won ? undefined : state.level1Secret,
    };
  }

  if (rawGuess === null || rawGuess === undefined || String(rawGuess).trim() === '') {
    throw new Error('Please enter a whole number between 0 and 50.');
  }
  if (typeof rawGuess === 'boolean' || !/^-?\d+$/.test(String(rawGuess).trim())) {
    throw new Error('Please enter a valid whole number (0-50).');
  }

  const guess = Number(String(rawGuess).trim());
  if (guess < 0 || guess > 50) {
    throw new Error('Number must be between 0 and 50.');
  }
  if (state.level1Guesses.some((g) => g.guess === guess)) {
    throw new Error(`You already tried ${guess}. Choose a different number!`);
  }

  state.level1AttemptsLeft -= 1;

  if (guess === state.level1Secret) {
    state.level1Won = true;
    state.level1Guesses.push({ guess, result: 'correct' });
    return {
      status: 'won',
      result: 'correct',
      guess,
      attemptsLeft: state.level1AttemptsLeft,
      guesses: [...state.level1Guesses],
      won: true,
      message: 'Correct! Security gate unlocked!',
    };
  }

  const hintResult = guess > state.level1Secret ? 'high' : 'low';
  const feedback =
    hintResult === 'high' ? 'Too high! Try a smaller number.' : 'Too low! Try a bigger number.';
  state.level1Guesses.push({ guess, result: hintResult });

  if (state.level1AttemptsLeft <= 0) {
    return {
      status: 'lost',
      result: hintResult,
      guess,
      attemptsLeft: 0,
      guesses: [...state.level1Guesses],
      won: false,
      secretNumber: state.level1Secret,
      message: `Access denied! All ${LEVEL1_MAX_ATTEMPTS} attempts used. The secret code was ${state.level1Secret}.`,
    };
  }

  return {
    status: 'playing',
    result: hintResult,
    guess,
    attemptsLeft: state.level1AttemptsLeft,
    guesses: [...state.level1Guesses],
    won: false,
    message: feedback,
  };
}

export async function level2Start() {
  const data = await runJsonFromPython(
    `import random, json
locations = ${JSON.stringify(LEVEL2_LOCATIONS)}
print(json.dumps({"guard": random.choice(locations)}))`
  );
  state.level2GuardLocation = data.guard;
  state.level2Won = false;
  return {
    locations: [...LEVEL2_LOCATIONS],
    won: false,
  };
}

export async function level2Choose(location) {
  if (!LEVEL2_LOCATIONS.includes(location)) {
    throw new Error('Invalid museum location.');
  }
  const guardLoc = state.level2GuardLocation;
  if (location === guardLoc) {
    state.level2Won = false;
    return {
      status: 'caught',
      safe: false,
      chosenLocation: location,
      guardLocation: guardLoc,
      message: `Alarm triggered! A security guard was patrolling the ${guardLoc}!`,
    };
  }
  state.level2Won = true;
  return {
    status: 'safe',
    safe: true,
    chosenLocation: location,
    guardLocation: guardLoc,
    message: `Safe! Alex slipped into the ${location} while the guard patrolled the ${guardLoc}.`,
  };
}

export async function level3Start() {
  const data = await runJsonFromPython(
    `import random, json
correct = ${JSON.stringify(LEVEL3_CORRECT_CLUES)}
clues = list(correct)
random.shuffle(clues)
while clues == correct:
    random.shuffle(clues)
print(json.dumps({"clues": clues}))`
  );
  state.level3ShuffledClues = data.clues;
  state.level3Won = false;
  return {
    clues: [...state.level3ShuffledClues],
    won: false,
  };
}

export async function level3Check(orderedClues) {
  if (
    !Array.isArray(orderedClues) ||
    orderedClues.length !== LEVEL3_CORRECT_CLUES.length ||
    new Set(orderedClues).size !== LEVEL3_CORRECT_CLUES.length
  ) {
    throw new Error('Please arrange all three clue cards before checking.');
  }
  const isCorrect = orderedClues.every((item, idx) => item === LEVEL3_CORRECT_CLUES[idx]);
  if (isCorrect) {
    state.level3Won = true;
    return {
      status: 'won',
      correct: true,
      message: 'Sequence verified! Behind the painting, Agent Alex uncovers the hidden vault key!',
    };
  }
  return {
    status: 'incorrect',
    correct: false,
    message:
      'Not quite in logical order. Think step-by-step: what must Alex find first before looking behind it?',
  };
}

export async function level4Start() {
  const data = await runJsonFromPython(
    `import random, json
all_obstacles = ${JSON.stringify(LEVEL4_ALL_OBSTACLES)}
wires = ["Cyan", "Purple", "Amber"]
print(json.dumps({
    "selectedObstacles": random.sample(all_obstacles, 3),
    "safeTile": random.randint(1, 3),
    "targetWire": random.choice(wires),
}))`
  );
  state.level4Obstacles = data.selectedObstacles;
  state.level4Won = false;
  return {
    allObstacles: [...LEVEL4_ALL_OBSTACLES],
    selectedObstacles: [...state.level4Obstacles],
    safeTile: Number(data.safeTile),
    targetWire: data.targetWire,
    won: false,
  };
}

export async function level4Complete(cleared) {
  if (cleared) state.level4Won = true;
  return {
    status: cleared ? 'won' : 'failed',
    selectedObstacles: [...state.level4Obstacles],
    won: state.level4Won,
  };
}

export async function level5Start(roundNum = 1) {
  const meta = LEVEL5_ROUNDS[roundNum];
  if (!meta) {
    throw new Error('Invalid round number. Must be 1 or 2.');
  }
  if (roundNum === 1 && state.level5Won) {
    state.level5ClearedRounds = [];
    state.level5Sequences = {};
    state.level5Won = false;
  }

  const prev = state.level5Sequences[roundNum] || null;
  const data = await runJsonFromPython(
    `import random, json
symbols = ${JSON.stringify(LEVEL5_SYMBOLS)}
length = ${meta.length}
previous = ${prev ? JSON.stringify(prev) : 'None'}
seq = [symbols[random.randrange(0, 4)] for _ in range(length)]
while previous is not None and seq == previous:
    seq = [symbols[random.randrange(0, 4)] for _ in range(length)]
print(json.dumps({"sequence": seq}))`
  );

  state.level5Round = roundNum;
  state.level5Sequences[roundNum] = data.sequence;

  return {
    round: roundNum,
    totalRounds: 2,
    difficulty: meta.difficulty,
    length: meta.length,
    symbols: [...LEVEL5_SYMBOLS],
    sequence: [...data.sequence],
    clearedRounds: [...state.level5ClearedRounds],
    won: state.level5Won,
  };
}

export async function level5Check(roundNum, submitted) {
  const expected = state.level5Sequences[roundNum];
  if (!expected) {
    throw new Error('Round has not been started yet.');
  }
  if (!Array.isArray(submitted) || submitted.length !== expected.length) {
    throw new Error(`Please enter all ${expected.length} symbols in the sequence.`);
  }
  if (submitted.some((item) => !LEVEL5_SYMBOLS.includes(item))) {
    throw new Error('Invalid symbol in submitted sequence.');
  }

  const matches = submitted.every((item, idx) => item === expected[idx]);
  if (matches) {
    if (!state.level5ClearedRounds.includes(roundNum)) {
      state.level5ClearedRounds.push(roundNum);
    }
    if (roundNum === 2) {
      state.level5Won = true;
    }
    return {
      status: roundNum === 2 ? 'won' : 'round_cleared',
      correct: true,
      round: roundNum,
      nextRound: roundNum < 2 ? roundNum + 1 : null,
      clearedRounds: [...state.level5ClearedRounds],
      won: state.level5Won,
      message: LEVEL5_WIN_MESSAGES[roundNum],
    };
  }

  return {
    status: 'incorrect',
    correct: false,
    round: roundNum,
    clearedRounds: [...state.level5ClearedRounds],
    won: false,
    message:
      'Not quite the right order! Stay focused, Alex — watch a fresh sequence and try again.',
  };
}
