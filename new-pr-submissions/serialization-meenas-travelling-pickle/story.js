window.STORY = {
  kicker: 'Chapter 1 · A Conceptual Storybook',
  title: "Meena's Travelling Pickle",
  subtitle: 'How do you send a rich, living recipe across the ocean without spilling a single drop? Follow Meena and Kabir as they discover why things must be packed before they travel.',
  coverImage: 'assets/meena.png',
  scenes: [
    {
      title: 'A Jar Too Fragile for the Post',
      setting: 'Meena’s Kitchen · Morning',
      narration: 'Meena’s cousin in London misses home-style mango pickle. On the counter sits a gleaming ceramic jar full of spice, oil, and memories.',
      speaker: 'Meena',
      mood: 'happy',
      palette: 'rose',
      dialogue: 'Kabir, I want to send this exact pickle to London. Not just the mango—the spice balance, the oil, everything exactly as it sits here.',
      bubble: 'I want it to arrive tasting just like home!',
      companion: 'Kabir'
    },
    {
      title: 'The First Disagreement',
      setting: 'The Post Office Counter',
      narration: 'Kabir stares at the open glass jar sitting on the shipping scale and shakes his head.',
      speaker: 'Kabir',
      mood: 'confused',
      palette: 'sage',
      dialogue: 'You cannot mail an open kitchen counter! The courier only accepts sealed, flat, labeled parcels that fit inside a standard crate.',
      bubble: 'The courier only accepts sealed parcels!',
      companion: 'Meena',
      decision: {
        prompt: 'What would happen if they mailed the open jar anyway?',
        options: [
          ['It would spill and lose its structure on the journey.', 'Exactly. A complex, living arrangement rarely survives raw transit without being converted into a safe, portable form.'],
          ['It would magically arrive untouched.', 'In real life—and in computing—fragile things in memory cannot just be tossed onto a wire as-is.']
        ]
      }
    },
    {
      title: 'Why Just Writing the Title Fails',
      setting: 'Packing Table',
      narration: 'Meena tries writing "Mango Pickle" on a postcard instead.',
      speaker: 'Meena',
      mood: 'frustrated',
      palette: 'rose',
      dialogue: 'If I only write the name on a card, my cousin gets words—not the actual pickle! All the details, layers, and ratios are lost.',
      bubble: 'A label alone loses all the details!',
      companion: 'Kabir'
    },
    {
      title: 'The Breakthrough: Pack into a Safe Format',
      setting: 'Packing Table',
      narration: 'Kabir pulls out a vacuum-sealed travel pouch and a step-by-step packing sheet.',
      speaker: 'Kabir',
      mood: 'excited',
      palette: 'sage',
      dialogue: 'What if we convert the entire jar into a sealed, standard stream of neat packets? Nothing gets lost, and every courier knows how to carry it.',
      bubble: 'Convert the whole thing into a neat, sealed packet!',
      companion: 'Meena'
    },
    {
      title: 'Wait—Does It Still Taste the Same?',
      setting: 'Packing Table',
      narration: 'Meena squints at the flat travel pouch with skepticism.',
      speaker: 'Meena',
      mood: 'thoughtful',
      palette: 'rose',
      dialogue: 'Right now it does not look like a jar on my shelf anymore. It looks like a flat strip of sealed packets. How will London use it?',
      bubble: 'How will my cousin get the real jar back?',
      companion: 'Kabir'
    },
    {
      title: 'Unpacking on the Other Side',
      setting: 'London Kitchen',
      narration: 'A week later, her cousin opens the parcel and follows the reverse process.',
      speaker: 'Kabir',
      mood: 'laughing',
      palette: 'sage',
      dialogue: 'That is the magic of a two-way process! First you pack it to travel safely; on arrival, you unpack it back into the exact original jar.',
      bubble: 'Pack to travel, unpack to use again!',
      companion: 'Meena'
    },
    {
      title: 'Where Else Does This Idea Matter?',
      setting: 'Evening Tea',
      narration: 'Over tea, Meena realizes this pattern appears everywhere in everyday life.',
      speaker: 'Meena',
      mood: 'shocked',
      palette: 'rose',
      dialogue: 'Wait—saving a board game mid-match, mailing a flat-pack chair, or recording a voice note to play next year… they are all the same idea!',
      bubble: 'Saving, mailing, and sharing all use this idea!',
      companion: 'Kabir'
    },
    {
      title: 'The Quiet Warning',
      setting: 'Evening Tea',
      narration: 'Kabir offers one last thoughtful tip before closing the notebook.',
      speaker: 'Kabir',
      mood: 'thoughtful',
      palette: 'sage',
      dialogue: 'Just never blindly open a mysterious sealed parcel from a stranger. Always know who packed it—and make sure both sides agree on the format.',
      bubble: 'Only unpack parcels from sources you trust.',
      companion: 'Meena'
    }
  ],
  games: {
    dragDrop: {
      prompt: 'Put the four stages of sending a fragile item safely in the right conceptual order:',
      items: ['Unpack back into original form', 'Original complex item at home', 'Pack into a safe portable form', 'Travel or store safely'],
      answer: ['Original complex item at home', 'Pack into a safe portable form', 'Travel or store safely', 'Unpack back into original form'],
      hint: 'Start with the living item at home before packing it for travel.',
      win: 'Spot on! You just traced the full round-trip idea of packing and unpacking.'
    },
    match: {
      prompt: 'Match each real-world situation with the principle it represents:',
      pairs: [
        ['Vacuum-sealing a meal for a flight', 'Converting something rich into a travel-safe format'],
        ['Rebuilding a flat-pack chair at home', 'Restoring the original usable structure'],
        ['Refusing a mystery parcel from a stranger', 'Safety rule: only unpack trusted data']
      ],
      win: 'Every pair matched! You clearly understand why this concept exists.'
    },
  },
  python: {
    explanation: 'In Python, this two-way process is called serialization (and deserialization). Modules like json or pickle turn live Python objects into text or bytes so they can be saved to a file or sent over a network, and then rebuild them later.',
    code: 'import json\n\njar = {"flavor": "mango", "spice": "medium"}\npacked = json.dumps(jar)        # pack into text\nrestored = json.loads(packed)   # unpack back to dict\nprint(restored["flavor"])',
    output: 'mango',
    lineNotes: [
      'json.dumps(...) converts a Python object into a portable JSON string.',
      'json.loads(...) reads that string back into a live Python dictionary.',
      'Security rule: avoid using pickle on data from untrusted sources; prefer json for safe data sharing.'
    ]
  },
  quickNotes: [
    ['What it is', 'Converting a live object into a storable/portable format and restoring it later.'],
    ['Why we need it', 'Memory disappears when a program stops, and networks only carry plain text or bytes.'],
    ['Main problem solved', 'Preserving full structure and details during saving or transfer.'],
    ['Key points', 'Two-way process (pack → unpack); JSON is safe and readable; never unpickle untrusted data.'],
    ['Real-world analogy', 'Flat-packing furniture for shipping, then reassembling it at home.']
  ]
};

