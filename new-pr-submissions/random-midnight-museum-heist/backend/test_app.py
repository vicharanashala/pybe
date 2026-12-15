"""Automated tests for The Midnight Museum Heist backend and Python sandbox."""

from __future__ import annotations

import pytest

from app import app
from game_engine import LEVEL3_CORRECT_CLUES, LEVEL4_ALL_OBSTACLES, LEVEL5_SYMBOLS, store


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.get_json()["ok"] is True


def test_level1_validation_and_gameplay(client):
    headers = {"X-Session-Id": "test-l1"}
    start = client.post("/api/level1/start", headers=headers)
    assert start.status_code == 200
    start_data = start.get_json()
    assert start_data["attemptsLeft"] == 6
    assert start_data["range"] == [0, 50]

    # Invalid inputs rejected without consuming attempts
    bad_text = client.post("/api/level1/guess", json={"guess": "abc"}, headers=headers)
    assert bad_text.status_code == 400
    bad_empty = client.post("/api/level1/guess", json={"guess": ""}, headers=headers)
    assert bad_empty.status_code == 400
    bad_range = client.post("/api/level1/guess", json={"guess": 51}, headers=headers)
    assert bad_range.status_code == 400
    bad_neg = client.post("/api/level1/guess", json={"guess": -1}, headers=headers)
    assert bad_neg.status_code == 400

    # Force known secret to verify high / low / duplicate / win feedback
    session = store.get_or_create("test-l1")
    session.level1_secret = 42

    hi = client.post("/api/level1/guess", json={"guess": 50}, headers=headers).get_json()
    assert hi["status"] == "high"
    assert "Too high" in hi["message"]
    assert hi["attemptsLeft"] == 5
    assert "secret" not in hi

    # Duplicate guess does NOT consume an attempt
    dup = client.post("/api/level1/guess", json={"guess": 50}, headers=headers)
    assert dup.status_code == 400
    assert session.level1_attempts_left == 5

    lo = client.post("/api/level1/guess", json={"guess": 0}, headers=headers).get_json()
    assert lo["status"] == "low"
    assert "Too low" in lo["message"]
    assert lo["attemptsLeft"] == 4
    assert "secret" not in lo

    win = client.post("/api/level1/guess", json={"guess": 42}, headers=headers).get_json()
    assert win["won"] is True
    assert "unlocked" in win["message"].lower()


def test_level1_endpoints_0_and_50_valid(client):
    for boundary in (0, 50):
        headers = {"X-Session-Id": f"test-l1-edge-{boundary}"}
        client.post("/api/level1/start", headers=headers)
        session = store.get_or_create(f"test-l1-edge-{boundary}")
        session.level1_secret = boundary
        win = client.post("/api/level1/guess", json={"guess": boundary}, headers=headers).get_json()
        assert win["won"] is True
        assert win["secret"] == boundary


def test_level1_loss_after_six_attempts_and_retry(client):
    headers = {"X-Session-Id": "test-l1-loss"}
    client.post("/api/level1/start", headers=headers)
    session = store.get_or_create("test-l1-loss")
    session.level1_secret = 37

    for idx, guess in enumerate([1, 2, 3, 4, 5], start=1):
        r = client.post("/api/level1/guess", json={"guess": guess}, headers=headers).get_json()
        assert r["won"] is False
        assert r["attemptsLeft"] == 6 - idx

    sixth = client.post("/api/level1/guess", json={"guess": 6}, headers=headers).get_json()
    assert sixth["status"] == "lost"
    assert sixth["attemptsLeft"] == 0
    assert sixth["secret"] == 37
    assert "Access denied" in sixth["message"]

    # Retrying resets attempts to 6, clears guesses, and picks a fresh secret
    seen_secrets = set()
    for _ in range(10):
        retried = client.post("/api/level1/start", headers=headers).get_json()
        assert retried["attemptsLeft"] == 6
        assert retried["guesses"] == []
        assert 0 <= session.level1_secret <= 50
        seen_secrets.add(session.level1_secret)
    assert len(seen_secrets) >= 2


