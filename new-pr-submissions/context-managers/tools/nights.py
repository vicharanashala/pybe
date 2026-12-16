"""
The Night That Repeats: the single source of truth for the story and code.

tools/build_traces.py runs every scroll (every combination of slot choices)
in real Python, records what Tock does line by line, and writes
src/data/game.json for the React app. Nothing Tock does on screen is
hand-animated: it is the recorded behaviour of real Python.

Author: Shanmukha Sri Saikumar Medisetty (@editor-shannu)
"""

# Shared helpers every scroll can use. Shown to the learner as "Tock's toolbox".
PRELUDE = '''doors = {}

class Alarm(Exception):
    pass

class FalseAlarm(Alarm):
    pass

class Smoke(Alarm):
    pass

def open_door(name):
    doors[name] = "open"
    print(f"{name} opened")

def shut_door(name):
    doors[name] = "shut"
    print(f"{name} shut")

def count_coins():
    print("Tock counts the coins")

def bell_rings():
    raise Alarm("the bell tower alarm")
'''

# How a night is run. The scroll is exec'd so even a scroll that cannot be
# read (a SyntaxError) still reaches dawn and can be judged.
HARNESS = '''
try:
    exec(compile(SCROLL, "scroll", "exec"), globals())
except Alarm as alarm:
    print(f"ALARM: {alarm}")
except SyntaxError as err:
    print(f"UNREADABLE: {err.msg}")
except Exception as err:
    print(f"BROKEN: {type(err).__name__}: {err}")

left_open = [name for name, state in doors.items() if state == "open"]
print("DAWN:", "open " + ", ".join(left_open) if left_open else "all shut")
'''

