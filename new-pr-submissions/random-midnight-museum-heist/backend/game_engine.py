"""Core game logic for The Midnight Museum Heist using Python's random module."""

from __future__ import annotations

import random
import threading
import uuid
from dataclasses import dataclass, field
from typing import Any


LEVEL2_LOCATIONS = [
    "Art Gallery",
    "Library",
    "Ancient History Hall",
    "Storage Room",
]

LEVEL3_CORRECT_CLUES = [
    "Find the painting",
    "Look behind the painting",
    "Discover the hidden key",
]

LEVEL4_ALL_OBSTACLES = [
    "Laser Beam",
    "Security Camera",
    "Motion Sensor",
    "Pressure Plate",
    "Alarm System",
]

LEVEL5_SYMBOLS = ["Red", "Blue", "Green", "Yellow"]

LEVEL5_ROUNDS = {
    1: {"round": 1, "length": 3, "difficulty": "Easy"},
    2: {"round": 2, "length": 5, "difficulty": "Medium"},
}


@dataclass
class MissionSession:
    """Stores per-player mission state for one game session."""

    session_id: str
    level1_secret: int = field(default_factory=lambda: random.randint(0, 50))
    level1_attempts_left: int = 6
    level1_guesses: list[dict[str, Any]] = field(default_factory=list)
    level1_won: bool = False

    level2_guard_location: str = field(default_factory=lambda: random.choice(LEVEL2_LOCATIONS))
    level2_won: bool = False

    level3_shuffled_clues: list[str] = field(default_factory=list)
    level3_won: bool = False

    level4_obstacles: list[str] = field(default_factory=lambda: random.sample(LEVEL4_ALL_OBSTACLES, 3))
    level4_won: bool = False

    level5_round: int = 1
    level5_sequences: dict[int, list[str]] = field(default_factory=dict)
    level5_cleared_rounds: list[int] = field(default_factory=list)
    level5_won: bool = False

    def __post_init__(self) -> None:
        if not self.level3_shuffled_clues:
            self.level3_shuffled_clues = self._generate_shuffled_clues()

    @staticmethod
    def _generate_shuffled_clues() -> list[str]:
        clues = list(LEVEL3_CORRECT_CLUES)
        random.shuffle(clues)
        # Ensure the puzzle actually starts scrambled so the player has to reorder it
        while clues == LEVEL3_CORRECT_CLUES:
            random.shuffle(clues)
        return clues


