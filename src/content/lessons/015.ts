import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 15,
  title: "Read and write files with JSON",
  skill: "Files and JSON",
  topics: [
    {
      short: "Open files with with",
      head: "with open(...) opens a file and always closes it",
      concept: [
        "open(path, \"w\") opens a file for writing and \"r\" (the default) for reading. Inside a with block the file stays open; when the block ends, Python closes it, even if an error happened.",
        "f.write(text) writes text; f.read() reads all of it back as one string. Writing with \"w\" replaces whatever was in the file. Use \"a\" to add to the end instead.",
      ],
      why: "A file you forget to close may not be fully saved, and an error before close() skips it entirely.",
      whyCode: `f = open("log.txt", "w")
f.write("Tea 2050")
total = 1 / 0      # crashes here
f.close()          # never runs`,
      example: `with open("log.txt", "w") as f:
    f.write("Tea 2050\\n")
    f.write("Bus 3000\\n")

with open("log.txt") as f:
    text = f.read()
print(text.splitlines())`,
      walk: [
        [[0], "Open log.txt for writing. f is the open file."],
        [[1, 2], "Two lines are written. \\n ends each line."],
        [[4, 5], "The first block has closed the file. Now it's opened again to read it all."],
        [[6], "It prints ['Tea 2050', 'Bus 3000']."],
      ],
      realTitle: "a log of every AI call",
      real: "An app appends one line per model call to a log file: when, which model, how many tokens. Mode \"a\" adds to the end without wiping the history.",
      realCode: `for tokens in [812, 95]:
    with open("calls.log", "a") as f:
        f.write(f"small {tokens}\\n")

with open("calls.log") as f:
    print(f.read().strip())`,
      realNote: "Every call adds a line; nothing earlier is lost.",
      uses: ["Saving your tracker's data", "Writing a report to a file", "Appending to a log"],
      slip: "You open a file for reading that isn't there yet.",
      slipCode: `with open("missing.txt") as f:
    print(f.read())`,
      slipSee: "FileNotFoundError: [Errno 2] No such file or directory: 'missing.txt'",
      slipFix: "write the file first, or handle the missing case. That's next lesson's topic.",
      q: { ask: "What happens to a file's old contents when you open it with \"w\"?", options: ["They are replaced", "New text is added at the end", "Python refuses to open it"], right: 0, why: "\"a\" adds; \"w\" starts over." },
      remember: "with open(path, mode) as f: closes the file for you. \"w\" replaces, \"a\" adds.",
      checks: { example: { prints: "['Tea 2050', 'Bus 3000']" }, real: { prints: "small 812\nsmall 95" }, slip: { error: "FileNotFoundError" } },
    },
    {
      short: "json.load and json.dump",
      head: "JSON saves lists and dictionaries as text",
      concept: [
        "JSON is a text format for data: lists, dictionaries, strings, numbers, true, false and null. json.dump(data, f) writes Python data into a file as JSON. json.load(f) reads it back as the same lists and dictionaries.",
        "It's the format almost every API speaks, including AI APIs. indent=2 makes the file readable for people.",
      ],
      why: "Writing your own text format means writing your own parser, and it breaks on the first name with a comma in it.",
      whyCode: `f.write(f"{name},{paise}\\n")
# "Tea, large",2050 now splits into three pieces`,
      example: `import json

expenses = [{"name": "Tea", "paise": 2050}, {"name": "Bus", "paise": 3000}]
with open("expenses.json", "w") as f:
    json.dump(expenses, f, indent=2)

with open("expenses.json") as f:
    loaded = json.load(f)
print(loaded == expenses, loaded[1]["name"])`,
      walk: [
        [[2], "A list of two dictionaries."],
        [[3, 4], "json.dump writes them to expenses.json as JSON text, indented."],
        [[6, 7], "json.load reads the text back into Python lists and dictionaries."],
        [[8], "The loaded data equals the original. It prints True Bus."],
      ],
      realTitle: "a request to an AI API",
      real: "An app sends its question to a model as JSON and gets JSON back. json.dumps and json.loads (with an s, for string) do the same as dump and load, but with text instead of a file.",
      realCode: `import json

request = {"model": "small", "messages": [{"role": "user", "content": "Hi"}]}
body = json.dumps(request)
print(type(body).__name__, json.loads(body)["model"])`,
      realNote: "dumps gives a str you can send; loads turns a reply back into a dictionary.",
      uses: ["Your tracker's data file", "Settings files", "Every API request and reply"],
      slip: "You try to save something JSON can't hold.",
      slipCode: `import json
from datetime import date

json.dumps(date(2026, 12, 15))`,
      slipSee: "TypeError: Object of type date is not JSON serializable",
      slipFix: "save the text form instead: date(2026, 12, 15).isoformat() gives \"2026-12-15\", which JSON can hold.",
      q: { ask: "What does json.load(f) give you back?", options: ["Python lists and dictionaries", "One long string", "A JSON object you must convert"], right: 0, why: "It parses the text into Python data." },
      remember: "json.dump(data, f) to save, json.load(f) to read. Only lists, dicts, str, numbers, bools and None.",
      checks: { example: { prints: "True Bus" }, real: { prints: "str small" }, slip: { error: "TypeError: Object of type date is not JSON serializable" } },
    },
    {
      short: "Paths with pathlib",
      head: "pathlib builds file paths that work on every computer",
      concept: [
        "Path(\"data\") / \"expenses.json\" joins folder and file with the right separator for Windows, Mac or Linux. A Path knows things about itself: .exists(), .name, .suffix, .parent.",
        "It can read and write small files directly: path.write_text(text) and path.read_text(). folder.mkdir(exist_ok=True) creates a folder unless it's already there.",
      ],
      why: "Gluing paths with + and \"/\" breaks on Windows and doubles slashes by accident.",
      whyCode: `folder = "data/"
file = folder + "/" + "expenses.json"   # data//expenses.json`,
      example: `from pathlib import Path

folder = Path("data")
folder.mkdir(exist_ok=True)
file = folder / "expenses.json"
file.write_text("[]")
print(file, file.exists(), file.suffix)`,
      walk: [
        [[2, 3], "A Path for the data folder, created if it's missing."],
        [[4], "The / operator joins folder and file name."],
        [[5], "write_text writes the file in one line: an empty JSON list."],
        [[6], "It prints data/expenses.json True .json."],
      ],
      realTitle: "finding every PDF to index",
      real: "A document assistant needs every PDF in an uploads folder. glob finds files by pattern and gives each one back as a Path.",
      realCode: `from pathlib import Path

uploads = Path("uploads")
uploads.mkdir(exist_ok=True)
for name in ["march.pdf", "notes.txt", "april.pdf"]:
    (uploads / name).write_text("...")

print(sorted(p.name for p in uploads.glob("*.pdf")))`,
      realNote: "The same code works on a laptop and on a Linux server.",
      uses: ["The path to your tracker's data file", "Finding files to process", "Creating an output folder"],
      slip: "You glue a Path and a string with +.",
      slipCode: `from pathlib import Path

file = Path("data") + "expenses.json"`,
      slipSee: "TypeError: unsupported operand type(s) for +: 'PosixPath' and 'str'",
      slipFix: "join with /: Path(\"data\") / \"expenses.json\".",
      q: { ask: "How do you join a folder Path and a file name?", options: ["folder / \"expenses.json\"", "folder + \"expenses.json\"", "folder.join(\"expenses.json\")"], right: 0, why: "Path uses / to join parts." },
      remember: "Path(...) / \"name\" to join; .exists(), .read_text(), .write_text() and .mkdir(exist_ok=True).",
      checks: { example: { prints: "data/expenses.json True .json" }, real: { prints: "['april.pdf', 'march.pdf']" }, slip: { error: "TypeError: unsupported operand type(s) for +: 'PosixPath' and 'str'" } },
    },
  ],
  restText: "From now on your tracker remembers its data between runs. That's the first step from a script to an app.",
  later: [
    { name: "Missing and broken files", why: "What to do when the file isn't there or is damaged.", when: "Lesson 16" },
    { name: "Databases", why: "For data that many users change at once.", when: "Week 7" },
  ],
  skip: [
    { name: "CSV and pickle", why: "JSON is enough for this project; pickle isn't safe to load from others." },
    { name: "os.path", why: "pathlib does the same job more clearly." },
    { name: "Binary files", why: "Not needed until you handle uploads." },
  ],
  exercise: {
    kind: "code",
    title: "Save and load expenses",
    text: "Finish save(path, expenses) and load(path) with json and with open. Load should return an empty list when the file doesn't exist yet. The program then adds one expense and saves.",
    file: "storage.py",
    starter: `import json
from pathlib import Path

def save(path, expenses):
    pass

def load(path):
    return []

file = Path("expenses.json")
expenses = load(file)
expenses.append({"name": "Tea", "paise": 2050})
save(file, expenses)
print(len(load(file)))
`,
    answer: `import json
from pathlib import Path

def save(path, expenses):
    with open(path, "w") as f:
        json.dump(expenses, f, indent=2)

def load(path):
    if not path.exists():
        return []
    with open(path) as f:
        return json.load(f)

file = Path("expenses.json")
expenses = load(file)
expenses.append({"name": "Tea", "paise": 2050})
save(file, expenses)
print(len(load(file)))
`,
    hints: ["save: with open(path, \"w\") as f: then json.dump(expenses, f).", "load: if not path.exists(): return [] first.", "Then with open(path) as f: return json.load(f)."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "save then load should give back the same list.", test: "(save(Path('t.json'), [{'a': 1}]) or load(Path('t.json'))) == [{'a': 1}]" },
      { say: "save should write JSON that json.load can read.", test: "save(Path('u.json'), [1, 2]) or json.loads(Path('u.json').read_text()) == [1, 2]" },
      { say: "load should return [] when the file doesn't exist.", test: "load(Path('nope.json')) == []" },
      { say: "It should print 1.", test: "out.strip() == '1'" },
    ] }],
  },
  build: {
    title: "Your tracker remembers",
    text: "Expenses are saved to a JSON file and loaded when the tracker starts.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c save-json\npython tracker.py",
    tasks: ["Add save and load to storage.py, using pathlib and json", "Load expenses when the tracker starts, and save after each new one", "Run it twice and check the first run's expenses are still there", "Add expenses.json to .gitignore so your data isn't committed", "Commit, push, open a pull request and merge it"],
    proof: { label: "Paste your expenses.json after two runs", help: "Made-up expenses are fine." },
  },
  check: [
    { ask: "Why use with open(...) instead of open() and close()?", options: ["The file is closed even if an error happens", "It reads faster", "It's the only way to write"], right: 0, why: "with always closes." },
    { ask: "Which call turns a dictionary into JSON text you can send?", options: ["json.dumps(data)", "json.load(data)", "str(data)"], right: 0, why: "dumps gives a JSON string." },
  ],
  explain: "Walk through what happens to one expense from typing it in to it being in expenses.json, and back on the next run.",
  practice: [
    { ask: "Which mode adds to the end of a file?", options: ["\"a\"", "\"w\"", "\"r\""], right: 0, why: "a is append." },
    { ask: "Path(\"data\") / \"x.json\" gives what?", options: ["A Path to data/x.json", "An error", "The text data/x.json"], right: 0, why: "/ joins paths." },
    { ask: "Can json.dump save a date object directly?", options: ["No, save date.isoformat() instead", "Yes", "Only with indent=2"], right: 0, why: "JSON has no date type." },
  ],
};