NIGHTS = [
    {
        "id": "first-night",
        "title": "The First Night",
        "rooms": ["vault"],
        "story": [
            ["narrator", "Lanternfall. The clock tower strikes eleven. Under it sleeps the Ninth Vault."],
            ["tock", "Evening, Keeper. I am Tock. I do exactly what the scroll says. Nothing more. Nothing less."],
            ["narrator", "The old keeper left one warning: if any door is open when the dawn bell rings, the night repeats."],
            ["tock", "Tonight's scroll is already written. Shall we see how it goes?"],
        ],
        "task": "This scroll was written by the last keeper. Run the night and watch what Tock does.",
        "template": 'open_door("vault")\nbell_rings()\nshut_door("vault")\n',
        "slots": {},
        "rules": {"alarm": True},
        "hints": {
            "": "The alarm ran Tock out of the vault before he reached shut_door. A line after an error never runs."
        },
        "reflect": {
            "question": "Why was the vault still open at dawn?",
            "options": [
                "Tock forgot to read the last line",
                "The alarm stopped the scroll, so shut_door never ran",
                "shut_door only works in the morning",
            ],
            "answer": 1,
            "right": "Exactly. When an error is raised, Python leaves right away. Every line after it is skipped.",
            "wrong": "Look at the struck-out line in the scroll. Did Tock ever reach it?",
        },
        "ledger": {
            "title": "Errors skip the rest",
            "lines": [
                "When an exception is raised, Python jumps out of the block at once.",
                "Cleanup written after the risky line is skipped.",
            ],
            "code": 'open_door("vault")\nbell_rings()        # raises\nshut_door("vault")  # never runs',
        },
    },
    {
        "id": "guard-word",
        "title": "The Guard Word",
        "rooms": ["vault"],
        "story": [
            ["narrator", "The clock spins back. Eleven again."],
            ["tock", "The old keeper scribbled two words in the margin. One means 'attempt this'. The other means 'no matter what happens'."],
            ["tock", "One more thing, Keeper. Whatever you do, never hide the alarm. The town must always hear it."],
        ],
        "task": "Fill both blanks so the vault is shut at dawn and the alarm still reaches the town.",
        "template": 'open_door("vault")\n{A}:\n    count_coins()\n    bell_rings()\n{B}:\n    shut_door("vault")\n',
        "slots": {
            "A": ["try", "if True"],
            "B": ["finally", "except Alarm", "else"],
        },
        "rules": {"alarm": True},
        "hints": {
            "1-0": "Tock could not read the scroll. A finally block only makes sense after a try.",
            "0-1": "The vault is shut, but except caught the alarm and kept it quiet. The town never heard the bell.",
            "0-2": "Tock could not read the scroll. A try must be followed by except or finally. An else on its own is not enough.",
            "1-1": "Tock could not read the scroll. except needs a try in front of it.",
            "1-2": "if True runs the coins and the alarm. The else branch never runs, because True is never false.",
        },
        "ledger": {
            "title": "try / finally",
            "lines": [
                "finally runs on every way out of try: a normal finish, a return, or an error.",
                "except catches the error. finally does not, so the alarm keeps travelling.",
            ],
            "code": 'open_door("vault")\ntry:\n    bell_rings()\nfinally:\n    shut_door("vault")',
        },
        "overflow": {
            "doors": ["tower gate", "vault", "lantern room", "coin cellar", "map room"],
            "limit": 12,
            "tock": "Tomorrow there are five doors, and the scroll has room for only 12 lines. Copying the guard for every door will not fit.",
            "after": "Thirteen lines too many. There must be a way to write the guard once and use it for every door.",
        },
    },
    {
        "id": "sealed-pact",
        "title": "The Sealed Pact",
        "rooms": ["vault"],
        "story": [
            ["tock", "In the cellar I found an old pact. It is a promise written once and kept every time."],
            ["tock", "A pact has two parts: what happens on the way in, and what happens on the way out. The word 'with' calls them for you."],
            ["narrator", "Two names on the pact are smudged. Python only knows the special ones."],
        ],
        "task": "Name the two methods so 'with' opens the vault on the way in and shuts it on the way out.",
        "template": 'class Pact:\n    def __init__(self, door):\n        self.door = door\n\n    def {A}(self):\n        open_door(self.door)\n        return self.door\n\n    def {B}(self, kind, err, trace):\n        shut_door(self.door)\n\nwith Pact("vault") as room:\n    print("Tock works in the", room)\n    bell_rings()\n',
        "slots": {
            "A": ["__enter__", "__exit__", "__start__"],
            "B": ["__exit__", "__enter__", "__end__"],
        },
        "rules": {"alarm": True, "work_open": [["Tock works in the", "vault"]]},
        "hints": {
            "0-1": "There are now two __enter__ methods, and Python keeps only the last one. The pact has no __exit__ at all.",
            "0-2": "Python only calls __exit__ on the way out. __end__ means nothing to it.",
            "1-0": "Two methods named __exit__, and no __enter__. Python cannot start the pact.",
            "1-1": "The names are swapped. On the way in, Python called the method with only self, but this one expects four arguments.",
            "1-2": "There is no __enter__ for the way in.",
            "2-0": "Python looks for __enter__ on the way in. __start__ is not one of its special names.",
            "2-1": "__start__ is not a special name, and __enter__ belongs on the way in, not the way out.",
            "2-2": "Neither special name is right. Python needs __enter__ and __exit__.",
        },
        "question": {
            "question": "__enter__ returns self.door. What does the name room hold inside the with block?",
            "options": ["The Pact object", "The string \"vault\"", "None"],
            "answer": 1,
            "right": "Yes. 'as room' receives whatever __enter__ returns. That is why Tock says 'works in the vault'.",
            "wrong": "Check the console: Tock printed the value of room.",
        },
        "ledger": {
            "title": "with, __enter__, __exit__",
            "lines": [
                "with obj as x: calls obj.__enter__() and gives its return value to x.",
                "When the block ends for any reason, Python calls obj.__exit__().",
                "Any object with these two methods is a context manager.",
            ],
            "code": 'with Pact("vault") as room:\n    ...  # __exit__ runs here, always',
        },
    },
    {
        "id": "false-alarm",
        "title": "The False Alarm",
        "rooms": ["vault", "lantern room"],
        "story": [
            ["narrator", "This night brings two kinds of trouble."],
            ["tock", "At midnight a cat swings on the bell rope. That is a false alarm. I should shut the door and carry on counting."],
            ["tock", "Later there will be real smoke in the lantern room. That one the whole town must hear."],
            ["tock", "__exit__ gets told what went wrong. If it returns True, the trouble is treated as handled."],
        ],
        "task": "Choose what __exit__ returns so the false alarm is ignored and the smoke is still reported.",
        "template": 'class Pact:\n    def __init__(self, door):\n        self.door = door\n\n    def __enter__(self):\n        open_door(self.door)\n        return self.door\n\n    def __exit__(self, kind, err, trace):\n        shut_door(self.door)\n        {A}\n\nwith Pact("vault"):\n    count_coins()\n    raise FalseAlarm("a cat on the bell rope")\nprint("Tock finishes the count")\n\nwith Pact("lantern room"):\n    raise Smoke("smoke in the lantern room")\n',
        "slots": {
            "A": ["return True", "return False", "return kind is FalseAlarm", "return kind is not None"],
        },
        "rules": {
            "alarm": "smoke in the lantern room",
            "must_see": ["Tock finishes the count"],
        },
        "hints": {
            "0": "True swallows every error, including the real smoke. The town slept through a fire.",
            "1": "False lets every error through. The whole town woke up for a cat, and Tock never finished the count.",
            "3": "kind is not None is true for any error, so the smoke was hidden too.",
        },
        "ledger": {
            "title": "__exit__ decides",
            "lines": [
                "__exit__(self, kind, err, trace) gets None, None, None on a clean exit.",
                "On an error, it gets the error's class, the error object and its traceback.",
                "Return True to suppress the error. Return False or nothing to let it continue.",
                "Suppress only what you really handled.",
            ],
            "code": "def __exit__(self, kind, err, trace):\n    shut_door(self.door)\n    return kind is FalseAlarm",
        },
    },
    {
        "id": "short-pact",
        "title": "The Short Pact",
        "rooms": ["vault"],
        "story": [
            ["tock", "An apprentice found a shortcut: a pact written as one function, with yield in the middle."],
            ["tock", "Everything before yield is the way in. Everything after yield is the way out. The yielded value is what 'as' receives."],
            ["narrator", "But the apprentice's nights kept repeating. Something about the way out is fragile."],
        ],
        "task": "Pick the body for pact so the vault is open while Tock works and shut at dawn, even with the alarm.",
        "template": 'from contextlib import contextmanager\n\n@contextmanager\ndef pact(door):\n    open_door(door)\n{A}\n\nwith pact("vault") as room:\n    print("Tock works in the", room)\n    bell_rings()\n',
        "slots": {
            "A": [
                "    yield door\n    shut_door(door)",
                "    try:\n        yield door\n    finally:\n        shut_door(door)",
                "    shut_door(door)\n    yield door",
                "    return door",
            ],
        },
        "slot_labels": {
            "A": ["yield, then shut", "try: yield / finally: shut", "shut, then yield", "return instead of yield"],
        },
        "rules": {"alarm": True, "work_open": [["Tock works in the", "vault"]]},
        "hints": {
            "0": "The alarm is thrown back into pact at the yield line. Nothing there catches it, so shut_door is skipped. This was the apprentice's bug.",
            "2": "The vault was shut before Tock even started working.",
            "3": "Without yield, pact is not a generator. @contextmanager has nothing to pause on.",
        },
        "ledger": {
            "title": "@contextmanager",
            "lines": [
                "Before yield = the way in. The yielded value = what 'as' gets. After yield = the way out.",
                "An error inside the with block appears at the yield line.",
                "So always wrap yield in try / finally.",
            ],
            "code": "@contextmanager\ndef pact(door):\n    open_door(door)\n    try:\n        yield door\n    finally:\n        shut_door(door)",
        },
    },
    {
        "id": "rooms-within-rooms",
        "title": "Rooms Within Rooms",
        "rooms": ["tower gate", "vault", "lantern room"],
        "story": [
            ["narrator", "The last night. The lantern room sits inside the vault, and the vault sits inside the tower gate."],
            ["tock", "One 'with' can hold several pacts. They open from left to right."],
            ["tock", "But when the alarm rings, I cannot shut the gate while I am still inside the lantern room. In what order do they close?"],
        ],
        "task": "Predict the order the three doors shut, then run the night.",
        "template": 'from contextlib import contextmanager\n\n@contextmanager\ndef pact(door):\n    open_door(door)\n    try:\n        yield door\n    finally:\n        shut_door(door)\n\nwith pact("tower gate"), pact("vault"), pact("lantern room"):\n    print("Tock lights the lantern")\n    bell_rings()\n',
        "slots": {},
        "rules": {"alarm": True, "work_open": [["Tock lights the lantern", "lantern room"]]},
        "hints": {},
        "ledger": {
            "title": "Nested pacts close in reverse",
            "lines": [
                "with A(), B(), C(): opens A, then B, then C.",
                "It closes C, then B, then A: last in, first out.",
                "The innermost resource is always cleaned up first.",
            ],
            "code": 'with pact("gate"), pact("vault"):\n    ...  # shuts vault, then gate',
        },
    },
]

