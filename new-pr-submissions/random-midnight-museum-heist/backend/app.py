"""Flask backend for The Midnight Museum Heist."""

from __future__ import annotations

import os
from pathlib import Path
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from game_engine import (
    level1_guess,
    level1_start,
    level2_choose,
    level2_start,
    level3_check,
    level3_start,
    level4_complete,
    level4_start,
    level5_check,
    level5_start,
    store,
)
from python_sandbox import check_exercise, execute_python_safely

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"

app = Flask(__name__, static_folder=str(FRONTEND_DIST), static_url_path="")
CORS(app)


def _get_session():
    session_id = request.headers.get("X-Session-Id") or (
        request.get_json(silent=True) or {}
    ).get("sessionId")
    return store.get_or_create(session_id)


@app.get("/api/health")
def health():
    return jsonify({"ok": True, "python": True})


@app.post("/api/session/reset")
def reset_session():
    data = request.get_json(silent=True) or {}
    session_id = request.headers.get("X-Session-Id") or data.get("sessionId")
    session = store.reset_session(session_id)
    return jsonify({"sessionId": session.session_id, "reset": True})


# --- Level 1: Security Gate (random.randint) ---

@app.post("/api/level1/start")
def api_level1_start():
    session = _get_session()
    payload = level1_start(session)
    return jsonify({"sessionId": session.session_id, **payload})


@app.post("/api/level1/guess")
def api_level1_guess():
    session = _get_session()
    data = request.get_json(silent=True) or {}
    payload, status = level1_guess(session, data.get("guess"))
    return jsonify({"sessionId": session.session_id, **payload}), status


# --- Level 2: Guard Patrol (random.choice) ---

@app.post("/api/level2/start")
def api_level2_start():
    session = _get_session()
    payload = level2_start(session)
    return jsonify({"sessionId": session.session_id, **payload})


@app.post("/api/level2/choose")
def api_level2_choose():
    session = _get_session()
    data = request.get_json(silent=True) or {}
    payload, status = level2_choose(session, data.get("location"))
    return jsonify({"sessionId": session.session_id, **payload}), status


# --- Level 3: Hidden Clues (random.shuffle) ---

@app.post("/api/level3/start")
def api_level3_start():
    session = _get_session()
    payload = level3_start(session)
    return jsonify({"sessionId": session.session_id, **payload})


@app.post("/api/level3/check")
def api_level3_check():
    session = _get_session()
    data = request.get_json(silent=True) or {}
    payload, status = level3_check(session, data.get("clues"))
    return jsonify({"sessionId": session.session_id, **payload}), status


# --- Level 4: Laser Maze (random.sample) ---

@app.post("/api/level4/start")
def api_level4_start():
    session = _get_session()
    payload = level4_start(session)
    return jsonify({"sessionId": session.session_id, **payload})


@app.post("/api/level4/complete")
def api_level4_complete():
    session = _get_session()
    data = request.get_json(silent=True) or {}
    payload = level4_complete(session, bool(data.get("cleared")))
    return jsonify({"sessionId": session.session_id, **payload})


# --- Level 5: The Phantom's Memory Trap (random.randrange) ---

@app.post("/api/level5/start")
def api_level5_start():
    session = _get_session()
    data = request.get_json(silent=True) or {}
    try:
        round_num = int(data.get("round", 1))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid round number."}), 400
    payload, status = level5_start(session, round_num=round_num)
    return jsonify({"sessionId": session.session_id, **payload}), status


@app.post("/api/level5/check")
def api_level5_check():
    session = _get_session()
    data = request.get_json(silent=True) or {}
    try:
        round_num = int(data.get("round", 1))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid round number."}), 400
    payload, status = level5_check(session, round_num, data.get("sequence"))
    return jsonify({"sessionId": session.session_id, **payload}), status


# --- Safe Python Execution & Exercise Checking ---

@app.post("/api/execute")
def api_execute():
    data = request.get_json(silent=True) or {}
    code = data.get("code", "")
    level = data.get("level")
    check_mode = bool(data.get("check", True))

    if level is not None and check_mode:
        try:
            level_num = int(level)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid level number."}), 400
        result = check_exercise(level_num, code)
        return jsonify(result)

    result = execute_python_safely(code)
    result.pop("tree", None)
    return jsonify(result)


# --- Serve React Production Build if Present ---

@app.get("/")
def serve_index():
    if FRONTEND_DIST.exists() and (FRONTEND_DIST / "index.html").exists():
        return send_from_directory(str(FRONTEND_DIST), "index.html")
    return jsonify({"message": "The Midnight Museum Heist API is running. Build frontend/dist or run Vite dev server."})


@app.errorhandler(404)
def fallback_spa(err):
    if not request.path.startswith("/api/") and FRONTEND_DIST.exists() and (FRONTEND_DIST / "index.html").exists():
        return send_from_directory(str(FRONTEND_DIST), "index.html")
    return jsonify({"error": "Not found"}), 404


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", 5000)), debug=False)
