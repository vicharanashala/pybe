export const INTRO_FUNCTIONS = [
  {
    name: 'random.randint(a, b)',
    shortName: 'randint()',
    syntax: 'random.randint(a, b)',
    explanation:
      'Returns a random whole number (integer) between a and b, including BOTH endpoints a and b.',
    example: `import random\n\ncode = random.randint(1, 6)\nprint("Dice roll:", code)`,
    possibleOutput: 'Dice roll: 4',
    whyItChanges:
      'Every time you run this code, Python picks a fresh number from 1, 2, 3, 4, 5, or 6—just like rolling a real die.',
  },
  {
    name: 'random.choice(sequence)',
    shortName: 'choice()',
    syntax: 'random.choice(sequence)',
    explanation:
      'Picks one random item from a sequence such as a Python list, tuple, or string.',
    example: `import random\n\nagents = ["Alex", "NOVA", "Echo"]\npicked = random.choice(agents)\nprint("Selected:", picked)`,
    possibleOutput: 'Selected: NOVA',
    whyItChanges:
      'Each run can select any element in the list with equal chance, making outcomes unpredictable.',
  },
  {
    name: 'random.shuffle(list)',
    shortName: 'shuffle()',
    syntax: 'random.shuffle(my_list)',
    explanation:
      'Randomly mixes up the order of items inside a list. It modifies the original list directly (in-place).',
    example: `import random\n\ncards = ["Ace", "King", "Queen"]\nrandom.shuffle(cards)\nprint(cards)`,
    possibleOutput: "['Queen', 'Ace', 'King']",
    whyItChanges:
      'Like shuffling a deck of cards, the items stay the same, but their positions change every time.',
  },
  {
    name: 'random.sample(population, k)',
    shortName: 'sample()',
    syntax: 'random.sample(population, k)',
    explanation:
      'Selects k unique random elements from a population without repeating any item (without replacement).',
    example: `import random\n\nprizes = ["Gold", "Silver", "Bronze", "Gem"]\nwinners = random.sample(prizes, 2)\nprint(winners)`,
    possibleOutput: "['Gem', 'Gold']",
    whyItChanges:
      'Each run draws a new combination of 2 distinct items—no duplicates ever appear.',
  },
  {
    name: 'random.randrange(start, stop)',
    shortName: 'randrange()',
    syntax: 'random.randrange(start, stop)',
    explanation:
      'Returns a random integer from start (included) up to stop (EXCLUDED). Works just like Python range().',
    example: `import random\n\ndoor = random.randrange(1, 5)\nprint("Escape door:", door)`,
    possibleOutput: 'Escape door: 3',
    whyItChanges:
      'Because 5 is excluded, this picks randomly from 1, 2, 3, or 4 on each run.',
  },
];

export const INTRO_QUIZ = [
  {
    id: 'iq1',
    question: "Why is Python's random module useful in our museum security simulation?",
    options: [
      'It makes every security event happen in the same order.',
      'It allows different security events and outcomes to occur.',
      'It removes all security guards from the museum.',
      'It makes the museum graphics load more quickly.',
    ],
    correctIndex: 1,
    explanation:
      'Python’s `random` module lets programs choose different outcomes on each run instead of repeating the same predictable sequence.',
  },
];

