window.STORY = {
  kicker: 'Chapter 2 · A Conceptual Storybook',
  title: 'Sharma Wedding Register',
  subtitle: 'Three hundred guests, endless sticky notes, and one stressed wedding planner. Watch how Mr. Sharma and Ananya discover the calm power of a clean record template.',
  coverImage: 'assets/sharma.png',
  scenes: [
    {
      title: 'A Storm of Sticky Notes',
      setting: 'Sharma Courtyard · Evening',
      narration: 'Mr. Sharma’s desk is buried under pink, yellow, and blue slips—each holding one tiny piece of guest information.',
      speaker: 'Mr. Sharma',
      mood: 'frustrated',
      palette: 'ochre',
      dialogue: 'Ananya! I have Uncle Verma’s name on a pink slip, his meal choice on a napkin, and his seat number on my hand. I am losing my mind!',
      bubble: 'Everything about one guest is scattered everywhere!',
      companion: 'Ananya'
    },
    {
      title: 'Why Loose Information Breaks',
      setting: 'Sharma Courtyard',
      narration: 'Ananya picks up a napkin and realizes the problem is deeper than messy handwriting.',
      speaker: 'Ananya',
      mood: 'confused',
      palette: 'rose',
      dialogue: 'If one slip blows away, we forget who belongs to which table. And if we keep repeating the same headings by hand, someone is bound to misspell one.',
      bubble: 'Repeating headings by hand invites mistakes!',
      companion: 'Mr. Sharma',
      decision: {
        prompt: 'What is the real problem with loose sticky notes?',
        options: [
          ['Related facts about one guest are not kept together in a consistent shape.', 'Yes! When data has no fixed structure, checking, comparing, and sharing it becomes error-prone.'],
          ['Sticky notes are the wrong shade of yellow.', 'If only! Changing the color would not keep name, meal, and table bundled together.']
        ]
      }
    },
    {
      title: 'Designing One Printed Card Template',
      setting: 'Drafting Table',
      narration: 'Ananya pulls out a clean register with pre-printed boxes: Name, Side, Meal Preference, and Table Number.',
      speaker: 'Ananya',
      mood: 'excited',
      palette: 'rose',
      dialogue: 'What if every single guest gets the exact same blank card template? You just fill in the values—no rewriting the setup every time!',
      bubble: 'One blueprint, reused for every single guest!',
      companion: 'Mr. Sharma'
    },
    {
      title: 'Instant Clarity at a Glance',
      setting: 'Drafting Table',
      narration: 'Mr. Sharma fills in three guest cards and grins with relief.',
      speaker: 'Mr. Sharma',
      mood: 'happy',
      palette: 'ochre',
      dialogue: 'Oh! Every card reads cleanly, every field is in the same spot, and I can immediately tell if two cards belong to the exact same guest!',
      bubble: 'I can finally read and compare cards in seconds!',
      companion: 'Ananya'
    },
    {
      title: 'Should Every Box Always Be Filled?',
      setting: 'Garden Lawn',
      narration: 'A cousin calls without giving a meal preference yet, sparking a quick debate.',
      speaker: 'Mr. Sharma',
      mood: 'thoughtful',
      palette: 'ochre',
      dialogue: 'What if someone forgets to mention whether they prefer vegetarian or not? Do we leave the whole register blank and panic?',
      bubble: 'What about sensible defaults?',
      companion: 'Ananya'
    },
    {
      title: 'Sensible Defaults Save Time',
      setting: 'Garden Lawn',
      narration: 'Ananya smiles and writes "Veg" as the default meal choice unless someone says otherwise.',
      speaker: 'Ananya',
      mood: 'laughing',
      palette: 'rose',
      dialogue: 'We simply agree on a sensible default value! That way we never get stuck on minor missing details, and we can always update it later.',
      bubble: 'Defaults keep everyone moving smoothly!',
      companion: 'Mr. Sharma'
    },
    {
      title: 'Checking for Duplicates Effortlessly',
      setting: 'Entrance Desk',
      narration: 'Two volunteers accidentally register the same aunt twice. With matching cards, they spot it immediately.',
      speaker: 'Ananya',
      mood: 'shocked',
      palette: 'rose',
      dialogue: 'Look—both cards hold the exact same Name, Side, Meal, and Table. Because the template defines what each entry contains, comparing them is automatic!',
      bubble: 'Matching structure makes duplicates obvious!',
      companion: 'Mr. Sharma'
    },
    {
      title: 'A Quiet Lesson for Any Big Project',
      setting: 'Night Lights',
      narration: 'The courtyard sparkles with marigolds as the register closes cleanly for the night.',
      speaker: 'Mr. Sharma',
      mood: 'happy',
      palette: 'ochre',
      dialogue: 'Before tonight, I kept rewriting the same messy notes. Now I realize: when your job is mostly holding clean, related information, give it a proper blueprint once.',
      bubble: 'Give related information one clean blueprint!',
      companion: 'Ananya'
    }
  ],
  games: {
    dragDrop: {
      prompt: 'Arrange how Mr. Sharma and Ananya transformed their chaotic guest list into a calm register:',
      items: ['Spotting duplicates becomes automatic', 'Loose sticky notes keep blowing away', 'Fill in values with sensible defaults', 'Create one consistent card template'],
      answer: ['Loose sticky notes keep blowing away', 'Create one consistent card template', 'Fill in values with sensible defaults', 'Spotting duplicates becomes automatic'],
      hint: 'Begin with the messy problem before designing the template.',
      win: 'Perfect sequence! That is exactly why structured data templates are so useful.'
    },
    match: {
      prompt: 'Match each register feature with its real benefit:',
      pairs: [
        ['Pre-printed card fields', 'Eliminates repetitive manual setup'],
        ['Readable card layout', 'Lets you inspect an entry at a glance'],
        ['Default meal preference', 'Handles omitted details gracefully']
      ],
      win: 'All matched! You nailed the core benefits of structured records.'
    },
  },
  python: {
    explanation: 'In Python, @dataclass automatically writes repetitive boilerplate methods (__init__, __repr__, and __eq__) for classes whose main job is storing structured data.',
    code: 'from dataclasses import dataclass\n\n@dataclass\nclass Guest:\n    name: str\n    table: int\n    meal: str = "Veg"\n\ng1 = Guest("Verma", 4)\nprint(g1)',
    output: "Guest(name='Verma', table=4, meal='Veg')",
    lineNotes: [
      '@dataclass generates __init__, __repr__, and __eq__ automatically.',
      'Default values like meal: str = "Veg" handle optional fields cleanly.',
      'Two Guest objects with identical fields automatically compare equal with ==.'
    ]
  },
  quickNotes: [
    ['What it is', 'A concise class designed mainly to store structured, related fields.'],
    ['Why we need it', 'Avoids writing repetitive setup, printing, and comparison logic by hand.'],
    ['Main problem solved', 'Eliminates messy boilerplate and keeps records consistent.'],
    ['Key points', 'Auto-generates __init__, __repr__, __eq__; supports default values; easy to read and compare.'],
    ['Real-world analogy', 'A pre-printed wedding register card instead of loose sticky notes.']
  ]
};