class GameSessionStore:
    """Thread-safe in-memory store for active player mission sessions."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._sessions: dict[str, MissionSession] = {}

    def get_or_create(self, session_id: str | None) -> MissionSession:
        with self._lock:
            if session_id and session_id in self._sessions:
                return self._sessions[session_id]
            new_id = session_id or str(uuid.uuid4())
            session = MissionSession(session_id=new_id)
            self._sessions[new_id] = session
            return session

    def reset_session(self, session_id: str | None) -> MissionSession:
        with self._lock:
            new_id = session_id or str(uuid.uuid4())
            session = MissionSession(session_id=new_id)
            self._sessions[new_id] = session
            return session


store = GameSessionStore()


# --- Level 1: Security Gate (random.randint) ---

def level1_start(session: MissionSession) -> dict[str, Any]:
    session.level1_secret = random.randint(0, 50)
    session.level1_attempts_left = 6
    session.level1_guesses = []
    session.level1_won = False
    return {
        "attemptsLeft": session.level1_attempts_left,
        "maxAttempts": 6,
        "guesses": [],
        "won": False,
        "range": [0, 50],
    }


def level1_guess(session: MissionSession, raw_guess: Any) -> tuple[dict[str, Any], int]:
    if session.level1_won:
        return {
            "status": "already_won",
            "message": "Correct! Security gate unlocked!",
            "attemptsLeft": session.level1_attempts_left,
            "guesses": session.level1_guesses,
            "won": True,
            "secret": session.level1_secret,
        }, 200

    if session.level1_attempts_left <= 0:
        return {
            "status": "locked_out",
            "message": f"Access denied! The secret code was {session.level1_secret}.",
            "attemptsLeft": 0,
            "guesses": session.level1_guesses,
            "won": False,
            "secret": session.level1_secret,
        }, 200

    # Strict integer validation (reject booleans, floats, out-of-range, non-numeric)
    if isinstance(raw_guess, bool):
        return {"error": "Please enter a valid whole number between 0 and 50."}, 400
    try:
        if isinstance(raw_guess, str):
            stripped = raw_guess.strip()
            if not stripped or not (stripped.lstrip("-").isdigit()):
                return {"error": "Please enter a valid whole number between 0 and 50."}, 400
            guess = int(stripped)
        elif isinstance(raw_guess, int):
            guess = raw_guess
        else:
            return {"error": "Please enter a valid whole number between 0 and 50."}, 400
    except ValueError:
        return {"error": "Please enter a valid whole number between 0 and 50."}, 400

    if guess < 0 or guess > 50:
        return {"error": "Out of range! Enter a number between 0 and 50."}, 400

    if any(entry["guess"] == guess for entry in session.level1_guesses):
        return {
            "error": f"You already tried {guess}! Pick a different number between 0 and 50."
        }, 400

    session.level1_attempts_left -= 1

    if guess == session.level1_secret:
        session.level1_won = True
        entry = {"guess": guess, "result": "correct", "hint": "Correct! Security gate unlocked!"}
        session.level1_guesses.append(entry)
        return {
            "status": "won",
            "message": "Correct! Security gate unlocked!",
            "attemptsLeft": session.level1_attempts_left,
            "guesses": session.level1_guesses,
            "won": True,
            "secret": session.level1_secret,
        }, 200

    if guess > session.level1_secret:
        hint = "Too high! Try a smaller number."
        result = "high"
    else:
        hint = "Too low! Try a bigger number."
        result = "low"

    session.level1_guesses.append({"guess": guess, "result": result, "hint": hint})

    if session.level1_attempts_left == 0:
        return {
            "status": "lost",
            "message": f"Access denied! The secret number was {session.level1_secret}.",
            "feedback": hint,
            "attemptsLeft": 0,
            "guesses": session.level1_guesses,
            "won": False,
            "secret": session.level1_secret,
        }, 200

    return {
        "status": result,
        "message": hint,
        "attemptsLeft": session.level1_attempts_left,
        "guesses": session.level1_guesses,
        "won": False,
    }, 200


# --- Level 2: Guard Patrol (random.choice) ---

def level2_start(session: MissionSession) -> dict[str, Any]:
    session.level2_guard_location = random.choice(LEVEL2_LOCATIONS)
    session.level2_won = False
    return {
        "locations": list(LEVEL2_LOCATIONS),
        "won": False,
    }


def level2_choose(session: MissionSession, location: Any) -> tuple[dict[str, Any], int]:
    if not isinstance(location, str) or location not in LEVEL2_LOCATIONS:
        return {"error": "Invalid museum area selected."}, 400

    guard = session.level2_guard_location
    if location == guard:
        return {
            "status": "caught",
            "safe": False,
            "chosenLocation": location,
            "guardLocation": guard,
            "message": f"Caught! A security guard was patrolling the {guard}. Re-routing patrol scanners — try again!",
        }, 200

    session.level2_won = True
    return {
        "status": "safe",
        "safe": True,
        "chosenLocation": location,
        "guardLocation": guard,
        "message": f"All clear! You slipped safely through the {location} while the guard patrolled the {guard}.",
    }, 200


# --- Level 3: Hidden Clues (random.shuffle) ---

def level3_start(session: MissionSession) -> dict[str, Any]:
    session.level3_shuffled_clues = MissionSession._generate_shuffled_clues()
    session.level3_won = False
    return {
        "clues": list(session.level3_shuffled_clues),
        "won": False,
    }


def level3_check(session: MissionSession, ordered_clues: Any) -> tuple[dict[str, Any], int]:
    if (
        not isinstance(ordered_clues, list)
        or len(ordered_clues) != len(LEVEL3_CORRECT_CLUES)
        or set(ordered_clues) != set(LEVEL3_CORRECT_CLUES)
    ):
        return {"error": "Please arrange all three clue cards before checking."}, 400

    if ordered_clues == LEVEL3_CORRECT_CLUES:
        session.level3_won = True
        return {
            "status": "won",
            "correct": True,
            "message": "Sequence verified! Behind the painting, Agent Alex uncovers the hidden vault key!",
        }, 200

    return {
        "status": "incorrect",
        "correct": False,
        "message": "Not quite in logical order. Think step-by-step: what must Alex find first before looking behind it?",
    }, 200


# --- Level 4: Laser Maze (random.sample) ---

def level4_start(session: MissionSession) -> dict[str, Any]:
    session.level4_obstacles = random.sample(LEVEL4_ALL_OBSTACLES, 3)
    session.level4_won = False
    return {
        "allObstacles": list(LEVEL4_ALL_OBSTACLES),
        "selectedObstacles": list(session.level4_obstacles),
        "won": False,
    }


def level4_complete(session: MissionSession, cleared: bool) -> dict[str, Any]:
    if cleared:
        session.level4_won = True
    return {
        "status": "won" if cleared else "failed",
        "selectedObstacles": list(session.level4_obstacles),
        "won": session.level4_won,
    }


# --- Level 5: The Phantom's Memory Trap (random.randrange) ---

LEVEL5_WIN_MESSAGES = {
    1: "Excellent work, Alex! The first security layer is disabled.",
    2: "You did it, Alex! The final security system has been defeated!",
}


def level5_start(session: MissionSession, round_num: int = 1) -> tuple[dict[str, Any], int]:
    if round_num not in LEVEL5_ROUNDS:
        return {"error": "Invalid round number. Must be 1 or 2."}, 400

    # Reset cleared progress only when starting fresh from Round 1 after a win
    if round_num == 1 and session.level5_won:
        session.level5_cleared_rounds = []
        session.level5_sequences = {}
        session.level5_won = False

    meta = LEVEL5_ROUNDS[round_num]
    length = meta["length"]
    previous = session.level5_sequences.get(round_num)

    seq = [LEVEL5_SYMBOLS[random.randrange(0, 4)] for _ in range(length)]
    # Ensure retries produce a fresh sequence rather than repeating the exact failed one
    while previous is not None and seq == previous:
        seq = [LEVEL5_SYMBOLS[random.randrange(0, 4)] for _ in range(length)]

    session.level5_round = round_num
    session.level5_sequences[round_num] = seq

    return {
        "round": round_num,
        "totalRounds": 2,
        "difficulty": meta["difficulty"],
        "length": length,
        "symbols": list(LEVEL5_SYMBOLS),
        "sequence": seq,
        "clearedRounds": list(session.level5_cleared_rounds),
        "won": session.level5_won,
    }, 200


def level5_check(
    session: MissionSession, round_num: Any, submitted: Any
) -> tuple[dict[str, Any], int]:
    if round_num not in LEVEL5_ROUNDS:
        return {"error": "Invalid round number."}, 400

    expected = session.level5_sequences.get(round_num)
    if expected is None:
        return {"error": "Round has not been started yet."}, 400

    if not isinstance(submitted, list) or len(submitted) != len(expected):
        return {"error": f"Please enter all {len(expected)} symbols in the sequence."}, 400

    if any(item not in LEVEL5_SYMBOLS for item in submitted):
        return {"error": "Invalid symbol in submitted sequence."}, 400

    if submitted == expected:
        if round_num not in session.level5_cleared_rounds:
            session.level5_cleared_rounds.append(round_num)
        if round_num == 2:
            session.level5_won = True
        return {
            "status": "won" if round_num == 2 else "round_cleared",
            "correct": True,
            "round": round_num,
            "nextRound": round_num + 1 if round_num < 2 else None,
            "clearedRounds": list(session.level5_cleared_rounds),
            "won": session.level5_won,
            "message": LEVEL5_WIN_MESSAGES[round_num],
        }, 200

    return {
        "status": "incorrect",
        "correct": False,
        "round": round_num,
        "clearedRounds": list(session.level5_cleared_rounds),
        "won": False,
        "message": "Not quite the right order! Stay focused, Alex — watch a fresh sequence and try again.",
    }, 200
