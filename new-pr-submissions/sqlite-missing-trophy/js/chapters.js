// Story, decisions, starter code and explanations. A blank to fill in is written ____.
window.CHAPTERS = [
  { id: 'intro', title: 'The story', intro: true },
  {
    id: 'open', title: 'Open the file', time: '22:15',
    story: [
      'Back to tonight. A photo shows the trophy on the music room shelf at 20:30. By 22:15 the shelf was empty.',
      'The card readers on every door write to one file, <code>evidence.db</code>, and the guard has given you a copy. First job: find out who was on the crew.',
    ],
    ask: 'You need one fact out of a file with hundreds of records. What do you do?',
    options: [
      ['Read the whole file from top to bottom', 'That works for a page of notes. A year of door swipes would take you all night.'],
      ['Ask the file a question and get back only the answer', 'That is what a database is for. You describe the rows you want and SQLite finds them.', true],
      ['Copy it into a spreadsheet first', 'You could, but now there are two copies and one of them is no longer evidence.'],
    ],
    task: 'Three blanks. <code>connect</code> opens the file, the query needs <code>name</code> and <code>team</code>, and <code>fetchall</code> collects the answer into a list.',
    code: `import sqlite3

con = sqlite3.____("evidence.db")

rows = con.execute("""
    SELECT ____
    FROM people
""").____()

print(len(rows), "people on the crew")`,
    hint: 'Top to bottom: connect, then name, team, then fetchall.',
    answer: [['____', 'connect'], ['____', 'name, team'], ['____', 'fetchall']],
    wall: { text: 'Twelve people had cards. Any of them could have been in the hall.', lit: 'rows' },
    learned: ['connect, execute, fetchall', [
      '<code>sqlite3.connect()</code> opens the file. SQLite is a small database that lives in one file, and the <code>sqlite3</code> module that talks to it comes with Python.',
      '<code>con.execute()</code> sends one SQL question and returns a cursor, which you can loop over like any other iterator.',
      '<code>fetchall()</code> empties the cursor into a list of tuples, one tuple for each row. <code>fetchone()</code> takes a single row.',
    ]],
  },
  {
    id: 'where', title: 'Close the gap', time: '20:30 to 22:15',
    story: [
      'The trophy left between the photo and the empty shelf. Most of the swipes in the log have nothing to do with that.',
      'You want one door and one stretch of time.',
    ],
    ask: 'Where should the filtering happen?',
    options: [
      ['Fetch every swipe, then loop over them in Python', 'It gives the right answer here. It also drags every swipe into memory to keep a handful.'],
      ['Put the condition in the query', 'SQLite checks each row where it lies and sends back only the ones that pass.', true],
    ],
    task: 'Fill in the two times. Use the photo and the empty shelf.',
    code: `import sqlite3

con = sqlite3.connect("evidence.db")

rows = con.execute("""
    SELECT DISTINCT card_id
    FROM swipes
    WHERE door = 'Music room'
      AND at BETWEEN '____' AND '____'
""").fetchall()

for row in rows:
    print(row)`,
    hint: 'Write the times the way the table stores them: two digits, a colon, two digits.',
    answer: [['____', '20:30'], ['____', '22:15']],
    wall: { text: 'Five cards opened the music room. The log has card numbers and no names, so nobody lights up yet.' },
    learned: ['WHERE and DISTINCT', [
      '<code>WHERE</code> keeps a row only if its condition is true. <code>AND</code> needs both sides to be true.',
      'The times are text. They still sort correctly because every hour has two digits. <code>9:05</code> would have landed after <code>21:40</code>.',
      '<code>DISTINCT</code> drops repeats. Without it, a card that went in and out would be listed twice.',
    ]],
  },
  {
    id: 'join', title: 'Put names to cards', time: 'Five cards',
    story: [
      'The door reader knows card 104. It does not know who carries it. Names live in the <code>people</code> table, and swipes live in <code>swipes</code>.',
      'Both tables have one thing in common.',
    ],
    ask: 'Why not just store the name in every swipe?',
    options: [
      ['It would save writing a second query', 'It would. Then someone changes their name and hundreds of old swipes are wrong.'],
      ['A name kept in one place only has to be corrected once', 'Yes. Each fact lives in one table, and a shared number links them.', true],
    ],
    task: 'Fill the blanks with the column that both tables share.',
    code: `import sqlite3

con = sqlite3.connect("evidence.db")

rows = con.execute("""
    SELECT DISTINCT people.name
    FROM swipes
    JOIN people ON swipes.____ = people.____
    WHERE swipes.door = 'Music room'
      AND swipes.at BETWEEN '20:30' AND '22:15'
""").fetchall()

for row in rows:
    print(row)`,
    hint: 'Look at the table list. One column name appears in both people and swipes.',
    answer: [['____', 'card_id'], ['____', 'card_id']],
    wall: { text: 'Five names. The last card through that door belongs to Joel.', lit: 'rows', numbers: true },
    learned: ['JOIN', [
      '<code>JOIN</code> lines up rows from two tables. <code>ON</code> says which rows belong together.',
      '<code>people.card_id</code> is a primary key, so each number belongs to exactly one person.',
      'When two tables share a column name, write the table in front of it, as in <code>people.card_id</code>.',
    ]],
  },
  {
    id: 'param', title: "Joel's apostrophe", time: '21:46',
    story: [
      "Joel's card was the last one out of the music room before the shelf was found empty. Security took statements, so you look up Joel's.",
      'Run the code as it is. Read the error before you change anything.',
    ],
    ask: "The name is D'Souza and the SQL wraps names in single quotes. What will SQLite see?",
    options: [
      ['The full name', 'It would be nice. Run it and see where SQLite thinks the name stops.'],
      ["A name that ends at D, followed by nonsense", 'Right. The apostrophe closes the quote early, and the rest of the name is read as SQL.', true],
    ],
    task: 'Run it once. Then put <code>?</code> where the name goes, with no quotes and no f, and pass <code>(who,)</code> as the second argument.',
    code: `import sqlite3

con = sqlite3.connect("evidence.db")
who = "Joel D'Souza"

rows = con.execute(
    f"SELECT said FROM statements WHERE name = '{who}'"
).fetchall()

for (said,) in rows:
    print(said)`,
    hint: 'con.execute("SELECT said FROM statements WHERE name = ?", (who,)). The comma after who makes it a tuple.',
    answer: [[`f"SELECT said FROM statements WHERE name = '{who}'"`, `"SELECT said FROM statements WHERE name = ?", (who,)`]],
    wall: { text: "Joel's card was in the music room. Joel says Joel was not.", lit: ["Joel D'Souza"], numbers: true },
    learned: ['Placeholders', [
      'With <code>?</code>, the SQL and the value travel separately. SQLite never reads the value as SQL, whatever characters are in it.',
      'The second argument is always a sequence, so one value is written <code>(who,)</code>.',
      'Notice what the log proves. It shows where a <em>card</em> was. It cannot show who was holding it.',
    ]],
    lab: true,
  },
  {
    id: 'group', title: 'Who never left?', time: 'Main hall',
    story: [
      "Someone picked up Joel's card, used it on the music room, then used it again at 21:52 to leave the building. So that person's own card was never swiped out.",
      'Every visit is two swipes, one in and one out. Anyone with an odd number of swipes went in somewhere and did not come out.',
    ],
    ask: 'You need one number for each person. What has to happen first?',
    options: [
      ['Sort the swipes by time', 'That puts them in order, but they are still 36 separate rows.'],
      ["Put each person's swipes in their own pile", 'Yes. Make the piles, then count each one.', true],
    ],
    task: 'Fill the blank so there is one pile per person.',
    code: `import sqlite3

con = sqlite3.connect("evidence.db")

rows = con.execute("""
    SELECT people.name, COUNT(*)
    FROM swipes
    JOIN people ON swipes.card_id = people.card_id
    GROUP BY ____
    HAVING COUNT(*) % 2 = 1
""").fetchall()

for name, swipes in rows:
    print(name, swipes)`,
    hint: 'Group by the same column you select next to the count.',
    answer: [['____', 'people.name']],
    wall: { text: "Two people went in and never swiped out. Neither was among the five music room cards.", lit: 'rows', numbers: true },
    learned: ['GROUP BY and HAVING', [
      '<code>GROUP BY</code> makes the piles. <code>COUNT(*)</code> then gives one number for each pile.',
      '<code>WHERE</code> filters rows before they are piled up. <code>HAVING</code> filters the piles afterwards, so it can use the count.',
    ]],
  },
  {
    id: 'commit', title: 'Name them', time: 'Your call',
    story: [
      'You pull three more statements, using the <code>?</code> query from before.',
    ],
    quotes: [
      ['Tenzin Norbu', 'I fell asleep behind the back curtain. The guard woke me at six.'],
      ['Meher Irani', 'I swiped out at half past nine and went for dinner.'],
      ['Night guard', 'I found Tenzin asleep backstage at six in the morning. Nobody else was in there.'],
    ],
    accuse: {
      culprit: 'Meher Irani',
      ask: "Who used Joel's card? Pick an ID card.",
      right: "The log has no swipe out for Meher at 21:30, or at any time. Meher works on the sound team, and Joel left the card on the sound desk.",
      wrong: {
        'Tenzin Norbu': "Tenzin's swipes are odd too, but the guard's statement explains why. Whoever used Joel's card walked out at 21:52.",
        "Joel D'Souza": "It was Joel's card. Joel says it was left on the sound desk, and a card log cannot tell you who held it.",
      },
      other: 'Their own card has a swipe out for every swipe in. The person you want left on Joel\'s card, so their own card is still "inside".',
    },
    task: 'Write it in the case notes. Run it, see what the notebook holds when it is opened again, then add the missing line.',
    code: `import sqlite3

who = "Meher Irani"
finding = "Own card never left. Used card 104 at 21:40."

con = sqlite3.connect("evidence.db")
con.execute("INSERT INTO case_notes VALUES (?, ?)", (who, finding))
con.close()

# Open the file again, the way security will tomorrow
con = sqlite3.connect("evidence.db")
rows = con.execute("SELECT name, finding FROM case_notes").fetchall()
print(len(rows), "note in the file")`,
    hint: 'One line goes between the INSERT and the first close: con.commit()',
    answer: [['(who, finding))\n', '(who, finding))\ncon.commit()\n']],
    wall: { text: 'Saved to the file, and still there after it is closed.', lit: ['Meher Irani'], numbers: true },
    learned: ['commit', [
      'An <code>INSERT</code> opens a transaction. Until <code>commit()</code>, the change belongs only to your connection.',
      'Closing without committing throws the change away. That protects the file if a program stops halfway through.',
      'A connection is also a context manager. Put the <code>INSERT</code> inside <code>with con:</code> and it commits at the end of the block, or rolls back if an exception is raised. It does not close the connection. Try it above in place of <code>con.commit()</code>.',
    ]],
    ending: [
      'Meher had knocked the trophy over at rehearsal and bent a handle. Rather than own up an hour before the prizes, Meher borrowed the card on the sound desk and took the trophy to a metalworker on Station Road.',
      'It was back on its shelf by Monday, handle straight. Joel now keeps card 104 on a lanyard.',
    ],
  },
];

window.CHEATS = [
  ['Open a database file', 'con = sqlite3.connect("evidence.db")'],
  ['Ask for columns', 'rows = con.execute("SELECT name FROM people").fetchall()'],
  ['Keep some rows', "WHERE door = 'Music room' AND at > '20:30'"],
  ['Link two tables', 'JOIN people ON swipes.card_id = people.card_id'],
  ['Pass a value safely', 'con.execute("... WHERE name = ?", (who,))'],
  ['Count per person', 'SELECT name, COUNT(*) ... GROUP BY name'],
  ['Keep a change', 'con.commit()'],
  ['Commit or roll back automatically', 'with con: con.execute("INSERT ...")'],
];