// Slower chapters, placed after the original scene numbered "after".
{
  const extra = [
  {
    "after": 0,
    "title": "The Wedding House",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "happy",
    "narration": "Marigolds hang everywhere as cousins arrive.",
    "dialogue": "Uncle, three hundred guests! Aren’t you excited?",
    "bubble": "Uncle, three hundred guests!"
  },
  {
    "after": 0,
    "title": "The Planner's Pride",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "laughing",
    "narration": "He pats his pocket full of pens.",
    "dialogue": "I have run nine weddings on memory and scraps. I need nothing fancy.",
    "bubble": "I have run nine weddings on memory and scraps."
  },
  {
    "after": 0,
    "title": "The Cook's Question",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "shocked",
    "narration": "The cook waits, ladle in hand.",
    "dialogue": "How many want no onion? Er... give me one minute. Or twenty.",
    "bubble": "How many want no onion?"
  },
  {
    "after": 1,
    "title": "Two Vermas",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "confused",
    "narration": "He holds two crumpled slips.",
    "dialogue": "Is this napkin for Verma uncle or Verma cousin? It only says “Verma, paneer”.",
    "bubble": "Is this napkin for Verma uncle or Verma cousin?"
  },
  {
    "after": 1,
    "title": "A Disagreement",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "frustrated",
    "narration": "He guards his scraps.",
    "dialogue": "Each slip made sense when I wrote it!",
    "bubble": "Each slip made sense when I wrote it!"
  },
  {
    "after": 1,
    "title": "Meaning Goes Missing",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "thoughtful",
    "narration": "She picks up a slip saying “12”.",
    "dialogue": "Twelve what? Table, age or plates? A detail without its label loses its meaning.",
    "bubble": "Twelve what?"
  },
  {
    "after": 1,
    "title": "One Big List?",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "thoughtful",
    "narration": "He tries one long paragraph.",
    "dialogue": "I will copy everything onto one sheet. There, all in one place!",
    "bubble": "I will copy everything onto one sheet."
  },
  {
    "after": 1,
    "title": "Still a Jumble",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "confused",
    "narration": "She runs a finger down the page.",
    "dialogue": "One place, yes. But each line has a different order, and some skip the meal.",
    "bubble": "One place, yes."
  },
  {
    "after": 2,
    "title": "A School Form",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "happy",
    "narration": "She shows an old admission form.",
    "dialogue": "Every child fills the same blanks. Nobody wonders where to look.",
    "bubble": "Every child fills the same blanks."
  },
  {
    "after": 2,
    "title": "Plan Is Not Person",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "thoughtful",
    "narration": "She holds up a blank card.",
    "dialogue": "This blank card is the plan. Each filled card is one guest.",
    "bubble": "This blank card is the plan."
  },
  {
    "after": 2,
    "title": "Choosing the Blanks",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "confused",
    "narration": "He wants twenty blanks.",
    "dialogue": "Shoe size? Favourite film?",
    "bubble": "Shoe size?"
  },
  {
    "after": 2,
    "title": "Only What Matters",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "laughing",
    "narration": "She crosses them out.",
    "dialogue": "Keep what the job needs: name, side, meal and table.",
    "bubble": "Keep what the job needs: name, side, meal and table."
  },
  {
    "after": 3,
    "title": "The First Cards",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "excited",
    "narration": "He lays ten cards in rows.",
    "dialogue": "The cook can read just the meal line from each. No hunting!",
    "bubble": "The cook can read just the meal line from each."
  },
  {
    "after": 5,
    "title": "A Poor Default",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "thoughtful",
    "narration": "He pauses over the allergy blank.",
    "dialogue": "Shall the usual answer be “no allergies”?",
    "bubble": "Shall the usual answer be “no allergies”?"
  },
  {
    "after": 5,
    "title": "Guess With Care",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "shocked",
    "narration": "She stops his pen.",
    "dialogue": "Never guess what could hurt someone. A default suits harmless, common choices only.",
    "bubble": "Never guess what could hurt someone."
  },
  {
    "after": 6,
    "title": "Same Card, Same Person?",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "confused",
    "narration": "Two cousins share a name and meal.",
    "dialogue": "If the details match, is it one guest or two?",
    "bubble": "If the details match, is it one guest or two?"
  },
  {
    "after": 6,
    "title": "Equal Is Not Identical",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "thoughtful",
    "narration": "She sets the cards side by side.",
    "dialogue": "The details are equal. To tell people apart, we need a detail that differs.",
    "bubble": "The details are equal."
  },
  {
    "after": 6,
    "title": "The Changing Age",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "laughing",
    "narration": "Grandpa sneaks up with a pen.",
    "dialogue": "He wants to be thirty-five again!",
    "bubble": "He wants to be thirty-five again!"
  },
  {
    "after": 6,
    "title": "Sealed Cards",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "happy",
    "narration": "She slips one into a cover.",
    "dialogue": "Some records should stay as first written. To change one, make a fresh card.",
    "bubble": "Some records should stay as first written."
  },
  {
    "after": 6,
    "title": "A Card Cannot Think",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "shocked",
    "narration": "One card says age: gulab jamun.",
    "dialogue": "The template accepted nonsense!",
    "bubble": "The template accepted nonsense!"
  },
  {
    "after": 6,
    "title": "Shape, Not Truth",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "thoughtful",
    "narration": "She circles the mistake.",
    "dialogue": "A labelled blank shows what belongs there. Someone must still check what was written.",
    "bubble": "A labelled blank shows what belongs there."
  },
  {
    "after": 6,
    "title": "Not Everything Is a Card",
    "speaker": "Mr. Sharma",
    "companion": "Ananya",
    "mood": "confused",
    "narration": "The band begins to play.",
    "dialogue": "Should the whole baraat procession be a card?",
    "bubble": "Should the whole baraat procession be a card?"
  },
  {
    "after": 6,
    "title": "Records and Actions",
    "speaker": "Ananya",
    "companion": "Mr. Sharma",
    "mood": "happy",
    "narration": "She shakes her head.",
    "dialogue": "Cards suit things that mainly hold details. Something with many rules and actions needs more than a card.",
    "bubble": "Cards suit things that mainly hold details."
  }
];
  window.STORY.scenes = window.STORY.scenes.flatMap((scene, i) => [scene, ...extra.filter(x => x.after === i).map(x => ({ setting: scene.setting, palette: scene.palette, ...x }))]);
}