def test_level1_win_on_sixth_attempt_with_invalid_guess_in_between(client):
    headers = {"X-Session-Id": "test-l1-sixth-win"}
    client.post("/api/level1/start", headers=headers)
    session = store.get_or_create("test-l1-sixth-win")
    session.level1_secret = 42

    # 3 wrong guesses -> 3 attempts remaining
    for idx, guess in enumerate([10, 20, 30], start=1):
        res = client.post("/api/level1/guess", json={"guess": guess}, headers=headers).get_json()
        assert res["attemptsLeft"] == 6 - idx
        assert res["won"] is False

    # Invalid inputs between valid guesses must NOT reduce attemptsLeft (stays 3)
    for bad in ("", "xyz", -5, 51, 30):
        bad_res = client.post("/api/level1/guess", json={"guess": bad}, headers=headers)
        assert bad_res.status_code == 400
        assert session.level1_attempts_left == 3

    # 4th and 5th wrong guesses -> 1 attempt remaining, game still active
    r4 = client.post("/api/level1/guess", json={"guess": 40}, headers=headers).get_json()
    assert r4["attemptsLeft"] == 2
    assert r4["status"] == "low"
    r5 = client.post("/api/level1/guess", json={"guess": 45}, headers=headers).get_json()
    assert r5["attemptsLeft"] == 1
    assert r5["status"] == "high"
    assert r5["won"] is False

    # 6th guess is CORRECT -> unlocks gate even with 0 remaining afterward
    r6 = client.post("/api/level1/guess", json={"guess": 42}, headers=headers).get_json()
    assert r6["status"] == "won"
    assert r6["won"] is True
    assert r6["attemptsLeft"] == 0
    assert "unlocked" in r6["message"].lower()


def test_level2_guard_patrol(client):
    headers = {"X-Session-Id": "test-l2"}
    start = client.post("/api/level2/start", headers=headers).get_json()
    assert len(start["locations"]) == 4

    session = store.get_or_create("test-l2")
    guard = session.level2_guard_location
    safe_room = [loc for loc in start["locations"] if loc != guard][0]

    caught = client.post("/api/level2/choose", json={"location": guard}, headers=headers).get_json()
    assert caught["safe"] is False

    safe = client.post("/api/level2/choose", json={"location": safe_room}, headers=headers).get_json()
    assert safe["safe"] is True


def test_level3_hidden_clues(client):
    headers = {"X-Session-Id": "test-l3"}
    start = client.post("/api/level3/start", headers=headers).get_json()
    assert set(start["clues"]) == set(LEVEL3_CORRECT_CLUES)
    assert start["clues"] != LEVEL3_CORRECT_CLUES

    wrong = client.post(
        "/api/level3/check",
        json={"clues": list(reversed(LEVEL3_CORRECT_CLUES))},
        headers=headers,
    ).get_json()
    assert wrong["correct"] is False

    right = client.post(
        "/api/level3/check",
        json={"clues": LEVEL3_CORRECT_CLUES},
        headers=headers,
    ).get_json()
    assert right["correct"] is True


def test_level4_laser_maze_unique_obstacles(client):
    headers = {"X-Session-Id": "test-l4"}
    data = client.post("/api/level4/start", headers=headers).get_json()
    selected = data["selectedObstacles"]
    assert len(selected) == 3
    assert len(set(selected)) == 3  # Strictly unique, no duplicates
    assert set(selected).issubset(set(LEVEL4_ALL_OBSTACLES))

    done = client.post("/api/level4/complete", json={"cleared": True}, headers=headers).get_json()
    assert done["won"] is True


