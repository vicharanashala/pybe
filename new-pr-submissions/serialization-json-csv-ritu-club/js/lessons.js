const R = String.raw;
// In concept points, **double stars** become highlighted keywords.
export const CHAPTERS = [
{ title: "The Sunday report", pics: ["phone", "file", "laptop"],
  problem: ["It is the second week of the monsoon, Varsha ritu. Meera, a second-year student in the hostel, has been logging her meals in the club's app, trying to choose warm, light food over the raw salad at the mess.", "On Friday she asks Asha, the club coordinator, \"Am I actually sticking to it, or do I just feel like I am?\" Asha wants to answer her, and 199 others, but each record sits inside the app on someone's phone. Her laptop cannot reach into that memory."],
  concept: ["A program's variables live in **memory**, which is cleared when the program ends.", "Two programs cannot look into each other's memory, so they pass a **file** (or text) between them.", "**Serialization** turns data in memory into text that can be stored or sent: in Python, json.dumps.", "**Deserialization** rebuilds data from that text: json.loads.", "Until you load it, the text is only a **string**, even if it looks like a dictionary."],
  quiz: ["Meera closes the app. What happens to a log held only in memory?", ["It is gone", "Python keeps it", "Asha can still read it"], 0],
  activity: { type: "order", items: ["Meera's app holds her log in memory", "The app writes it out as JSON text", "Asha receives the file", "Python rebuilds the data in memory"] },
  build: { lines: ["import json", "text = '{\"member\": \"Meera\", \"season\": \"Varsha\", \"warm_meals\": 5}'", "data = ___(___)", "print(data)"], answer: ["json.loads", "text"], extra: ["json.dumps", "data"] },
  check: R`check("Meera's log is a dictionary again", lambda: data["warm_meals"] == 5, "Loading turns text into data.")` },

{ title: "Two shapes of data", pics: ["tree", "table"],
  problem: ["Meera's app file holds her season, and inside it a list of food guidance and another of habits. It is data with branches.", "Kiran, a volunteer, works differently. He sits at the mess counter at breakfast and ticks a spreadsheet: one name, one date, followed or not. Asha needs both, and copying one into the other by hand is how last month's mistakes crept in."],
  concept: ["**JSON** holds **nested** data: objects and lists can sit inside one another.", "**CSV** holds **tabular** data: rows that all share the same columns.", "Choose JSON when one record has **lists or groups** inside it.", "Choose CSV when you have **many similar rows**, especially ones people edit in a spreadsheet.", "Read JSON with **json.load** and CSV with **csv.DictReader**, which names each value after its column."],
  quiz: ["Which fits a season that holds its own lists of foods and habits?", ["CSV", "JSON", "Neither"], 1],
  activity: { type: "sort", items: [["Meera's season with food and habit lists", "JSON"], ["Kiran's breakfast ticks", "CSV"], ["Foods to favour and avoid in Sharad", "JSON"], ["Name, date, followed columns", "CSV"], ["A season with an optional yoga practice", "JSON"], ["One row per member per morning", "CSV"]] },
  files: { "member.json": '{"member": "Meera", "season": "Varsha", "favour": ["warm, light meals"]}', "log.csv": "member,date,followed\nMeera,2026-07-15,yes\n" },
  build: { lines: ["import csv, json", 'with open("member.json") as f:', "    data = ___(f)", 'with open("log.csv", newline="") as g:', "    rows = list(___(g))", "print(data)", "print(rows)"], answer: ["json.load", "csv.DictReader"], extra: ["json.loads", "csv.reader"] },
  check: R`check("the nested file is loaded", lambda: data["favour"][0] == "warm, light meals", "Use json.load for a file.")
check("rows have column names", lambda: rows[0]["followed"] == "yes", "DictReader uses the header.")` },

{ title: "Does it come back the same?", pics: ["file", "file"],
  problem: ["Ravi set up a reminder for Vasanta, months 3 and 4, when the register suggests a lighter diet. The app saved his settings and loaded them again the next morning.", "His reminder never came. The months had gone in as one Python type and returned as another, and his member number 7 had turned into text. Nothing crashed, so nobody noticed until spring was half over."],
  concept: ["A **round trip** means saving data and loading it back.", "JSON knows only **objects, arrays, text, numbers, true, false and null**.", "A Python **tuple** is written as an array, so it returns as a **list**.", "Object keys are always **text**, so the number key 7 returns as \"7\".", "**Dates** and **sets** have no JSON form and raise a TypeError; convert them yourself, for example with **isoformat()**."],
  quiz: ["{7: 'Ravi'} goes through JSON. What is the key now?", ["The number 7", "The text '7'", "It is deleted"], 1],
  activity: { type: "run", cells: [
    [R`import json
print(json.loads(json.dumps((3, 4))))`, "You saved the tuple (3, 4) and got back the list [3, 4]. Round brackets became square ones because JSON has only one kind of sequence, the array, and Python reads an array as a list. Code that expects a tuple, such as a check for == (3, 4), now says False."],
    [R`import json
print(json.loads(json.dumps({7: "Ravi"})))`, "The key was the number 7 and is now the text '7', which you can tell by the quotes. JSON object keys must be text, so Python converts the number while saving and cannot know to change it back. Looking up data[7] would now fail."],
    [R`import json, datetime
json.dumps(datetime.date(2026, 3, 15))`, "The red-flag line is TypeError: the date could not be saved at all. JSON has no date type, and Python refuses to guess how you want it written. Turning it into text first with isoformat() gives '2026-03-15'."]] },
  build: { lines: ["import json", "from datetime import date", "check_in = date(2026, 3, 15)", 'text = json.dumps({"season": "Vasanta", "check_in": check_in.___()})', "print(text)"], answer: ["isoformat"], extra: ["weekday", "today"] },
  check: R`check("the date is saved as text", lambda: "2026-03-15" in text, "Use the standard date text.")` },

{ title: "Everything is text", pics: ["table"],
  problem: ["Meera has had a good monsoon: she chose a warm, light meal on 9 days in the first fortnight and 12 in the second. She opens her summary hoping to see 21.", "It says 912. She laughs, then wonders whether any number the club has shown her was right. Asha now has to find out why before the next meeting."],
  concept: ["A **CSV file is plain text**: it has no number, date or true/false types.", "Every value you read is a **string**, even if it looks like a number.", "Adding two strings **joins** them: \"9\" + \"12\" gives \"912\".", "Convert with **int()** or **float()** before doing any maths.", "A value with a comma, such as \"warm, light meals\", must be in **quotes**; the csv module handles this when writing."],
  quiz: ["You add the CSV values 9 and 12 exactly as read. What appears?", ["21", "An error", "912"], 2],
  activity: { type: "run", cells: [
    [R`import csv
row = next(csv.reader(["9,12"]))
print(row, row[0] + row[1])`, "The quotes around '9' and '12' show they are text. The + sign joins text end to end, so you see 912 instead of 21."],
    [R`import csv
print(next(csv.reader(['warm, light meals,9'])))`, "You meant two values and got three. A comma separates columns, so the food guidance was cut in half."],
    [R`import csv
print(next(csv.reader(['"warm, light meals",9'])))`, "Now there are two values. The quotes tell the reader that the comma inside them is part of the text."]] },
  files: { "meals.csv": "first_fortnight,second_fortnight\n9,12\n" },
  build: { lines: ["import csv", 'with open("meals.csv", newline="") as f:', "    ___", "___", "___", "___", "print(total)"], answer: ["row = next(csv.DictReader(f))", 'first = int(row["first_fortnight"])', 'second = int(row["second_fortnight"])', "total = first + second"], extra: ['total = row["first_fortnight"] + row["second_fortnight"]'] },
  check: R`check("Meera's total is 21", lambda: total == 21, "Convert before adding.")` },

{ title: "The broken upload", pics: ["torn"],
  problem: ["Rain has made the hostel Wi-Fi unreliable all week. Ravi pressed upload after dinner, saw the spinner, and put his phone away.", "His file arrived cut off halfway, like six others. On Sunday night Asha's script stops at the first damaged file, so the other 193 members get no report because of seven bad uploads."],
  concept: ["Loading can **fail** when a file is cut off or wrongly written.", "json raises **json.JSONDecodeError** at the point where it cannot continue.", "A **try / except** block catches that error so the program can carry on.", "Catch the **specific** error: a bare except also hides your own typos.", "Then **decide**: stop, skip the file, or use a default, and keep a note of what you skipped."],
  quiz: ["Ravi's file is cut off halfway. What does json do?", ["Raises an error", "Loads half of it", "Returns None"], 0],
  activity: { type: "spot", files: [['{"member": "Ravi", "days": [5, ', "The text stops early"], ["{'member': 'Sana'}", "Single quotes"], ['{"member": "Kiran",}', "Trailing comma"]] },
  build: { lines: ["import json", "text = '{\"member\": \"Ravi\", '", "___", "    ___", "___", "    ___", "print(page)"], answer: ["try:", "page = json.loads(text)", "except json.JSONDecodeError:", "page = None"], extra: ["except:"] },
  check: R`check("the damaged file becomes None", lambda: page is None, "Set a default in except.")
check("only the JSON error is caught", lambda: "except json.JSONDecodeError" in __source__, "Name the error.")` },

{ title: "The report", pics: ["report"],
  problem: ["It is now autumn, Sharad ritu, when the register advises going easy on spicy and oily food. The mess has just announced a fried-snack week, and the wellness committee asks Asha whether the club is making any difference.", "She has ten minutes on Friday. She also graduates this year, so whoever takes over must be able to open her file and understand it."],
  concept: ["Choose a format by the **shape** of the data: branches suit JSON, rows suit CSV.", "Think about **types**: what will change or be lost on the way?", "Think about the **reader**: a spreadsheet user, a program or the next coordinator.", "**indent=2** makes JSON easy for a person to read.", "**ensure_ascii=False** keeps Devanagari names readable."],
  quiz: ["What should decide the format?", ["Always JSON", "Data shape and reader", "Shortest file"], 1],
  activity: { type: "choose", cases: ["A school timetable", "Sensor readings", "App settings"] },
  files: { "member.json": '{"member": "Meera", "followed": 5}' },
  build: { lines: ["import json", 'with open("ritus.json", encoding="utf-8") as f:', '    sharad = json.load(f)["ritus"][4]', "___", "    ___", "___", "___", "    ___"], answer: ['with open("member.json") as f:', "member = json.load(f)", 'report = {"member": member["member"], "season": sharad["name"], "avoid": sharad["ahara"]["avoid"], "followed": member["followed"]}', 'with open("report.json", "w") as f:', "json.dump(report, f, indent=2)"], extra: ["json.dumps(report, f)"] },
  check: R`import json
check("the report names the season and what to avoid", lambda: json.load(open("report.json"))["avoid"] == ["spicy meals", "oily meals"], "Load, make the report, dump.")` }];

export const CHEATS = [
  ["Save and load text", "json.dumps / json.loads work with strings"],
  ["Save and load files", "json.dump / json.load work with files"],
  ["Pick JSON", "Nested data: lists or groups inside a record"],
  ["Pick CSV", "Flat rows with the same columns"],
  ["Tuple in JSON", "Comes back as a list"],
  ["Number as a key", "Comes back as text: 7 becomes \"7\""],
  ["Dates and sets", "Convert first: isoformat(), sorted()"],
  ["CSV values", "Always read as text, so use int() or float()"],
  ["Comma in a value", "Must be quoted; the csv module does it"],
  ["CSV files", "Open with newline=\"\""],
  ["Damaged JSON", "except json.JSONDecodeError"],
  ["Readable JSON", "indent=2 and ensure_ascii=False"]];
