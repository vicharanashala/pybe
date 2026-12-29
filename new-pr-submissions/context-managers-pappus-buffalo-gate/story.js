window.STORY = {
  kicker: 'Chapter 3 · A Conceptual Storybook',
  title: "Pappu's Buffalo Gate",
  subtitle: 'One open gate, one unexpected rainstorm, and three wandering buffaloes. Follow Pappu and Chachi as they invent a rule that guarantees cleanup—no matter what goes wrong.',
  coverImage: 'assets/pappu.png',
  scenes: [
    {
      title: 'A Simple Morning Errand',
      setting: 'Village Shed · Sunrise',
      narration: 'Pappu unlocks the heavy wooden gate to grab a bucket of feed from inside the buffalo shed.',
      speaker: 'Pappu',
      mood: 'happy',
      palette: 'sage',
      dialogue: 'Easy job! Unlock the gate, step inside, grab the bucket, and close the gate behind me. I will remember to shut it.',
      bubble: 'I will definitely remember to shut it!',
      companion: 'Chachi'
    },
    {
      title: 'The Unexpected Distraction',
      setting: 'Village Shed',
      narration: 'Suddenly, a loud clap of thunder rolls overhead and a bee buzzes right past Pappu’s ear.',
      speaker: 'Pappu',
      mood: 'shocked',
      palette: 'sage',
      dialogue: 'Whoa! A bee! Forget the bucket—I am sprinting back to the house right now!',
      bubble: 'Run first, think later!',
      companion: 'Chachi',
      decision: {
        prompt: 'What happened to the shed gate when Pappu ran away?',
        options: [
          ['It stayed wide open because he left in a hurry.', 'Exactly! Humans—and programs—often skip the cleanup step when an unexpected error interrupts the middle of a task.'],
          ['It magically locked itself behind him.', 'Not without a built-in self-closing mechanism!']
        ]
      }
    },
    {
      title: 'Buffaloes in the Marigold Patch',
      setting: 'Courtyard Garden',
      narration: 'Chachi looks out the window and gasps as three cheerful buffaloes stroll right into her prize garden.',
      speaker: 'Chachi',
      mood: 'frustrated',
      palette: 'ochre',
      dialogue: 'Pappu! You opened the gate, got interrupted, and never closed it! Relying on memory alone works only when nothing goes wrong.',
      bubble: 'Relying on memory fails when surprises happen!',
      companion: 'Pappu'
    },
    {
      title: 'Why "I Will Remember" Is Not Enough',
      setting: 'Courtyard Garden',
      narration: 'Pappu scratches his head, finally seeing the real flaw in his habit.',
      speaker: 'Pappu',
      mood: 'confused',
      palette: 'sage',
      dialogue: 'I genuinely meant to shut it! I just did not expect the bee. How do you make sure a gate closes even when you are startled?',
      bubble: 'How do we guarantee it closes even during chaos?',
      companion: 'Chachi'
    },
    {
      title: 'The Self-Closing Spring Hinge',
      setting: 'Village Shed',
      narration: 'Chachi brings over a sturdy spring-loaded hinge and attaches it to the gate frame.',
      speaker: 'Chachi',
      mood: 'excited',
      palette: 'ochre',
      dialogue: 'You tie the closing action to the gate itself! The moment you step out—calmly OR in a panic—the spring automatically pulls it shut.',
      bubble: 'Attach the cleanup to the gate itself!',
      companion: 'Pappu'
    },
    {
      title: 'Testing the Rule with a Surprise',
      setting: 'Village Shed',
      narration: 'Pappu tries again. Halfway through grabbing the bucket, he pretends a bee chases him out.',
      speaker: 'Pappu',
      mood: 'laughing',
      palette: 'sage',
      dialogue: 'Click! It snapped shut the instant I left! I did not even have to think about closing it.',
      bubble: 'It closed automatically the instant I left!',
      companion: 'Chachi'
    },
    {
      title: 'Where Else Do We Need This?',
      setting: 'Evening Porch',
      narration: 'Chachi smiles as they think of other shared resources around the house.',
      speaker: 'Chachi',
      mood: 'thoughtful',
      palette: 'ochre',
      dialogue: 'Borrowing a study room and turning off the lights when you leave, closing a diary after writing, or returning a library key—setup and cleanup belong together.',
      bubble: 'Setup and cleanup belong together as one block!',
      companion: 'Pappu'
    },
    {
      title: 'Calm Peace of Mind',
      setting: 'Sunset',
      narration: 'With the spring hinge in place, the marigolds are safe and the shed is secure for the night.',
      speaker: 'Pappu',
      mood: 'happy',
      palette: 'sage',
      dialogue: 'Whenever you borrow something temporarily, let a clear rule guarantee both the opening and the closing—no matter what surprises happen in between.',
      bubble: 'Guaranteed setup, guaranteed cleanup!',
      companion: 'Chachi'
    }
  ],
  games: {
    dragDrop: {
      prompt: 'Put the lifecycle of safely using a shared resource in order:',
      items: ['Automatic cleanup runs (even on surprise)', 'Open / acquire the resource', 'Use the resource inside the block', 'Finish or hit an unexpected interruption'],
      answer: ['Open / acquire the resource', 'Use the resource inside the block', 'Finish or hit an unexpected interruption', 'Automatic cleanup runs (even on surprise)'],
      hint: 'Always begin by acquiring/opening the resource before using it.',
      win: 'Nailed it! Automatic cleanup after finishing—or interrupting—is the core idea.'
    },
    match: {
      prompt: 'Match each everyday analogy with the principle it demonstrates:',
      pairs: [
        ['Spring-loaded shed gate', 'Automatic cleanup when leaving a block'],
        ['Turning off lights in a borrowed room', 'Releasing a resource once you are done'],
        ['Getting chased by a bee mid-errand', 'An unexpected error interrupting normal flow']
      ],
      win: 'All matched! You understand why guaranteed cleanup matters.'
    },
  },
  python: {
    explanation: 'In Python, a context manager uses the with statement to guarantee setup (__enter__) and automatic cleanup (__exit__)—even if an exception occurs inside the block.',
    code: 'with open("notes.txt", "w") as file:\n    file.write("Gate closed safely!")\n# file.close() runs automatically here',
    output: 'notes.txt written and closed safely (even if an error occurred).',
    lineNotes: [
      'The with statement calls __enter__ to acquire the resource.',
      'When the indented block ends—normally or via an error—Python calls __exit__.',
      'This prevents leaked files, stuck locks, and unclosed network connections.'
    ]
  },
  quickNotes: [
    ['What it is', 'A pattern that pairs resource setup with guaranteed automatic cleanup.'],
    ['Why we need it', 'Manual cleanup is easily skipped when errors or early returns happen.'],
    ['Main problem solved', 'Prevents resource leaks (open files, locks, connections).'],
    ['Key points', 'Uses the with statement; runs __enter__ then __exit__; safe even on exceptions.'],
    ['Real-world analogy', 'A spring-loaded gate that snaps shut behind you no matter how fast you leave.']
  ]
};