def test_level5_memory_trap_two_rounds_and_retry(client):
    headers = {"X-Session-Id": "test-l5-memory"}

    # Old escape endpoint should no longer exist
    old = client.post("/api/level5/complete", json={"escaped": True}, headers=headers)
    assert old.status_code in (404, 405)

    # Round 3 must no longer be available
    r3_removed = client.post("/api/level5/start", json={"round": 3}, headers=headers)
    assert r3_removed.status_code == 400

    # Round 1: Easy, 3 symbols
    r1 = client.post("/api/level5/start", json={"round": 1}, headers=headers).get_json()
    assert r1["round"] == 1
    assert r1["totalRounds"] == 2
    assert r1["difficulty"] == "Easy"
    assert r1["length"] == 3
    assert len(r1["sequence"]) == 3
    assert set(r1["sequence"]).issubset(set(LEVEL5_SYMBOLS))

    # Wrong answer does not unlock Round 2
    wrong_seq = ["Blue" if s == "Red" else "Red" for s in r1["sequence"]]
    r1_fail = client.post("/api/level5/check", json={"round": 1, "sequence": wrong_seq}, headers=headers).get_json()
    assert r1_fail["correct"] is False
    assert r1_fail["clearedRounds"] == []
    assert r1_fail["won"] is False

    # Retry generates a fresh sequence for Round 1
    r1_retry = client.post("/api/level5/start", json={"round": 1}, headers=headers).get_json()
    assert len(r1_retry["sequence"]) == 3
    assert r1_retry["sequence"] != r1["sequence"]

    # Correct Round 1 unlocks Round 2
    r1_ok = client.post("/api/level5/check", json={"round": 1, "sequence": r1_retry["sequence"]}, headers=headers).get_json()
    assert r1_ok["correct"] is True
    assert r1_ok["nextRound"] == 2
    assert r1_ok["won"] is False
    assert r1_ok["clearedRounds"] == [1]

    # Round 2: Medium, 5 symbols (test repeated symbols explicitly & final win)
    r2 = client.post("/api/level5/start", json={"round": 2}, headers=headers).get_json()
    assert r2["round"] == 2
    assert r2["totalRounds"] == 2
    assert r2["difficulty"] == "Medium"
    assert len(r2["sequence"]) == 5

    session = store.get_or_create("test-l5-memory")
    session.level5_sequences[2] = ["Red", "Red", "Blue", "Yellow", "Green"]
    r2_ok = client.post(
        "/api/level5/check",
        json={"round": 2, "sequence": ["Red", "Red", "Blue", "Yellow", "Green"]},
        headers=headers,
    ).get_json()
    assert r2_ok["correct"] is True
    assert r2_ok["nextRound"] is None
    assert r2_ok["won"] is True
    assert r2_ok["clearedRounds"] == [1, 2]


def test_exercise_execution_all_five_levels(client):
    cases = [
        (1, "import random\nn = random.randint(1, 50)\nprint(n)"),
        (2, "import random\nfruits = ['a', 'b', 'c', 'd', 'e']\nprint(random.choice(fruits))"),
        (3, "import random\nnums = [1, 2, 3, 4, 5]\nrandom.shuffle(nums)\nprint(nums)"),
        (4, "import random\nnames = ['A', 'B', 'C', 'D', 'E', 'F']\nprint(random.sample(names, 3))"),
        (5, "import random\nprint(random.randrange(1, 11))"),
    ]
    for level, code in cases:
        res = client.post("/api/execute", json={"level": level, "code": code, "check": True})
        assert res.status_code == 200
        data = res.get_json()
        assert data["realPython"] is True
        assert data["passed"] is True, f"Level {level} failed: {data}"
        assert data["stdout"].strip() != ""


def test_exercise_catches_common_beginner_mistakes(client):
    # Level 5 randrange(1, 10) misses 10
    bad_l5 = client.post(
        "/api/execute",
        json={"level": 5, "code": "import random\nprint(random.randrange(1, 10))", "check": True},
    ).get_json()
    assert bad_l5["passed"] is False
    assert "11" in bad_l5["feedback"]

    # Level 3 printing return value of shuffle()
    bad_l3 = client.post(
        "/api/execute",
        json={"level": 3, "code": "import random\nnums = [1,2,3,4,5]\nprint(random.shuffle(nums))", "check": True},
    ).get_json()
    assert bad_l3["passed"] is False
    assert "None" in bad_l3["feedback"]


def test_sandbox_blocks_unsafe_imports_and_builtins(client):
    unsafe_codes = [
        "import os\nprint(os.listdir('.'))",
        "open('secret.txt', 'w')",
        "__import__('os').system('echo hi')",
    ]
    for code in unsafe_codes:
        res = client.post("/api/execute", json={"code": code, "check": False}).get_json()
        assert res["executed"] is False
        assert res["stderr"] != ""