# The last task: the learner writes a pact from scratch and runs it in real Python.
FINAL = {
    "title": "Dawn",
    "story": [
        ["tock", "One door left, Keeper. The clock room, where the great clock is wound."],
        ["tock", "No blanks this time. Write the whole pact yourself."],
    ],
    "task": "Write __enter__ and __exit__ so the clock room is open while Tock winds the clock, shut at dawn, and the alarm still reaches the town.",
    "starter": 'class Pact:\n    def __init__(self, door):\n        self.door = door\n\n    # way in: open the door and hand it to "as"\n\n\n    # way out: always shut the door, never hide the alarm\n\n\nwith Pact("clock room") as room:\n    print("Tock winds the great clock in the", room)\n    bell_rings()\n',
    "solution": 'class Pact:\n    def __init__(self, door):\n        self.door = door\n\n    def __enter__(self):\n        open_door(self.door)\n        return self.door\n\n    def __exit__(self, kind, err, trace):\n        shut_door(self.door)\n\nwith Pact("clock room") as room:\n    print("Tock winds the great clock in the", room)\n    bell_rings()\n',
    "expect": [
        "clock room opened",
        "Tock winds the great clock in the clock room",
        "clock room shut",
        "ALARM: the bell tower alarm",
        "DAWN: all shut",
    ],
    "win": "The dawn bell rings over Lanternfall. Every door is shut, the town heard the alarm, and for the first time in a long while, the night does not repeat.",
}