export const LEVEL_LESSONS = {
  1: {
    level: 1,
    title: 'Security Gate',
    fnName: 'random.randint()',
    badge: 'Level 1 • Numeric Code Breaking',
    whatHappened:
      'At the Midnight Museum’s main gate, a digital lock generated a secret integer between 0 and 50. You had 6 attempts to crack it using High/Low scanner clues.',
    conceptName: 'random.randint(a, b)',
    simpleExplanation:
      'random.randint(a, b) picks a random whole number starting at `a` and ending at `b`. Importantly, BOTH `a` and `b` are included as possible results!',
    syntax: 'random.randint(a, b)',
    codeExample: `import random

secret_number = random.randint(0, 50)
print(secret_number)`,
    lineByLine: [
      { line: 1, code: 'import random', explanation: 'Loads Python’s built-in random module so we can call its functions.' },
      { line: 3, code: 'secret_number = random.randint(0, 50)', explanation: 'Generates a random integer from 0 to 50 (both 0 and 50 are possible) and stores it in the variable `secret_number`.' },
      { line: 4, code: 'print(secret_number)', explanation: 'Displays the secret number on screen.' },
    ],
    expectedOutput: '27   # (Any whole number from 0 to 50—changes each run!)',
    supportingConcepts: [
      {
        title: 'Variables',
        description: 'Containers like `secret_number` store values in memory so we can compare guesses against them later.',
      },
      {
        title: 'Loops (for / while)',
        description: 'Repeats the guess prompt up to 6 attempts without rewriting the same code 6 times.',
      },
      {
        title: 'if / elif / else',
        description: 'Checks whether a guess is too high, too low, or an exact match.',
      },
      {
        title: 'Comparison Operators',
        description: '`==` checks equality, `>` checks greater than, and `<` checks less than.',
      },
      {
        title: 'break Statement',
        description: 'Immediately exits the attempt loop as soon as Agent Alex guesses the right code!',
      },
    ],
    exercise: {
      prompt: 'Write Python code that imports `random`, generates a random number between 1 and 50 (inclusive) using `random.randint()`, and prints it.',
      starterCode: `import random

# Generate a random number between 1 and 50
number = 
print(number)`,
      hint: 'Pass `1` and `50` into `random.randint(1, 50)`.',
      solutionCode: `import random

number = random.randint(1, 50)
print(number)`,
      solutionExplanation: '`random.randint(1, 50)` returns an integer `n` where `1 <= n <= 50`. Passing it to `print()` displays the result.',
    },
    quiz: [
      {
        id: 'l1q1',
        question: 'Which numbers can `random.randint(1, 5)` return?',
        options: ['1, 2, 3, 4 only', '1, 2, 3, 4, 5', '0, 1, 2, 3, 4, 5', '2, 3, 4 only'],
        correctIndex: 1,
        explanation: '`randint(a, b)` is inclusive on both ends, so both 1 and 5 can be chosen.',
      },
      {
        id: 'l1q2',
        question: 'In a guessing game loop, what does the `break` keyword do when the player guesses right?',
        options: ['Restarts the computer', 'Skips to the next guess', 'Stops the loop immediately', 'Generates a new random number'],
        correctIndex: 2,
        explanation: '`break` exits the loop right away so the player isn’t asked for remaining guesses.',
      },
    ],
  },

  2: {
    level: 2,
    title: 'Guard Patrol',
    fnName: 'random.choice()',
    badge: 'Level 2 • Random Selection',
    whatHappened:
      'Inside the museum, one night guard was randomly assigned to patrol one of four halls. You had to pick a wing where the guard wasn’t watching.',
    conceptName: 'random.choice(sequence)',
    simpleExplanation:
      'A sequence in Python is an ordered collection like a list (`[...]`). `random.choice()` picks exactly one random item from that sequence.',
    syntax: 'random.choice(sequence)',
    codeExample: `import random

locations = [
    "Art Gallery",
    "Library",
    "Ancient History Hall",
    "Storage Room"
]

guard_location = random.choice(locations)

print(guard_location)`,
    lineByLine: [
      { line: 1, code: 'import random', explanation: 'Imports Python’s random module.' },
      { line: 3, code: 'locations = [...]', explanation: 'Creates a Python list holding four museum room names as strings.' },
      { line: 10, code: 'guard_location = random.choice(locations)', explanation: 'Randomly selects one string from the `locations` list and assigns it to `guard_location`.' },
      { line: 12, code: 'print(guard_location)', explanation: 'Prints whichever room was chosen.' },
    ],
    expectedOutput: 'Library   # (Could be any of the 4 rooms on each run)',
    supportingConcepts: [
      {
        title: 'Python Lists',
        description: 'Lists store multiple items in square brackets `[a, b, c]`, separated by commas.',
      },
      {
        title: 'Sequences',
        description: 'Lists, tuples, and strings are sequences—ordered items that `random.choice()` can pick from.',
      },
      {
        title: 'Equal Probability',
        description: 'With 4 locations in the list, each room has a 1-in-4 (25%) chance of being picked.',
      },
    ],
    exercise: {
      prompt: 'Create a list of 5 fruits, use `random.choice()` to select one fruit randomly, and print the chosen fruit.',
      starterCode: `import random

fruits = ["apple", "banana", "mango", "grape", "orange"]
# Pick one random fruit using random.choice()
picked = 
print(picked)`,
      hint: 'Call `random.choice(fruits)` and assign it to `picked`.',
      solutionCode: `import random

fruits = ["apple", "banana", "mango", "grape", "orange"]
picked = random.choice(fruits)
print(picked)`,
      solutionExplanation: '`random.choice(fruits)` reads your 5-element list and returns one randomly picked fruit string.',
    },
    quiz: [
      {
        id: 'l2q1',
        question: 'How many items does `random.choice(items)` return?',
        options: ['All items shuffled', 'Exactly one item', 'Two unique items', 'A number from 0 to 10'],
        correctIndex: 1,
        explanation: '`random.choice()` always selects and returns a single item from the sequence.',
      },
      {
        id: 'l2q2',
        question: 'What happens if you pass an empty list `[]` to `random.choice([])`?',
        options: ['It returns None', 'It returns 0', 'Python raises an IndexError', 'It waits for input'],
        correctIndex: 2,
        explanation: 'You cannot pick an item from nothing, so Python raises an `IndexError`.',
      },
    ],
  },

  3: {
    level: 3,
    title: 'Hidden Clues',
    fnName: 'random.shuffle()',
    badge: 'Level 3 • In-Place List Shuffling',
    whatHappened:
      'In The Phantom’s secret room, three clues leading to the vault key were scrambled out of order. You rearranged them into the true sequence to unlock the key.',
    conceptName: 'random.shuffle(list)',
    simpleExplanation:
      '`random.shuffle(my_list)` mixes up the positions of items inside an existing list. It changes the original list directly ("in-place") rather than creating a new copy.',
    syntax: 'random.shuffle(list_variable)',
    codeExample: `import random

clues = [
    "Find the painting",
    "Look behind the painting",
    "Discover the hidden key"
]

random.shuffle(clues)

print(clues)`,
    lineByLine: [
      { line: 1, code: 'import random', explanation: 'Imports the random module.' },
      { line: 3, code: 'clues = [...]', explanation: 'Creates a list containing the three clue strings in order.' },
      { line: 9, code: 'random.shuffle(clues)', explanation: 'Shuffles `clues` in-place! Notice we do NOT write `clues = random.shuffle(clues)` because shuffle returns `None`.' },
      { line: 11, code: 'print(clues)', explanation: 'Prints the newly scrambled `clues` list.' },
    ],
    expectedOutput: "['Discover the hidden key', 'Find the painting', 'Look behind the painting']",
    supportingConcepts: [
      {
        title: 'In-Place Modification',
        description: 'Modifying in-place means the original list variable itself is changed in memory—no new list is returned.',
      },
      {
        title: 'Why shuffle() returns None',
        description: 'To remind programmers it edits the list directly, `random.shuffle(x)` returns `None`. Always print `x`, not `print(random.shuffle(x))`!',
      },
      {
        title: 'shuffle() vs choice()',
        description: '`choice()` picks 1 item without changing the list; `shuffle()` reorders ALL items in the list.',
      },
    ],
    exercise: {
      prompt: 'Create a list of 5 numbers, shuffle the list in-place using `random.shuffle()`, and print the shuffled list.',
      starterCode: `import random

numbers = [10, 20, 30, 40, 50]
# Shuffle numbers in-place here

print(numbers)`,
      hint: 'Write `random.shuffle(numbers)` on its own line (without assigning it to a variable), then `print(numbers)`.',
      solutionCode: `import random

numbers = [10, 20, 30, 40, 50]
random.shuffle(numbers)
print(numbers)`,
      solutionExplanation: '`random.shuffle(numbers)` rearranges the 5 numbers inside `numbers` directly, so `print(numbers)` shows the new random order.',
    },
    quiz: [
      {
        id: 'l3q1',
        question: 'What will `result = random.shuffle([1, 2, 3]); print(result)` display?',
        options: ['[3, 1, 2]', 'None', '[1, 2, 3]', '1'],
        correctIndex: 1,
        explanation: '`random.shuffle()` mutates the list in-place and returns `None`!',
      },
      {
        id: 'l3q2',
        question: 'Does `random.shuffle()` add or remove items from your list?',
        options: ['Yes, it removes duplicates', 'Yes, it picks half the items', 'No, it keeps the exact same items in a new order', 'Yes, it sorts them alphabetically'],
        correctIndex: 2,
        explanation: 'Every item stays in the list; only their positions change.',
      },
    ],
  },

  4: {
    level: 4,
    title: 'Laser Maze',
    fnName: 'random.sample()',
    badge: 'Level 4 • Unique Selection Without Replacement',
    whatHappened:
      'To guard The Heart of Time, the vault selected 3 distinct security obstacles out of 5 possible defenses—never picking the same obstacle twice.',
    conceptName: 'random.sample(population, k)',
    simpleExplanation:
      '`random.sample(population, k)` picks `k` unique items from a collection (population) and returns them as a new list. "Without replacement" means once an item is picked, it cannot be picked again.',
    syntax: 'random.sample(population, k)',
    codeExample: `import random

obstacles = [
    "Laser Beam",
    "Security Camera",
    "Motion Sensor",
    "Pressure Plate",
    "Alarm System"
]

selected = random.sample(obstacles, 3)

print(selected)`,
    lineByLine: [
      { line: 1, code: 'import random', explanation: 'Imports the random module.' },
      { line: 3, code: 'obstacles = [...]', explanation: 'Defines the full population of 5 possible security obstacles.' },
      { line: 11, code: 'selected = random.sample(obstacles, 3)', explanation: 'Draws 3 unique obstacles from `obstacles` and returns them in a new list without modifying `obstacles`.' },
      { line: 13, code: 'print(selected)', explanation: 'Displays the 3 chosen obstacles.' },
    ],
    expectedOutput: "['Motion Sensor', 'Laser Beam', 'Alarm System']",
    supportingConcepts: [
      {
        title: 'Population & k',
        description: '`population` is the source collection (list/set/range), and `k` is how many unique items you want.',
      },
      {
        title: 'Without Replacement',
        description: 'Like drawing raffle tickets from a hat without putting them back—no item can appear twice in the result.',
      },
      {
        title: 'sample() vs choice()',
        description: 'Calling `choice()` 3 times can repeat the same item; `sample(list, 3)` guarantees 3 different items.',
      },
    ],
    exercise: {
      prompt: 'Create a list of 6 names and use `random.sample()` to select and print 3 unique names.',
      starterCode: `import random

names = ["Alex", "NOVA", "Leo", "Maya", "Sam", "Zoe"]
# Select 3 unique names using random.sample()
team = 
print(team)`,
      hint: 'Use `random.sample(names, 3)` to get a list of 3 distinct names.',
      solutionCode: `import random

names = ["Alex", "NOVA", "Leo", "Maya", "Sam", "Zoe"]
team = random.sample(names, 3)
print(team)`,
      solutionExplanation: '`random.sample(names, 3)` returns a new list of 3 unique names from the 6-name population.',
    },
    quiz: [
      {
        id: 'l4q1',
        question: 'Can `random.sample(["A", "B", "C", "D"], 2)` ever return `["B", "B"]`?',
        options: ['Yes, 25% of the time', 'No, sample() selects without replacement so items are always unique', 'Only on Mondays', 'Yes, if the list is short'],
        correctIndex: 1,
        explanation: 'Because `sample()` draws without replacement, each selected element is unique.',
      },
      {
        id: 'l4q2',
        question: 'What happens if `k` is larger than the list length, like `random.sample([1, 2], 5)`?',
        options: ['It repeats items to reach 5', 'Python raises a ValueError', 'It returns [1, 2]', 'It pads with None'],
        correctIndex: 1,
        explanation: 'You cannot pick 5 unique items from only 2 items, so Python raises a `ValueError`.',
      },
    ],
  },

  5: {
    level: 5,
    title: "The Phantom's Memory Trap",
    fnName: 'random.randrange()',
    badge: 'Level 5 • Half-Open Ranges',
    whatHappened:
      'At the final museum exit, The Phantom locked the door behind a two-round memory trap. Python used `random.randrange(0, 4)` inside a loop to randomly pick indices (0, 1, 2, or 3) from the four colored symbols—building sequences of 3 and 5 signals!',
    conceptName: 'random.randrange(start, stop)',
    simpleExplanation:
      '`random.randrange()` returns a randomly selected integer from a specified range: the `start` value is INCLUDED, and the `stop` value is EXCLUDED. That means `random.randrange(0, 4)` picks 0, 1, 2, or 3—matching the exact indices of a 4-item list!',
    syntax: 'random.randrange(start, stop)',
    codeExample: `import random

symbols = ["Red", "Blue", "Green", "Yellow"]

sequence = []

for i in range(3):
    number = random.randrange(0, 4)
    sequence.append(symbols[number])

print(sequence)`,
    lineByLine: [
      { line: 1, code: 'import random', explanation: 'Imports Python’s built-in random module so we can use random.randrange().' },
      { line: 3, code: 'symbols = ["Red", "Blue", "Green", "Yellow"]', explanation: 'Creates a list of the four coloured symbols (at indices 0, 1, 2, and 3).' },
      { line: 5, code: 'sequence = []', explanation: 'Creates an empty list to store the randomly generated memory sequence.' },
      { line: 7, code: 'for i in range(3):', explanation: 'Runs the loop three times (for Round 1’s 3-symbol sequence).' },
      { line: 8, code: 'number = random.randrange(0, 4)', explanation: 'Selects a random index from 0 (included) up to 4 (excluded): 0, 1, 2, or 3.' },
      { line: 9, code: 'sequence.append(symbols[number])', explanation: 'Looks up the symbol at that random index and appends it to `sequence` (repeats are allowed!).' },
      { line: 11, code: 'print(sequence)', explanation: 'Displays the completed sequence—note that the output can be different every time you run it!' },
    ],
    expectedOutput: "['Blue', 'Yellow', 'Blue']   # (Output changes each time you run the code!)",
    supportingConcepts: [
      {
        title: 'Why stop is Excluded',
        description: 'Because Python lists start at index `0`, `random.randrange(0, 4)` gives `0, 1, 2, 3`—never `4`, which would cause an IndexError on a 4-item list!',
      },
      {
        title: 'randint() vs randrange()',
        description: '`randint(0, 3)` includes 3 (`0..3`), while `randrange(0, 4)` stops before 4 (`0..3`). To include 10 with randrange, use `randrange(1, 11)`.',
      },
      {
        title: 'Loops + list.append()',
        description: 'Repeating `randrange()` inside a `for` loop builds sequences of any length (3 or 5 symbols) cleanly.',
      },
    ],
    exercise: {
      prompt: 'Generate and print a random number from 1 to 10 (including 10!) using `random.randrange()`. Remember why `stop` must be 11!',
      starterCode: `import random

# Generate a random number from 1 to 10 inclusive using randrange
num = 
print(num)`,
      hint: 'Since `stop` is excluded in `random.randrange(start, stop)`, pass `11` as the stop value: `random.randrange(1, 11)`.',
      solutionCode: `import random

num = random.randrange(1, 11)
print(num)`,
      solutionExplanation: '`random.randrange(1, 11)` starts at 1 (inclusive) and stops before 11 (exclusive), generating any integer from 1 to 10.',
    },
    quiz: [
      {
        id: 'l5q1',
        question: 'Which number can `random.randrange(1, 5)` NEVER return?',
        options: ['1', '2', '4', '5'],
        correctIndex: 3,
        explanation: 'The `stop` argument (5) is always excluded in `randrange(start, stop)`.',
      },
      {
        id: 'l5q2',
        question: 'Which two calls produce the exact same range of integers (1 through 10)?',
        options: [
          'randint(1, 10) and randrange(1, 10)',
          'randint(1, 10) and randrange(1, 11)',
          'randint(1, 11) and randrange(1, 10)',
          'randint(0, 10) and randrange(1, 11)',
        ],
        correctIndex: 1,
        explanation: '`randint(1, 10)` includes 10, and `randrange(1, 11)` stops right before 11—so both cover 1..10!',
      },
    ],
  },
};

export const CHARACTERS = [
  {
    id: 'alex',
    name: 'Agent Alex',
    role: 'Elite Field Operative',
    accent: 'cyan',
    bio: 'Agile infiltrator tasked with breaching the Midnight Museum’s five security tiers and recovering The Heart of Time.',
  },
  {
    id: 'nova',
    name: 'NOVA',
    role: 'Tactical AI Assistant',
    accent: 'purple',
    bio: 'Your encrypted earpiece AI. Briefs missions, scans traps, shares hints, and decodes the Python `random` module behind every system.',
  },
  {
    id: 'phantom',
    name: 'The Phantom',
    role: 'Mastermind Thief',
    accent: 'red',
    bio: 'Elusive cyber-thief who stole The Heart of Time and rigged the Midnight Museum with randomized defenses.',
  },
];

export const MISSION_BRIEFING_TEXT = [
  'Welcome, Agent Alex!',
  'Your mission is to enter the Midnight Museum, recover the stolen diamond — The Heart of Time — and escape safely.',
  'The museum has five security challenges. Each challenge will test your thinking and introduce you to a different application of Python\'s random module.',
  'NOVA will guide you throughout the mission.',
  'Are you ready?',
];
