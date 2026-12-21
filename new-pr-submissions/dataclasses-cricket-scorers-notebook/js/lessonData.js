// lessonData.js
// All the story text, questions and Python checks live here, so the lesson can
// be edited without touching lessonEngine.js.
//
// Step types: choice, multi, demo, compare, code.
// Text supports `code` and **bold**. In "checks", expect(label, test, hint)
// is provided by the Python runner.

window.LESSON = {
  title: "The Cricket Scorer's Notebook",
  concept: 'Dataclasses',

  stages: [
    // ------------------------------------------------------------------ 1
    {
      id: 'match-day',
      title: 'Match day',
      story: [
        "It's Friday afternoon and class 8B is playing 8C on the school ground. Coach Rao hands you the green scorebook and a pencil.",
        "\"You're the scorer today,\" he says. \"Every batter gets a card. Keep them tidy, because the umpire will ask to see them.\"",
        "Before you write a single line, think about what one batter's card needs to hold."
      ],
      steps: [
        {
          type: 'multi',
          prompt: "Tick everything a batter's card should keep track of.",
          options: [
            { text: "The batter's name", correct: true },
            { text: 'Runs scored so far', correct: true },
            { text: 'Balls faced so far', correct: true },
            { text: 'Whether the batter is out', correct: true },
            { text: 'What the umpire had for lunch', correct: false, why: "Interesting, but it has nothing to do with the batter. It doesn't belong on the card." },
            { text: 'The colour of the pitch cover', correct: false, why: 'That belongs to the ground, not to a batter. Leave it off the card.' }
          ],
          missing: 'Not quite there yet. Something a scorer would really need is still unticked.',
          right: 'Yes. Name, runs, balls and out-or-not are exactly what a scorer writes down for every batter.',
          reveal: {
            coach: true,
            text: [
              "Four facts, and they always travel together. Asha's 12 runs mean nothing without Asha's name beside them.",
              "When a few facts belong together like this, programmers bundle them into one thing and give the bundle a name. In Python the blueprint for that bundle is a **class**, and each card made from it is an **object**."
            ],
            preview: {
              title: 'One card',
              rows: [['name', 'Asha'], ['runs', '12'], ['balls', '9'], ['is_out', 'False']]
            }
          }
        }
      ]
    },

    // ------------------------------------------------------------------ 2
    {
      id: 'blueprint',
      title: 'Drawing the blueprint',
      story: [
        "There are 22 players, so 22 cards. You don't want to rule each one by hand, so you draw one blueprint and stamp out cards from it.",
        "In Python, a method called `__init__` is the part of the blueprint that fills in a new card the moment it is created. The player's facts get stored on the card with `self`."
      ],
      steps: [
        {
          type: 'code',
          prompt: 'Finish `__init__` so each card stores its name, runs, balls and is_out.',
          label: 'Player class',
          starter: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        # store each fact on the card, like: self.name = name',
            '        pass',
            '',
            '',
            'asha = Player("Asha", 12, 9, False)',
            'print(asha.name, asha.runs)'
          ].join('\n'),
          solution: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        self.name = name',
            '        self.runs = runs',
            '        self.balls = balls',
            '        self.is_out = is_out',
            '',
            '',
            'asha = Player("Asha", 12, 9, False)',
            'print(asha.name, asha.runs)'
          ].join('\n'),
          hints: [
            '`self.name = name` puts the name onto this particular card.',
            'Do the same for runs, balls and is_out. That is four lines in total.',
            'Each line has the same shape: `self.<fact> = <fact>`.'
          ],
          checks: [
            'def make():',
            '    return Player("Asha", 12, 9, False)',
            'expect("A Player can be created from four facts", lambda: make() is not None, "__init__ should take name, runs, balls and is_out.")',
            'expect("The card remembers the name", lambda: make().name == "Asha", "Store it with self.name = name")',
            'expect("The card remembers the runs", lambda: make().runs == 12, "Store it with self.runs = runs")',
            'expect("The card remembers the balls", lambda: make().balls == 9, "Store it with self.balls = balls")',
            'expect("The card remembers if the batter is out", lambda: make().is_out is False, "Store it with self.is_out = is_out")',
            'expect("Every card keeps its own facts", lambda: Player("Imran", 40, 31, True).name == "Imran" and make().name == "Asha", "Use self. on each line so the facts stay with their own card.")'
          ].join('\n'),
          reveal: {
            text: [
              '`Player("Asha", 12, 9, False)` stamps out a new card each time you call it, and every card keeps its own facts.'
            ]
          }
        }
      ]
    },

    // ------------------------------------------------------------------ 3
    {
      id: 'reading-a-card',
      title: 'Reading a card aloud',
      story: [
        'The match is under way and the commentator wants Asha\'s card read out on the mic. You print it and look at the screen.'
      ],
      steps: [
        {
          type: 'demo',
          prompt: 'Run this and see what Python prints for a card.',
          code: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        self.name = name',
            '        self.runs = runs',
            '        self.balls = balls',
            '        self.is_out = is_out',
            '',
            '',
            'print(Player("Asha", 12, 9, False))'
          ].join('\n'),
          reveal: {
            text: [
              "That is useless on a mic. Python doesn't know how you want a card described, so it prints where the card lives in memory.",
              'A method called `__repr__` lets a card describe itself in words. Whatever it returns is what `print` shows.'
            ]
          }
        },
        {
          type: 'code',
          prompt: "Write `__repr__` so Asha's card prints as `Player(name='Asha', runs=12, balls=9, is_out=False)`.",
          label: 'Player class with __repr__',
          starter: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        self.name = name',
            '        self.runs = runs',
            '        self.balls = balls',
            '        self.is_out = is_out',
            '',
            '    def __repr__(self):',
            '        # return the text that describes this card',
            '        pass',
            '',
            '',
            'print(Player("Asha", 12, 9, False))'
          ].join('\n'),
          solution: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        self.name = name',
            '        self.runs = runs',
            '        self.balls = balls',
            '        self.is_out = is_out',
            '',
            '    def __repr__(self):',
            '        return f"Player(name={self.name!r}, runs={self.runs!r}, balls={self.balls!r}, is_out={self.is_out!r})"',
            '',
            '',
            'print(Player("Asha", 12, 9, False))'
          ].join('\n'),
          hints: [
            'If Python says something "returned non-string", your `__repr__` is not giving back any text yet.',
            'Use an f-string, which lets you drop values into text with curly braces.',
            '`{self.name!r}` puts the name in with its quote marks, which is what the target text has.',
            '`return` the text. Printing inside `__repr__` would not work.'
          ],
          checks: [
            'def card(*args):',
            '    return Player(*args)',
            'expect("Asha\'s card reads out correctly", lambda: repr(card("Asha", 12, 9, False)) == "Player(name=\'Asha\', runs=12, balls=9, is_out=False)", "It should read exactly: Player(name=\'Asha\', runs=12, balls=9, is_out=False)")',
            'expect("It works for other players too", lambda: repr(card("Imran", 40, 31, True)) == "Player(name=\'Imran\', runs=40, balls=31, is_out=True)", "Use the card\'s own values with self., not the text for Asha.")',
            'expect("__repr__ returns text", lambda: isinstance(card("A", 0, 0, False).__repr__(), str), "Use return, not print, inside __repr__.")'
          ].join('\n'),
          reveal: {
            text: ['Now the card says what is on it. That is what `__repr__` is for.']
          }
        }
      ]
    },

    // ------------------------------------------------------------------ 4
    {
      id: 'same-player-twice',
      title: 'The same player twice',
      story: [
        "Halfway through, you spot something. Asha has been written down twice: once by you and once by the other scorer. Both cards say exactly the same thing.",
        "You ask Python whether they are the same."
      ],
      steps: [
        {
          type: 'demo',
          prompt: 'Run this and look at the answer.',
          code: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        self.name = name',
            '        self.runs = runs',
            '        self.balls = balls',
            '        self.is_out = is_out',
            '',
            '',
            'my_entry = Player("Asha", 12, 9, False)',
            'other_entry = Player("Asha", 12, 9, False)',
            'print(my_entry == other_entry)'
          ].join('\n'),
          reveal: {
            text: [
              "`False`, even though everything on both cards matches. By default Python only asks whether two cards are the very same object, not whether they say the same thing.",
              'A method called `__eq__` lets you decide what "equal" means for your own cards.'
            ]
          }
        },
        {
          type: 'code',
          prompt: 'Write `__eq__` so two cards are equal when all four facts match. It should also cope when the other side is not a Player at all.',
          label: 'Player class with __eq__',
          starter: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        self.name = name',
            '        self.runs = runs',
            '        self.balls = balls',
            '        self.is_out = is_out',
            '',
            '    def __eq__(self, other):',
            '        # equal when name, runs, balls and is_out all match',
            '        pass',
            '',
            '',
            'my_entry = Player("Asha", 12, 9, False)',
            'other_entry = Player("Asha", 12, 9, False)',
            'print(my_entry == other_entry)'
          ].join('\n'),
          solution: [
            'class Player:',
            '    def __init__(self, name, runs, balls, is_out):',
            '        self.name = name',
            '        self.runs = runs',
            '        self.balls = balls',
            '        self.is_out = is_out',
            '',
            '    def __eq__(self, other):',
            '        if not isinstance(other, Player):',
            '            return NotImplemented',
            '        return (self.name == other.name and self.runs == other.runs',
            '                and self.balls == other.balls and self.is_out == other.is_out)',
            '',
            '',
            'my_entry = Player("Asha", 12, 9, False)',
            'other_entry = Player("Asha", 12, 9, False)',
            'print(my_entry == other_entry)'
          ].join('\n'),
          hints: [
            'Compare each fact of `self` with the same fact of `other`, joined with `and`.',
            'Comparing a card with plain text like "Asha" should not crash. Check `isinstance(other, Player)` first.',
            'If `other` is not a Player, `return NotImplemented` and Python will treat them as not equal.'
          ],
          checks: [
            'expect("Two cards with the same facts are equal", lambda: (Player("Asha", 12, 9, False) == Player("Asha", 12, 9, False)) is True, "Return True when name, runs, balls and is_out all match.")',
            'expect("Different runs means not equal", lambda: (Player("Asha", 12, 9, False) == Player("Asha", 13, 9, False)) is False, "Every fact has to be compared, runs included.")',
            'expect("Different names means not equal", lambda: (Player("Asha", 12, 9, False) == Player("Meera", 12, 9, False)) is False, "Compare the names too.")',
            'expect("Comparing with something that is not a Player does not crash", lambda: (Player("Asha", 12, 9, False) == "Asha") is False, "Check isinstance(other, Player) before reading other.name.")'
          ].join('\n'),
          reveal: {
            text: ['Now the two entries are recognised as the same player. That is what `__eq__` is for.']
          }
        }
      ]
    },

    // ------------------------------------------------------------------ 5
    {
      id: 'the-shortcut',
      title: 'The shortcut',
      story: [
        "Coach Rao looks over your shoulder at the three methods you have written. \"Good work,\" he says. \"Now here is something I wish someone had shown me. Every kind of card you will ever make needs the same three jobs: store the facts, describe itself, compare itself.\"",
        'Python can write those three for you. You only list the facts.'
      ],
      steps: [
        {
          type: 'compare',
          left: {
            title: 'Written by hand',
            code: [
              'class Player:',
              '    def __init__(self, name, runs, balls, is_out):',
              '        self.name = name',
              '        self.runs = runs',
              '        self.balls = balls',
              '        self.is_out = is_out',
              '',
              '    def __repr__(self):',
              '        return f"Player(name={self.name!r}, runs={self.runs!r}, balls={self.balls!r}, is_out={self.is_out!r})"',
              '',
              '    def __eq__(self, other):',
              '        if not isinstance(other, Player):',
              '            return NotImplemented',
              '        return (self.name == other.name and self.runs == other.runs',
              '                and self.balls == other.balls and self.is_out == other.is_out)'
            ].join('\n')
          },
          right: {
            title: 'With a dataclass',
            code: [
              'from dataclasses import dataclass',
              '',
              '',
              '@dataclass',
              'class Player:',
              '    name: str',
              '    runs: int',
              '    balls: int',
              '    is_out: bool'
            ].join('\n')
          },
          note: 'The `@dataclass` line sits on top of the class. Each fact is written as a name, a colon and a type. Python builds `__init__`, `__repr__` and `__eq__` from that list.'
        },
        {
          type: 'code',
          prompt: 'Turn Player into a dataclass. `name: str` is done for you. Add runs, balls and is_out.',
          label: 'Player dataclass',
          starter: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Player:',
            '    name: str',
            '    # add runs, balls and is_out here, each with its type',
            '',
            '',
            'asha = Player("Asha", 12, 9, False)',
            'print(asha)',
            'print(asha == Player("Asha", 12, 9, False))'
          ].join('\n'),
          solution: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Player:',
            '    name: str',
            '    runs: int',
            '    balls: int',
            '    is_out: bool',
            '',
            '',
            'asha = Player("Asha", 12, 9, False)',
            'print(asha)',
            'print(asha == Player("Asha", 12, 9, False))'
          ].join('\n'),
          hints: [
            'Each fact is one line: the name, a colon, then its type.',
            'runs and balls are `int`, and is_out is `bool`.',
            'Keep the order name, runs, balls, is_out. That is the order you give them when creating a Player.'
          ],
          checks: [
            'import dataclasses',
            'expect("Player is a dataclass", lambda: dataclasses.is_dataclass(Player), "Put @dataclass on the line above class Player.")',
            'expect("The facts are name, runs, balls, is_out, in that order", lambda: [f.name for f in dataclasses.fields(Player)] == ["name", "runs", "balls", "is_out"], "Add runs, balls and is_out under name, in that order.")',
            'expect("The card describes itself the same way as before", lambda: repr(Player("Asha", 12, 9, False)) == "Player(name=\'Asha\', runs=12, balls=9, is_out=False)", "Check the fact names are spelled exactly runs, balls and is_out.")',
            'expect("Matching cards are equal", lambda: Player("Asha", 12, 9, False) == Player("Asha", 12, 9, False), "")',
            'expect("Different cards are not equal", lambda: (Player("Asha", 12, 9, False) == Player("Asha", 13, 9, False)) is False, "")',
            'expect("You let @dataclass write the methods", lambda: not any(w in __source__ for w in ("def __init__", "def __repr__", "def __eq__")), "The point is to let @dataclass write __init__, __repr__ and __eq__ for you.")'
          ].join('\n'),
          reveal: {
            coach: true,
            text: [
              'Look at the output. It is exactly what your hand-written version printed, with no `__init__`, `__repr__` or `__eq__` in sight.',
              'That is what a dataclass is: a normal class where Python writes the boring methods for you.'
            ]
          }
        }
      ]
    },

    // ------------------------------------------------------------------ 6
    {
      id: 'late-arrival',
      title: 'A late arrival',
      story: [
        "In the 10th over a new batter walks in. All you know is her name: Meera. She has no runs, no balls faced, and she is not out.",
        'Writing `Player("Meera", 0, 0, False)` for every newcomer is tiresome. Defaults can fill in what is obvious.'
      ],
      steps: [
        {
          type: 'code',
          prompt: 'Give runs and balls a default of 0, and is_out a default of False. The name stays required.',
          label: 'Player with defaults',
          starter: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Player:',
            '    name: str',
            '    runs: int',
            '    balls: int',
            '    is_out: bool',
            '',
            '',
            'newcomer = Player("Meera")',
            'print(newcomer)'
          ].join('\n'),
          solution: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Player:',
            '    name: str',
            '    runs: int = 0',
            '    balls: int = 0',
            '    is_out: bool = False',
            '',
            '',
            'newcomer = Player("Meera")',
            'print(newcomer)'
          ].join('\n'),
          hints: [
            'A default goes after the type with an equals sign, like `runs: int = 0`.',
            'Only runs, balls and is_out get defaults. Leave `name: str` alone.'
          ],
          checks: [
            'expect("A newcomer needs only a name", lambda: repr(Player("Meera")) == "Player(name=\'Meera\', runs=0, balls=0, is_out=False)", "The printed card should be Player(name=\'Meera\', runs=0, balls=0, is_out=False).")',
            'expect("Facts can still be given when you know them", lambda: Player("Imran", 5, 4).runs == 5 and Player("Imran", 5, 4).balls == 4, "Giving runs and balls should still work.")',
            'def needs_name():',
            '    try:',
            '        Player()',
            '    except TypeError:',
            '        return True',
            '    return False',
            'expect("A player still needs a name", needs_name, "Only runs, balls and is_out get defaults. Leave name without one.")'
          ].join('\n'),
          reveal: {
            text: ['One thing to remember: fields with a default must come after fields without one. You will see why in the nets.']
          }
        },
        {
          type: 'demo',
          prompt: 'Coach Rao also wants a log of every four and six a batter hits. A list feels right. Try the obvious way and see what Python says.',
          code: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Player:',
            '    name: str',
            '    shots: list = []'
          ].join('\n'),
          reveal: {
            text: [
              'Python stops you on purpose. A default value is created only once, so every player would end up sharing the same list. One batter\'s four would show up on everyone\'s card.',
              '`field(default_factory=list)` says: make a fresh empty list for each new card.'
            ]
          }
        },
        {
          type: 'code',
          prompt: 'Add `shots` with `field(default_factory=list)` so every player gets their own empty list.',
          label: 'Player with a shots list',
          starter: [
            'from dataclasses import dataclass, field',
            '',
            '',
            '@dataclass',
            'class Player:',
            '    name: str',
            '    runs: int = 0',
            '    balls: int = 0',
            '    is_out: bool = False',
            '    # add shots here',
            '',
            '',
            'meera = Player("Meera")',
            'imran = Player("Imran")',
            'meera.shots.append("four")',
            'print(meera.shots)',
            'print(imran.shots)'
          ].join('\n'),
          solution: [
            'from dataclasses import dataclass, field',
            '',
            '',
            '@dataclass',
            'class Player:',
            '    name: str',
            '    runs: int = 0',
            '    balls: int = 0',
            '    is_out: bool = False',
            '    shots: list = field(default_factory=list)',
            '',
            '',
            'meera = Player("Meera")',
            'imran = Player("Imran")',
            'meera.shots.append("four")',
            'print(meera.shots)',
            'print(imran.shots)'
          ].join('\n'),
          hints: [
            'The shape is `shots: list = field(default_factory=list)`.',
            '`field` is already imported on the first line for you.'
          ],
          checks: [
            'import dataclasses',
            'expect("shots is one of the facts", lambda: "shots" in [f.name for f in dataclasses.fields(Player)], "Add a line starting with shots: list")',
            'expect("A new player starts with an empty list", lambda: Player("Kabir").shots == [], "The default should be an empty list, not None.")',
            'expect("Two players do not share one list", lambda: Player("A").shots is not Player("B").shots, "Use field(default_factory=list) so each card gets a fresh list.")',
            'def separate():',
            '    a = Player("A")',
            '    b = Player("B")',
            '    a.shots.append("six")',
            '    return b.shots == []',
            'expect("A six for one batter does not appear on another card", separate, "Each player needs their own list.")'
          ].join('\n'),
          reveal: {
            coach: true,
            text: ['Meera\'s four stays on Meera\'s card, and Imran\'s list is still empty. That is why `default_factory` exists.']
          }
        }
      ]
    },

    // ------------------------------------------------------------------ 7
    {
      id: 'nets',
      title: 'Practice in the nets',
      story: [
        'The innings break. Coach Rao sends you to the nets with three short rounds. There is nothing new here, only practice on what you have already seen.'
      ],
      steps: [
        {
          type: 'choice',
          prompt: 'Round 1. What does this print?\n\n```\nfrom dataclasses import dataclass\n\n@dataclass\nclass Bat:\n    brand: str\n    weight_g: int = 1100\n\nprint(Bat("Kookaburra"))\n```',
          options: [
            { text: "Bat(brand='Kookaburra', weight_g=1100)", correct: true },
            { text: "Bat('Kookaburra', 1100)", correct: false, why: "A dataclass prints each fact with its name, as in brand='Kookaburra'. It does not print just the values." },
            { text: '<__main__.Bat object at 0x...>', correct: false, why: "That is what a plain class prints. @dataclass writes __repr__ for you, so you get a readable description instead." },
            { text: 'TypeError', correct: false, why: 'Nothing is wrong with this code. weight_g has a default, so only brand is needed.' }
          ],
          right: 'Right. brand is given, weight_g falls back to its default of 1100, and @dataclass has already written the readable `__repr__`.'
        },
        {
          type: 'code',
          prompt: 'Round 2. The new ball will not print properly and Python complains. Find what is missing and fix it.',
          label: 'Ball class',
          starter: [
            'from dataclasses import dataclass',
            '',
            '',
            'class Ball:',
            '    colour: str',
            '    overs_used: int = 0',
            '',
            '',
            'new_ball = Ball("red")',
            'print(new_ball)'
          ].join('\n'),
          solution: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Ball:',
            '    colour: str',
            '    overs_used: int = 0',
            '',
            '',
            'new_ball = Ball("red")',
            'print(new_ball)'
          ].join('\n'),
          hints: [
            'Read the error. It says Ball takes no arguments, so nothing built an `__init__`.',
            'The class has the facts written, but nobody told Python to turn it into a dataclass.'
          ],
          checks: [
            'import dataclasses',
            'expect("Ball is a dataclass", lambda: dataclasses.is_dataclass(Ball), "Add @dataclass on the line above class Ball.")',
            'expect("Ball(\'red\') uses the default overs_used", lambda: repr(Ball("red")) == "Ball(colour=\'red\', overs_used=0)", "")'
          ].join('\n'),
          reveal: {
            text: ['Annotations alone do nothing. Without `@dataclass` on top, it is still an ordinary class with two labels in it.']
          }
        },
        {
          type: 'code',
          prompt: 'Round 3. The stump class will not even load. Read Python\'s message and fix the order of the facts.',
          label: 'Stump class',
          starter: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Stump:',
            '    height_cm: int = 71',
            '    material: str',
            '',
            '',
            'print(Stump("ash"))'
          ].join('\n'),
          solution: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Stump:',
            '    material: str',
            '    height_cm: int = 71',
            '',
            '',
            'print(Stump("ash"))'
          ].join('\n'),
          hints: [
            'Python says a non-default fact follows a default one. Which line has the default?',
            'Move `material: str` above `height_cm: int = 71`. Facts without defaults go first.'
          ],
          checks: [
            'expect("Stump(\'ash\') gives the material and the default height", lambda: repr(Stump("ash")) == "Stump(material=\'ash\', height_cm=71)", "Put material first, then height_cm with its default.")',
            'expect("A different height can still be given", lambda: Stump("ash", 72).height_cm == 72, "")'
          ].join('\n'),
          reveal: {
            text: [
              'When Python builds `__init__`, the arguments come in the same order as the facts. A required argument cannot come after one with a default, so facts without defaults go first.'
            ]
          }
        }
      ]
    },

    // ------------------------------------------------------------------ 8
    {
      id: 'final-over',
      title: 'The final over',
      story: [
        "The match ends. Coach Rao closes the scorebook and asks one last favour: decide for yourself which tool fits, without being told."
      ],
      steps: [
        {
          type: 'choice',
          prompt: 'The tuck shop wants a record of each item: its name, its price and how many are in stock. It only holds facts. What fits best?',
          options: [
            { text: 'A dataclass', correct: true },
            { text: 'A plain class with hand-written methods', correct: false, why: 'That works, but you would be writing __init__, __repr__ and __eq__ by hand for something that only holds facts.' }
          ],
          right: 'A dataclass. Name, price and stock are just facts, so let Python write the boring methods.'
        },
        {
          type: 'choice',
          prompt: 'The scoreboard needs a stopwatch that can start, pause and reset, and that refuses to pause if it was never started. The rules and actions are the heart of it. What fits best?',
          options: [
            { text: 'A plain class', correct: true },
            { text: 'A dataclass', correct: false, why: 'A dataclass can have methods, but it is best when a class mostly holds facts. Here the rules and actions matter most, so a plain class is easier to read.' }
          ],
          right: 'A plain class. When behaviour is the point, write the class yourself and put the rules in its methods.'
        },
        {
          type: 'choice',
          prompt: 'After the match, you record the two teams, the number of overs and the winner. Again it is mostly facts. What fits best?',
          options: [
            { text: 'A plain class', correct: false, why: 'It would work, but you would be hand-writing methods that @dataclass gives you for free.' },
            { text: 'A dataclass', correct: true }
          ],
          right: 'A dataclass, just like the Player card.'
        },
        {
          type: 'code',
          prompt: 'Write a `Match` dataclass with team_a (str), team_b (str), overs (int, default 20) and winner (str, default ""). Then add a method `is_finished()` that returns True once a winner is set.',
          label: 'Match dataclass',
          starter: [
            'from dataclasses import dataclass',
            '',
            '',
            '# write the Match dataclass here',
            '',
            '',
            'final = Match("8B", "8C")',
            'print(final)',
            'print(final.is_finished())',
            'final.winner = "8B"',
            'print(final.is_finished())'
          ].join('\n'),
          solution: [
            'from dataclasses import dataclass',
            '',
            '',
            '@dataclass',
            'class Match:',
            '    team_a: str',
            '    team_b: str',
            '    overs: int = 20',
            '    winner: str = ""',
            '',
            '    def is_finished(self):',
            '        return self.winner != ""',
            '',
            '',
            'final = Match("8B", "8C")',
            'print(final)',
            'print(final.is_finished())',
            'final.winner = "8B"',
            'print(final.is_finished())'
          ].join('\n'),
          hints: [
            'Start with `@dataclass` and `class Match:`. Then list the four facts, with the two defaults at the end.',
            'A dataclass can have normal methods too. `is_finished` goes inside the class, indented like any method.',
            'The method can `return self.winner != ""`.'
          ],
          checks: [
            'import dataclasses',
            'expect("Match is a dataclass", lambda: dataclasses.is_dataclass(Match), "Put @dataclass above class Match.")',
            'expect("The facts are team_a, team_b, overs, winner, in that order", lambda: [f.name for f in dataclasses.fields(Match)] == ["team_a", "team_b", "overs", "winner"], "Check the names and the order.")',
            'expect("A new match has 20 overs and no winner", lambda: repr(Match("8B", "8C")) == "Match(team_a=\'8B\', team_b=\'8C\', overs=20, winner=\'\')", "overs defaults to 20 and winner defaults to an empty string.")',
            'expect("A match without a winner is not finished", lambda: Match("8B", "8C").is_finished() is False, "is_finished() should be False while winner is empty.")',
            'expect("A match with a winner is finished", lambda: Match("8B", "8C", 10, "8B").is_finished() is True, "is_finished() should be True once winner has text in it.")',
            'expect("Two matches with the same facts are equal", lambda: Match("8B", "8C") == Match("8B", "8C"), "")'
          ].join('\n'),
          reveal: {
            coach: true,
            text: ['A dataclass can still have methods. It is simply a class where Python writes the repetitive parts for you.']
          }
        }
      ],
      finale: {
        title: 'Scorebook closed',
        text: [
          'Coach Rao tucks the scorebook under his arm. \"Tidy cards. 8B won, by the way.\"',
          'Here is what you can now do:'
        ],
        points: [
          'Explain why facts that belong together are bundled into one class.',
          'Write `__init__`, `__repr__` and `__eq__` by hand, and say what each one is for.',
          'Use `@dataclass` and annotated fields to get all three written for you.',
          'Give a field a default, and use `field(default_factory=list)` for lists.',
          'Choose between a dataclass and a plain class by asking whether the class mostly holds facts or mostly does things.'
        ]
      }
    }
  ]
};
