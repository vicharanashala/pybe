// Python that runs in the browser. tests/check.py runs this same text in ordinary Python.
window.HARNESS = String.raw`
import ast, contextlib, io, json, os, sqlite3, traceback

DB = "evidence.db"

PEOPLE = [
    (101, "Ishwari Bhonsle", "Stage"),
    (102, "Tenzin Norbu", "Props"),
    (103, "Rukmini Pai", "Music"),
    (104, "Joel D'Souza", "Sound"),
    (105, "Harleen Gill", "Dance"),
    (106, "Zoya Merchant", "Music"),
    (107, "Kabir Thapa", "Lights"),
    (108, "Anvesh Reddy", "Stage"),
    (109, "Meher Irani", "Sound"),
    (110, "Lalrin Sailo", "Dance"),
    (111, "Bhavna Solanki", "Costumes"),
    (112, "Omkar Jadhav", "Music"),
]

SWIPES = [
    (101, "Main hall", "18:30"), (109, "Main hall", "18:40"),
    (107, "Main hall", "18:45"), (102, "Main hall", "18:55"),
    (104, "Main hall", "19:05"), (111, "Main hall", "19:10"),
    (101, "Music room", "19:20"), (101, "Music room", "19:45"),
    (109, "Music room", "19:50"), (103, "Main hall", "19:55"),
    (106, "Main hall", "20:00"), (109, "Music room", "20:05"),
    (105, "Main hall", "20:10"), (108, "Main hall", "20:15"),
    (112, "Main hall", "20:20"), (110, "Main hall", "20:25"),
    (103, "Music room", "20:35"), (106, "Music room", "20:36"),
    (103, "Music room", "20:58"), (106, "Music room", "21:00"),
    (112, "Music room", "21:04"), (105, "Music room", "21:10"),
    (105, "Music room", "21:14"), (112, "Music room", "21:20"),
    (101, "Main hall", "21:25"), (107, "Main hall", "21:28"),
    (111, "Main hall", "21:30"), (103, "Main hall", "21:31"),
    (106, "Main hall", "21:33"), (110, "Main hall", "21:35"),
    (104, "Music room", "21:40"), (104, "Music room", "21:46"),
    (112, "Main hall", "21:48"), (104, "Main hall", "21:52"),
    (105, "Main hall", "21:55"), (108, "Main hall", "22:05"),
]

STATEMENTS = [
    ("Joel D'Souza", "I left my card on the sound desk just after nine and walked out with the crowd. I never got it back."),
    ("Zoya Merchant", "Rukmini and I tuned the tanpuras. The trophy was on its shelf when we left."),
    ("Rukmini Pai", "Tuning with Zoya. We were out by nine."),
    ("Harleen Gill", "I went in for my ghungroos. Four minutes."),
    ("Omkar Jadhav", "I was putting the tabla away. The trophy was still there."),
    ("Tenzin Norbu", "I fell asleep behind the back curtain. The guard woke me at six."),
    ("Meher Irani", "I swiped out at half past nine and went for dinner."),
    ("Night guard", "I found Tenzin asleep backstage at six in the morning. Nobody else was in there."),
]

def fresh_db():
    if os.path.exists(DB):
        os.remove(DB)
    con = sqlite3.connect(DB)
    con.execute("CREATE TABLE people (card_id INTEGER PRIMARY KEY, name TEXT, team TEXT)")
    con.execute("CREATE TABLE swipes (card_id INTEGER, door TEXT, at TEXT)")
    con.execute("CREATE TABLE statements (name TEXT, said TEXT)")
    con.execute("CREATE TABLE case_notes (name TEXT, finding TEXT)")
    con.executemany("INSERT INTO people VALUES (?, ?, ?)", PEOPLE)
    con.executemany("INSERT INTO swipes VALUES (?, ?, ?)", SWIPES)
    con.executemany("INSERT INTO statements VALUES (?, ?)", STATEMENTS)
    con.commit()
    con.close()

IN_WINDOW = {103, 104, 105, 106, 112}

def firsts(rows):
    return [r[0] for r in rows]

def check_open(rows, src):
    want = {(n, t) for _, n, t in PEOPLE}
    if set(rows) == want:
        return True, ""
    if rows and len(rows[0]) == 1:
        return False, "That is one column. Ask for the name and the team, with a comma between them."
    if rows and len(rows[0]) > 2:
        return False, "That is every column. Name just the two you want: name, team."
    if rows and {(b, a) for a, b in rows} == want:
        return False, "Right columns, other way round. Put name first."
    return False, "The rows should be a name and a team for all twelve people."

def check_where(rows, src):
    got = firsts(rows)
    if set(got) == IN_WINDOW and len(got) == len(IN_WINDOW):
        return True, ""
    if not rows:
        return False, "No rows. Times are stored as text like 20:30, so write both digits of the hour, earlier time first."
    if set(got) == IN_WINDOW:
        return False, "Right cards, but some are repeated. Keep DISTINCT in the query."
    if set(got) - IN_WINDOW:
        return False, "Some of these cards were used outside the gap. The photo is at 20:30 and the empty shelf is at 22:15."
    return False, "Some cards are missing. The gap runs from 20:30 to 22:15."

def check_join(rows, src):
    want = {n for c, n, _ in PEOPLE if c in IN_WINDOW}
    got = firsts(rows)
    if set(got) == want and len(got) == len(want):
        return True, ""
    if set(got) == {n for _, n, _ in PEOPLE}:
        return False, "Everyone came back, so every swipe was paired with every person. The ON line has to match a column in swipes to a column in people."
    return False, "The names do not match the five cards. Which column do both tables share?"

def check_param(rows, src):
    want = [(STATEMENTS[0][1],)]
    tree = ast.parse(src)
    if any(isinstance(n, ast.JoinedStr) for n in ast.walk(tree)):
        return False, "The f-string is still pasting the name into the SQL. Use ? in the query and pass (who,) as the second argument."
    calls = [n for n in ast.walk(tree) if isinstance(n, ast.Call)
             and getattr(n.func, "attr", "") == "execute"]
    if not any(len(c.args) + len(c.keywords) > 1 for c in calls):
        return False, "The value needs to travel separately. Put ? in the query and pass (who,) as the second argument."
    if rows == want:
        return True, ""
    return False, "The query ran but did not find Joel's statement. Do not put quotes around the ?, and leave who as it was."

def check_group(rows, src):
    got = firsts(rows)
    if sorted(got) == ["Meher Irani", "Tenzin Norbu"]:
        return True, ""
    if len(got) == 1:
        return False, "One row means everything fell into one pile. Make one pile per person: group by people.name."
    if len(got) > 2:
        return False, "Too many piles. Make one pile per person: group by people.name."
    return False, "Make one pile per person: group by people.name."

def check_commit(rows, src):
    if not rows:
        return False, "The notebook is empty. The INSERT worked, but close() threw it away because nothing told SQLite to keep it. Add con.commit() before con.close()."
    if len(rows) == 1 and rows[0][0] == "Meher Irani":
        return True, ""
    if len(rows) == 1:
        return False, "It saved, but under the wrong name. Leave who as it was."
    return False, "There should be exactly one note."

CHECKS = {"open": check_open, "where": check_where, "join": check_join,
          "param": check_param, "group": check_group, "commit": check_commit}

def plain(v):
    return v if isinstance(v, (int, float, str)) or v is None else repr(v)

def run(chapter, src):
    fresh_db()
    out = io.StringIO()
    result = {"ok": False, "out": "", "error": "", "rows": None, "message": ""}
    ns = {"__name__": "__main__"}
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(src, "case.py", "exec"), ns)
        rows = ns.get("rows")
        if not isinstance(rows, list) or not all(isinstance(r, tuple) for r in rows):
            result["message"] = "Keep the query's answer in a variable called rows, using .fetchall()."
        else:
            result["rows"] = [[plain(v) for v in r] for r in rows[:60]]
            result["ok"], result["message"] = CHECKS[chapter](rows, src)
    except BaseException as e:
        line = next((f.lineno for f in reversed(traceback.extract_tb(e.__traceback__))
                     if f.filename == "case.py"), getattr(e, "lineno", None))
        kind = type(e).__name__
        if isinstance(e, sqlite3.Error):
            kind = "sqlite3." + kind
        result["error"] = f"{kind}: {e}" + (f"  (line {line})" if line else "")
        result["message"] = explain(e, src)
    finally:
        for v in list(ns.values()):
            if isinstance(v, sqlite3.Connection):
                with contextlib.suppress(Exception):
                    v.close()
    result["out"] = out.getvalue()[:4000]
    return json.dumps(result)

def explain(e, src):
    if "____" in src:
        return "There is still a blank (____) to fill in."
    text = str(e)
    if isinstance(e, AttributeError):
        return "Python does not know that name. Check the spelling of the word after the dot."
    if "no such column" in text:
        return "SQLite looked for a column with that name and there isn't one. Check the table list for the spelling."
    if "no such table" in text:
        return "There is no table with that name. Check the table list for the spelling."
    if "ambiguous" in text:
        return "Both tables have that column. Say which one you mean, like people.card_id."
    if "binding" in text:
        return "The number of ? marks and the number of values differ. A tuple with one value needs a comma: (who,)."
    if "syntax error" in text and "{who}" in src:
        return "The apostrophe in D'Souza closed the SQL string early, and SQLite could not read the rest."
    return "Read the last line of the error, then check the line it points to."

def compare(text):
    """The same search done both ways, for the visitors' search box."""
    fresh_db()
    con = sqlite3.connect(DB)
    sql = f"SELECT name, said FROM statements WHERE name = '{text}'"
    answer = {"sql": sql}
    try:
        answer["pasted"] = con.execute(sql).fetchall()
    except (sqlite3.Error, sqlite3.Warning) as e:
        answer["pasted_error"] = f"{type(e).__name__}: {e}"
    answer["passed"] = con.execute("SELECT name, said FROM statements WHERE name = ?", (text,)).fetchall()
    con.close()
    return json.dumps(answer)
`;