// Slower chapters, placed after the original scene numbered "after".
{
  const extra = [
  {
    "after": 0,
    "title": "Grandmother's Jar",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "happy",
    "narration": "The kitchen smells of mustard and mango.",
    "dialogue": "Cousin Riya in London misses this taste. It was our grandmother’s.",
    "bubble": "Cousin Riya in London misses this taste."
  },
  {
    "after": 0,
    "title": "Kabir the Doubter",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "laughing",
    "narration": "Kabir leans on the doorframe.",
    "dialogue": "Send a jar across an ocean? Send a photo and be done.",
    "bubble": "Send a jar across an ocean?"
  },
  {
    "after": 0,
    "title": "What Matters",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "thoughtful",
    "narration": "She touches the lid.",
    "dialogue": "A photo shows the colour. It cannot tell her how to make it.",
    "bubble": "A photo shows the colour."
  },
  {
    "after": 1,
    "title": "The Broken Parcel",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "shocked",
    "narration": "A trial jar returns, leaking.",
    "dialogue": "Glass everywhere! It was never built for that journey.",
    "bubble": "Glass everywhere!"
  },
  {
    "after": 1,
    "title": "Whose Fault?",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "frustrated",
    "narration": "She glares at the parcel.",
    "dialogue": "The courier was careless!",
    "bubble": "The courier was careless!"
  },
  {
    "after": 2,
    "title": "Read It on the Phone",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "confused",
    "narration": "He calls Riya and talks very fast.",
    "dialogue": "A bit of this, some of that... she says she lost me at “some”.",
    "bubble": "A bit of this, some of that..."
  },
  {
    "after": 2,
    "title": "Private Shorthand",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "thoughtful",
    "narration": "She shows her notes full of little stars.",
    "dialogue": "One star means a pinch. But only I know that.",
    "bubble": "One star means a pinch."
  },
  {
    "after": 2,
    "title": "Writer and Reader",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "thoughtful",
    "narration": "He draws two stick figures.",
    "dialogue": "Both ends must agree what every mark means, before anything is sent.",
    "bubble": "Both ends must agree what every mark means, before anything is sent."
  },
  {
    "after": 2,
    "title": "Boxes Inside",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "confused",
    "narration": "She counts the ingredients.",
    "dialogue": "The pickle holds a masala, and the masala holds its own spices.",
    "bubble": "The pickle holds a masala, and the masala holds its own spices."
  },
  {
    "after": 2,
    "title": "Keeping the Shape",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "excited",
    "narration": "He nests small boxes in a big one.",
    "dialogue": "Then the packing must show what belongs inside what.",
    "bubble": "Then the packing must show what belongs inside what."
  },
  {
    "after": 3,
    "title": "A Number or a Word?",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "confused",
    "narration": "Riya asks to double it.",
    "dialogue": "I wrote “two” beside the salt. Is that a quantity to double, or a brand name?",
    "bubble": "I wrote “two” beside the salt."
  },
  {
    "after": 3,
    "title": "Say What It Is",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "thoughtful",
    "narration": "He labels each entry.",
    "dialogue": "The form must keep amounts as amounts and names as names.",
    "bubble": "The form must keep amounts as amounts and names as names."
  },
  {
    "after": 4,
    "title": "The Test Run",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "happy",
    "narration": "She hands the page to a neighbour.",
    "dialogue": "If she can make it without asking me anything, it is complete.",
    "bubble": "If she can make it without asking me anything, it is complete."
  },
  {
    "after": 5,
    "title": "Something Missing",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "shocked",
    "narration": "Riya’s batch tastes flat.",
    "dialogue": "I never wrote how long to sun it!",
    "bubble": "I never wrote how long to sun it!"
  },
  {
    "after": 5,
    "title": "Only What Was Packed",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "thoughtful",
    "narration": "He checks the sheet.",
    "dialogue": "Unpacking returns what went in. A forgotten detail cannot reappear.",
    "bubble": "Unpacking returns what went in."
  },
  {
    "after": 6,
    "title": "For Later Too",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "excited",
    "narration": "She files a copy in a tin.",
    "dialogue": "It helps across time, not only distance. My grandchildren can read it.",
    "bubble": "It helps across time, not only distance."
  },
  {
    "after": 6,
    "title": "Not Everything Travels",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "confused",
    "narration": "He sniffs the air.",
    "dialogue": "Can you pack the smell, or Grandma’s humming?",
    "bubble": "Can you pack the smell, or Grandma’s humming?"
  },
  {
    "after": 6,
    "title": "The Limits",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "thoughtful",
    "narration": "She smiles softly.",
    "dialogue": "No. Living moments do not fit on a page. We pack the information needed to rebuild what we can.",
    "bubble": "No."
  },
  {
    "after": 6,
    "title": "Is It Secret?",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "confused",
    "narration": "She eyes the postman.",
    "dialogue": "Packed means nobody can read it, yes?",
    "bubble": "Packed means nobody can read it, yes?"
  },
  {
    "after": 6,
    "title": "Packed Is Not Locked",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "shocked",
    "narration": "He reads the label aloud.",
    "dialogue": "Anyone who knows the format can read it. Secrecy needs a lock of its own.",
    "bubble": "Anyone who knows the format can read it."
  },
  {
    "after": 6,
    "title": "Old Forms, New Forms",
    "speaker": "Meena",
    "companion": "Kabir",
    "mood": "thoughtful",
    "narration": "She adds a jaggery line.",
    "dialogue": "If I change the layout, Riya must know, or she may read it wrongly.",
    "bubble": "If I change the layout, Riya must know, or she may read it wrongly."
  },
  {
    "after": 6,
    "title": "No Need to Pack",
    "speaker": "Kabir",
    "companion": "Meena",
    "mood": "laughing",
    "narration": "He tastes a spoonful.",
    "dialogue": "And for me, sitting right here? Just pass the jar!",
    "bubble": "And for me, sitting right here?"
  }
];
  window.STORY.scenes = window.STORY.scenes.flatMap((scene, i) => [scene, ...extra.filter(x => x.after === i).map(x => ({ setting: scene.setting, palette: scene.palette, ...x }))]);
}
