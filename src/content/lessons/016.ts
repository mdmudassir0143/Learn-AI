import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 16,
  title: "Handle missing and broken files",
  skill: "Exceptions",
  topics: [
    {
      short: "try and except",
      head: "try runs code that might fail; except says what to do if it does",
      concept: [
        "Put the risky lines in a try block. If one of them raises an error, Python jumps straight to the except block instead of stopping the program.",
        "Code after the error inside try is skipped. If nothing goes wrong, the except block never runs. The program carries on after both.",
      ],
      why: "Without try, one bad input stops the whole program, and the user sees a traceback.",
      whyCode: `amount = input("Amount: ")     # the user types "abc"
paise = round(float(amount) * 100)
# ValueError: could not convert string to float: 'abc'`,
      example: `for text in ["20.50", "abc"]:
    try:
        paise = round(float(text) * 100)
        print("Saved", paise)
    except ValueError:
        print("Not a number:", text)`,
      walk: [
        [[0], "Two inputs: one good, one not."],
        [[2, 3], "20.50 converts fine. It prints Saved 2050."],
        [[2], "abc can't be a float. A ValueError is raised, and the print on the next line is skipped."],
        [[4, 5], "except ValueError catches it. It prints Not a number: abc, and the loop goes on."],
      ],
      realTitle: "an AI reply that isn't valid JSON",
      real: "You ask a model for JSON, but sometimes it adds a sentence before it. The app catches the parse error and asks again instead of crashing.",
      realCode: `import json

for reply in ['{"total": 2050}', 'Sure! {"total": 2050}']:
    try:
        print(json.loads(reply)["total"])
    except json.JSONDecodeError:
        print("Not JSON, asking again")`,
      realNote: "Model output is input from outside your code; treat it like user input.",
      uses: ["Checking typed amounts", "Reading files that may be damaged", "Calling APIs that sometimes fail"],
      slip: "You catch every error with a bare except.",
      slipCode: `try:
    paise = round(float("20.50") * 100)
    print(paise / 0)
except:
    print("Not a number")`,
      slipSee: "Not a number",
      slipFix: "the real error was dividing by zero, but the message blames the input. Name the error you expect: except ValueError:.",
      q: { ask: "In a try block, an error happens on line 2 of 4. What runs next?", options: ["The matching except block", "Lines 3 and 4", "Nothing, the program stops"], right: 0, why: "The rest of try is skipped." },
      remember: "try the risky lines; except the specific error; the program carries on.",
      checks: { example: { prints: "Saved 2050\nNot a number: abc" }, real: { prints: "2050\nNot JSON, asking again" }, slip: { prints: "Not a number" } },
    },
    {
      short: "Catch one specific exception",
      head: "Catch only the error you know how to handle",
      concept: [
        "Each error has a type: FileNotFoundError, ValueError, KeyError, json.JSONDecodeError. except FileNotFoundError: catches only that one. Any other error still stops the program, which is what you want for bugs you didn't expect.",
        "You can have several except blocks, one per error type. except ValueError as e: gives you the error itself, so you can show its message.",
      ],
      why: "Catching everything hides real bugs, such as a typo in a variable name.",
      whyCode: `try:
    expenses = lod("expenses.json")   # typo: lod
except Exception:
    expenses = []
# the NameError is hidden; your data seems to vanish`,
      example: `import json

def load(path):
    try:
        with open(path) as f:
            return json.load(f)
    except FileNotFoundError:
        return []

print(load("missing.json"))`,
      walk: [
        [[2, 3, 4, 5], "load tries to open the file and read it."],
        [[6, 7], "Only a missing file is caught, and an empty list is returned: a first run has no data yet."],
        [[9], "It prints []."],
      ],
      realTitle: "retrying a busy AI API",
      real: "AI APIs sometimes reply \"too many requests\". The app waits and retries for that error only. A wrong API key is a different error, and retrying wouldn't help, so it isn't caught.",
      realCode: `class RateLimited(Exception):
    pass

def call(attempt):
    if attempt < 2:
        raise RateLimited()
    return "answer"

for attempt in range(3):
    try:
        print(call(attempt))
        break
    except RateLimited:
        print("busy, retrying")`,
      realNote: "class RateLimited(Exception) makes your own error type, so you can catch exactly it.",
      uses: ["A missing data file on first run", "A typed amount that isn't a number", "A temporary API failure"],
      slip: "You catch the wrong type.",
      slipCode: `try:
    with open("missing.json") as f:
        print(f.read())
except ValueError:
    print("no file yet")`,
      slipSee: "FileNotFoundError",
      slipFix: "a missing file raises FileNotFoundError, not ValueError. Read the last line of the traceback to learn the type to catch.",
      q: { ask: "Why not write except Exception: everywhere?", options: ["It hides bugs you didn't expect", "It's slower", "Python doesn't allow it"], right: 0, why: "Unexpected errors should be loud." },
      remember: "Name the exact error type; let everything else stop the program.",
      checks: { example: { prints: "[]" }, real: { prints: "busy, retrying\nbusy, retrying\nanswer" }, slip: { error: "FileNotFoundError" } },
    },
    {
      short: "A broken file",
      head: "Decide what a broken file should do",
      concept: [
        "A missing file is normal on the first run, so starting with an empty list is right. A broken file is different: it held data, and something damaged it. Quietly starting empty would then overwrite it on the next save, and the data is gone.",
        "So handle them differently. For a broken file, keep a copy, tell the user clearly, and stop or start fresh only after the copy is safe. raise SystemExit(\"message\") stops the program with a message and no traceback.",
      ],
      why: "Treating a damaged file like a missing one deletes the user's data at the next save.",
      whyCode: `try:
    expenses = json.load(f)
except Exception:
    expenses = []        # broken file? start empty...
save(file, expenses)     # ...and the old data is overwritten`,
      example: `import json
from pathlib import Path

file = Path("expenses.json")
file.write_text('[{"name": "Tea", "paise": 20')

try:
    expenses = json.loads(file.read_text())
except json.JSONDecodeError:
    file.rename("expenses.broken.json")
    print("expenses.json was damaged; kept a copy as expenses.broken.json")
    expenses = []
print(expenses)`,
      walk: [
        [[4], "The file is cut off half-way, as if the computer turned off while saving."],
        [[7], "json.loads can't read it and raises JSONDecodeError."],
        [[9, 10], "The damaged file is renamed, so nothing will overwrite it, and the user is told."],
        [[11, 12], "Only now does the tracker start empty. It prints []."],
      ],
      realTitle: "saving safely",
      real: "Apps avoid half-written files by writing to a temporary file first and renaming it over the real one. A rename is all-or-nothing, so the real file is either the old version or the new one.",
      realCode: `import json
from pathlib import Path

def save(path, data):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data))
    tmp.replace(path)

save(Path("expenses.json"), [{"name": "Tea", "paise": 2050}])
print(Path("expenses.json").read_text())`,
      realNote: "replace swaps the files in one step, so a crash mid-save can't leave half a file.",
      uses: ["Your tracker's data file", "A cache of AI answers", "A settings file a user edited by hand"],
      slip: "You treat a broken file as empty and save over it.",
      slipCode: `import json
from pathlib import Path

file = Path("expenses.json")
file.write_text('[{"name": "Tea"')
try:
    expenses = json.loads(file.read_text())
except json.JSONDecodeError:
    expenses = []
file.write_text(json.dumps(expenses))
print(file.read_text())`,
      slipSee: "[]",
      slipFix: "keep a copy of the broken file before anything saves. The data in it might be fixable by hand.",
      q: { ask: "Why treat a broken file differently from a missing one?", options: ["It may still hold the user's data", "It's faster", "json can't read missing files"], right: 0, why: "Overwriting it loses the data." },
      remember: "Missing: start empty. Broken: keep a copy and tell the user first.",
      checks: { example: { prints: "expenses.json was damaged; kept a copy as expenses.broken.json\n[]" }, real: { prints: "[{\"name\": \"Tea\", \"paise\": 2050}]" }, slip: { prints: "[]" } },
    },
  ],
  restText: "Errors from files, users and APIs are part of normal work. Deciding what each one should do is what makes a tool trustworthy.",
  later: [
    { name: "Testing errors with pytest.raises", why: "Checking your error handling automatically.", when: "Lesson 18" },
    { name: "HTTP errors in an API", why: "Turning exceptions into 404 and 422 replies.", when: "Week 5" },
  ],
  skip: [
    { name: "finally and else on try", why: "with covers most cleanup you need." },
    { name: "Exception groups", why: "For running many tasks at once." },
    { name: "Building an error class hierarchy", why: "One custom error is enough for now." },
  ],
  exercise: {
    kind: "code",
    title: "A load that handles both cases",
    text: "Finish load(path). A missing file returns []. A broken file is renamed to the same name with .broken.json on the end, a message is printed, and [] is returned. A good file loads normally.",
    file: "storage.py",
    files: { "good.json": "[{\"name\": \"Tea\", \"paise\": 2050}]", "bad.json": "[{\"name\": \"Tea\"" },
    starter: `import json
from pathlib import Path

def load(path):
    with open(path) as f:
        return json.load(f)

for name in ["good.json", "missing.json", "bad.json"]:
    print(name, load(Path(name)))
`,
    answer: `import json
from pathlib import Path

def load(path):
    try:
        with open(path) as f:
            return json.load(f)
    except FileNotFoundError:
        return []
    except json.JSONDecodeError:
        path.rename(path.with_suffix(".broken.json"))
        print(f"{path} was damaged; kept a copy")
        return []

for name in ["good.json", "missing.json", "bad.json"]:
    print(name, load(Path(name)))
`,
    hints: ["Wrap the with block in try:.", "except FileNotFoundError: return [].", "except json.JSONDecodeError: path.rename(path.with_suffix(\".broken.json\")), print a message, return []."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "A missing file should give [].", test: "load(Path('nothing.json')) == []" },
      { say: "Catch the two specific errors, not every exception.", test: "'FileNotFoundError' in code and 'JSONDecodeError' in code and 'except:' not in code and 'except Exception' not in code" },
      { say: "Rename a broken file, such as bad.json to bad.broken.json, so its data is kept.", test: "(Path('z.json').write_text('[') and load(Path('z.json'))) == [] and Path('z.broken.json').exists() and not Path('z.json').exists()" },
      { say: "good.json should still load: [{'name': 'Tea', 'paise': 2050}].", test: "out.splitlines()[0] == \"good.json [{'name': 'Tea', 'paise': 2050}]\" and 'missing.json []' in out and out.strip().endswith('bad.json []')" },
    ] }],
  },
  build: {
    title: "A tracker that doesn't lose data",
    text: "Your tracker survives a missing file, a damaged file and bad input.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c safe-files\npython tracker.py",
    tasks: ["Return [] when expenses.json is missing", "Keep a copy of a damaged file and tell the user", "Ask again when the amount typed isn't a number", "Break your expenses.json by hand and check the copy is kept", "Commit, push, open a pull request and merge it"],
    proof: { label: "Paste what the tracker printed for a damaged file", help: "One or two lines." },
  },
  check: [
    { ask: "What should load do when the file is missing on the first run?", options: ["Return an empty list", "Crash with a traceback", "Create a broken file"], right: 0, why: "No data yet is normal." },
    { ask: "Which error does json.loads raise for broken text?", options: ["json.JSONDecodeError", "FileNotFoundError", "KeyError"], right: 0, why: "It's json's own error type." },
  ],
  explain: "What does your tracker do when expenses.json is missing, and when it's damaged? Why are those two different?",
  practice: [
    { ask: "Which except catches a missing file?", options: ["except FileNotFoundError:", "except ValueError:", "except KeyError:"], right: 0, why: "open raises FileNotFoundError." },
    { ask: "What does float(\"abc\") raise?", options: ["ValueError", "TypeError", "NameError"], right: 0, why: "The type is right but the value isn't." },
    { ask: "Why name the exception instead of a bare except?", options: ["So unexpected bugs still show up", "It's required syntax", "It runs faster"], right: 0, why: "Bare except hides typos and bugs." },
  ],
};