// Slower chapters, placed after the original scene numbered "after".
{
  const extra = [
  {
    "after": 0,
    "title": "Morning Tea",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "happy",
    "narration": "Chachi pours tea while the buffaloes chew.",
    "dialogue": "Moti, Gauri and Lali are family. But show them an open gate and they forget their manners.",
    "bubble": "Moti, Gauri and Lali are family."
  },
  {
    "after": 0,
    "title": "Pappu's Promise",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "laughing",
    "narration": "Pappu puffs out his chest.",
    "dialogue": "Chachi, my memory is as strong as Moti. Stronger, even.",
    "bubble": "Chachi, my memory is as strong as Moti."
  },
  {
    "after": 0,
    "title": "The Garden",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "thoughtful",
    "narration": "She looks fondly at her marigolds.",
    "dialogue": "I have grown those since spring. The fair is next week. That gate is all that protects them.",
    "bubble": "I have grown those since spring."
  },
  {
    "after": 2,
    "title": "The Damage",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "frustrated",
    "narration": "Half the flowers are flat.",
    "dialogue": "One open gate, and a whole season of work is in Moti’s stomach.",
    "bubble": "One open gate, and a whole season of work is in Moti’s stomach."
  },
  {
    "after": 2,
    "title": "Whose Fault?",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "frustrated",
    "narration": "Pappu kicks a pebble.",
    "dialogue": "Blame the bee! Blame the thunder! I did everything right until then.",
    "bubble": "Blame the bee!"
  },
  {
    "after": 3,
    "title": "Try Harder",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "thoughtful",
    "narration": "He thinks hard.",
    "dialogue": "Tomorrow I will concentrate. I will repeat “gate, gate, gate” the whole time.",
    "bubble": "Tomorrow I will concentrate."
  },
  {
    "after": 3,
    "title": "The Chant Fails",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "shocked",
    "narration": "A pot crashes mid-chant.",
    "dialogue": "Gate, gate, ga— what was that?! Oh no. I ran again.",
    "bubble": "Gate, gate, ga— what was that?!"
  },
  {
    "after": 3,
    "title": "Too Many Exits",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "thoughtful",
    "narration": "Chachi counts on her fingers.",
    "dialogue": "You may leave finished, frightened, called away or in tears. You cannot plan a reminder for each.",
    "bubble": "You may leave finished, frightened, called away or in tears."
  },
  {
    "after": 3,
    "title": "A String Around the Finger",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "confused",
    "narration": "He ties a red thread.",
    "dialogue": "The thread reminds me only if I look at it. A running man looks at the road.",
    "bubble": "The thread reminds me only if I look at it."
  },
  {
    "after": 3,
    "title": "Library Books",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "happy",
    "narration": "She waves an overdue slip.",
    "dialogue": "It is like a tap, a borrowed book or a lit stove. Taking is easy. Giving back is what slips.",
    "bubble": "It is like a tap, a borrowed book or a lit stove."
  },
  {
    "after": 4,
    "title": "The Real Idea",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "excited",
    "narration": "She draws two hands in the dust.",
    "dialogue": "Opening and closing are a pair. Agree on both at the very start.",
    "bubble": "Opening and closing are a pair."
  },
  {
    "after": 4,
    "title": "Before and After",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "confused",
    "narration": "Pappu frowns at the drawing.",
    "dialogue": "So something happens as I enter, and something is promised for when I leave?",
    "bubble": "So something happens as I enter, and something is promised for when I leave?"
  },
  {
    "after": 5,
    "title": "Any Way Out",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "excited",
    "narration": "He leaves three different ways.",
    "dialogue": "Walking, running, hopping. It closes every time. It never asks why!",
    "bubble": "Walking, running, hopping."
  },
  {
    "after": 5,
    "title": "The Spilled Bucket",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "shocked",
    "narration": "Milk runs across the floor.",
    "dialogue": "The gate shut, but the milk is still spilled! Your magic is broken.",
    "bubble": "The gate shut, but the milk is still spilled!"
  },
  {
    "after": 5,
    "title": "Closing Is Not Curing",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "thoughtful",
    "narration": "Chachi hands him a cloth.",
    "dialogue": "The hinge promised to close, nothing more. You must still face the spill and tell me about it.",
    "bubble": "The hinge promised to close, nothing more."
  },
  {
    "after": 5,
    "title": "Two Doors",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "confused",
    "narration": "She points to the feed store inside.",
    "dialogue": "Now you open the gate, then the feed store. Which must close first?",
    "bubble": "Now you open the gate, then the feed store."
  },
  {
    "after": 5,
    "title": "Last In, First Out",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "excited",
    "narration": "He mimes stepping back out.",
    "dialogue": "The feed store! I opened it last. Then the gate, as I retrace my steps.",
    "bubble": "The feed store!"
  },
  {
    "after": 6,
    "title": "When Not Needed",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "thoughtful",
    "narration": "Pappu eyes a stone bench.",
    "dialogue": "Must my bench close itself too? Nothing is opened or borrowed there.",
    "bubble": "Must my bench close itself too?"
  },
  {
    "after": 6,
    "title": "No Need",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "laughing",
    "narration": "Chachi laughs.",
    "dialogue": "Quite right. Where nothing must be given back, a special mechanism is only clutter.",
    "bubble": "Quite right."
  },
  {
    "after": 6,
    "title": "Even Hinges Have Limits",
    "speaker": "Chachi",
    "companion": "Pappu",
    "mood": "thoughtful",
    "narration": "A storm cloud passes.",
    "dialogue": "If a flood carries off the whole gate, no hinge can act. It guards ordinary surprises, not every disaster.",
    "bubble": "If a flood carries off the whole gate, no hinge can act."
  },
  {
    "after": 6,
    "title": "Explain It Back",
    "speaker": "Pappu",
    "companion": "Chachi",
    "mood": "happy",
    "narration": "He teaches little Munni.",
    "dialogue": "Whenever you take or open something, fix the giving back to it, so leaving does it for you.",
    "bubble": "Whenever you take or open something, fix the giving back to it, so leaving does it for you."
  }
];
  window.STORY.scenes = window.STORY.scenes.flatMap((scene, i) => [scene, ...extra.filter(x => x.after === i).map(x => ({ setting: scene.setting, palette: scene.palette, ...x }))]);
}
