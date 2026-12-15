import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 10,
  title: "Imports, modules and packages",
  skill: "Modules and imports",
  topics: [
    {
      short: "import and from",
      head: "import brings in code that someone already wrote",
      concept: [
        "Python ships with hundreds of modules: math, statistics, json, datetime and more. A module is a file of Python code. import math gives you the whole module, and you reach inside it with a dot: math.ceil(4.2).",
        "from statistics import mean brings in one name, so you can write mean(...) without the module in front. Use import x when you need several things from x, and from x import y when you need one or two.",
      ],
      why: "Writing your own version of something Python already has takes time and adds bugs.",
      whyCode: `def average(amounts):
    total = 0
    for a in amounts:
        total = total + a
    return total / len(amounts)   # crashes on an empty list`,
      example: `import math
from statistics import mean

amounts = [2050, 3000, 12000]
average = mean(amounts)
print(average)
print(math.ceil(average / 100))`,
      walk: [
        [[0], "The whole math module comes in. Its functions are used as math.something."],
        [[1], "Only mean comes in from statistics, so it can be called on its own."],
        [[3, 4], "mean adds up the three amounts and divides by 3."],
        [[5], "It prints 5683.333333333333, the average in paise."],
        [[6], "math.ceil rounds up, so ₹56.83 becomes 57. It prints 57."],
      ],
      realTitle: "reading a reply from an AI model",
      real: "An AI service sends back its answer as JSON text. The app turns the text into a dictionary with the json module and stamps the reply with today's date from datetime.",
      realCode: `import json
from datetime import date

reply = '{"model": "small", "tokens": 812}'
data = json.loads(reply)
print(date(2026, 12, 15).isoformat(), data["tokens"])`,
      realNote: "Two lines of imports replace a JSON parser and a calendar you would otherwise write yourself.",
      uses: ["Reading and writing JSON files", "Working with dates on expenses", "Rounding money with math"],
      slip: "You import a name the module doesn't have.",
      slipCode: `from statistics import average`,
      slipSee: "ImportError: cannot import name 'average' from 'statistics'",
      slipFix: "the function is called mean. Check the name in the module's documentation, or run import statistics and then print(dir(statistics)).",
      q: { ask: "After import math, how do you call ceil?", options: ["math.ceil(4.2)", "ceil(4.2)", "import.ceil(4.2)"], right: 0, why: "import math keeps the module name in front." },
      remember: "import x gives you x.name; from x import name gives you name on its own.",
      checks: { example: { prints: "5683.333333333333\n57" }, real: { prints: "2026-12-15 812" }, slip: { error: "ImportError: cannot import name 'average' from 'statistics'" } },
    },
    {
      short: "Your own modules",
      head: "Any .py file you write is a module you can import",
      concept: [
        "Put a function in money.py, and any file in the same folder can use it with from money import rupees. Python finds money.py because it sits next to the file you run.",
        "This is how a project grows past one file: each file holds one kind of code, and the main file imports what it needs. The module's name is the file name without .py.",
      ],
      why: "Copying the same function into every script means fixing every copy when it's wrong.",
      whyCode: `# tracker.py
def rupees(paise):
    return f"₹{paise / 100:.2f}"

# report.py, the same function pasted again
def rupees(paise):
    return f"₹{paise / 100:.2f}"`,
      example: `# money.py
def rupees(paise):
    return f"₹{paise / 100:,.2f}"

# main.py
from money import rupees

print(rupees(250000))`,
      walk: [
        [[0, 1, 2], "money.py holds one function that turns paise into rupees text."],
        [[4, 5], "main.py imports rupees from money, the file next to it."],
        [[7], "It prints ₹2,500.00."],
      ],
      realTitle: "one place for prompts",
      real: "An AI app keeps every prompt it sends in prompts.py. The chat screen, the summariser and the tests all import from it, so a wording change happens in one file.",
      realCode: `# prompts.py
SUMMARY = "Summarise these expenses in one sentence:"

# main.py
from prompts import SUMMARY

print(SUMMARY, "Tea 20.50, Bus 30.00")`,
      realNote: "When someone asks which prompt the app sends, the answer is in one file.",
      uses: ["A money.py with rupee helpers", "A settings.py with limits and file names", "A prompts.py for AI text"],
      slip: "You import the module, then call the function without the module name.",
      slipCode: `import money

print(rupees(2050))`,
      slipSee: "NameError: name 'rupees' is not defined",
      slipFix: "with import money, write money.rupees(2050). Or import the name itself: from money import rupees.",
      q: { ask: "What lets main.py write from money import rupees?", options: ["A money.py file in the same folder", "Installing money with pip", "A function called money"], right: 0, why: "Python looks for the module next to the file you run." },
      remember: "A file is a module: put shared code in it once, and import it where it's needed.",
      checks: { example: { files: { "money.py": "def rupees(paise):\n    return f\"₹{paise / 100:,.2f}\"\n" }, prints: "₹2,500.00" }, real: { files: { "prompts.py": "SUMMARY = \"Summarise these expenses in one sentence:\"\n" }, prints: "Summarise these expenses in one sentence: Tea 20.50, Bus 30.00" }, slip: { files: { "money.py": "def rupees(paise):\n    return f\"₹{paise / 100:,.2f}\"\n" }, error: "NameError: name 'rupees' is not defined" } },
    },
    {
      short: "Packages",
      head: "A package is a folder of modules",
      concept: [
        "When a project has many modules, group them in a folder. A folder of modules is a package. Add an empty file called __init__.py inside it to mark it as one.",
        "Import from a package with a dot between folder and file: from tracker.money import rupees means the money.py file inside the tracker folder. Packages you install with pip, such as requests or fastapi, are built the same way.",
      ],
      why: "Twenty files side by side in one folder are hard to find your way around.",
      whyCode: `money.py
storage.py
report.py
budget.py
prompts.py
main.py
test_money.py
# ...and more every week`,
      example: `# The folders on disk:
# tracker/__init__.py   (empty)
# tracker/money.py
# main.py

from tracker.money import rupees

print(rupees(2050))`,
      walk: [
        [[1, 2], "The tracker folder is a package: it has an __init__.py and a money.py inside."],
        [[3], "main.py sits outside the folder, at the top of the project."],
        [[5], "tracker.money means the money module inside the tracker package."],
        [[7], "It prints ₹20.50."],
      ],
      realTitle: "the layout of a real API",
      real: "A FastAPI project keeps its code in a package called app, with one module for routes, one for the database and one for settings. You'll build exactly this in week 5.",
      realCode: `# app/__init__.py
# app/main.py       the routes
# app/database.py   talking to PostgreSQL
# app/settings.py   keys and limits
# tests/test_api.py

from app.settings import MAX_UPLOAD_MB`,
      realNote: "Anyone who opens the project can guess where the database code lives without reading it.",
      uses: ["Your tracker's code in one folder", "The FastAPI app in week 5", "Every library you install with pip"],
      slip: "You run main.py from inside the package folder.",
      slipCode: `cd tracker
python main.py`,
      slipSee: "ModuleNotFoundError: No module named 'tracker'",
      slipFix: "run from the project's top folder, the one that contains tracker. Python looks for packages next to the file you start.",
      q: { ask: "What does the dot in from tracker.money import rupees mean?", options: ["The money module inside the tracker folder", "A method called money", "A file called tracker.money.py"], right: 0, why: "Dots follow folders down to a module." },
      remember: "A package is a folder with __init__.py; import from it as folder.module.",
    },
  ],
  restText: "Every Python project you open from now on, including FastAPI apps and AI libraries, is modules and packages put together this way.",
  later: [
    { name: "Installing packages with pip", why: "For code from outside the standard library, such as FastAPI.", when: "Lesson 20" },
    { name: "Splitting your tracker into modules", why: "Using this lesson on your own project.", when: "Lesson 14" },
  ],
  skip: [
    { name: "Relative imports (from . import x)", why: "Absolute imports are clearer while you learn." },
    { name: "__all__ and import *", why: "import * hides where names come from." },
    { name: "Publishing your own package", why: "Not needed until you share a library." },
  ],
  exercise: {
    kind: "code",
    title: "Use the shared money module",
    text: "money.py already has rupees(paise). This script pasted its own copy. Delete the copy, import rupees from money instead, and keep the output the same.",
    file: "main.py",
    files: { "money.py": "def rupees(paise):\n    \"\"\"Paise as rupees text, such as ₹2,500.00.\"\"\"\n    return f\"₹{paise / 100:,.2f}\"\n" },
    starter: `def rupees(paise):
    return f"₹{paise / 100:,.2f}"

expenses = [("Tea", 2050), ("Rent", 1500000)]
for name, paise in expenses:
    print(name, rupees(paise))
`,
    answer: `from money import rupees

expenses = [("Tea", 2050), ("Rent", 1500000)]
for name, paise in expenses:
    print(name, rupees(paise))
`,
    hints: ["Remove the three-line def rupees at the top.", "Add from money import rupees as the first line.", "The loop stays the same: rupees now comes from money.py."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Delete your own def rupees. The function should come from money.py.", test: "'def rupees' not in code" },
      { say: "Import rupees from the money module.", test: "'from money import rupees' in code or 'import money' in code" },
      { say: "It should still print Tea ₹20.50, then Rent ₹15,000.00.", test: "out.strip().splitlines() == ['Tea ₹20.50', 'Rent ₹15,000.00']" },
    ] }],
  },
  build: {
    title: "Give your tracker a money module",
    text: "Start splitting the tracker: the rupee helpers move to their own file.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c money-module\npython tracker.py",
    tasks: ["Create money.py with to_paise and rupees from lesson 7", "Import them in tracker.py and delete the old copies", "Run the tracker and check the output didn't change", "Commit, push, open a pull request and merge it"],
    proof: { label: "Paste the import lines at the top of tracker.py", help: "One or two lines are enough." },
  },
  check: [
    { ask: "Which line lets you call mean(...) on its own?", options: ["from statistics import mean", "import statistics", "import mean"], right: 0, why: "from ... import brings the name itself in." },
    { ask: "What marks a folder as a package?", options: ["An __init__.py file inside it", "A name in capital letters", "A setup.py next to it"], right: 0, why: "__init__.py tells Python the folder is a package." },
  ],
  explain: "Your tracker now has money.py. How does tracker.py find it, and why is it better than keeping the functions in one file?",
  practice: [
    { ask: "import math, then which call works?", options: ["math.sqrt(16)", "sqrt(16)", "math(sqrt, 16)"], right: 0, why: "The module name stays in front." },
    { ask: "What is the module name of the file money.py?", options: ["money", "money.py", "Money"], right: 0, why: "It's the file name without .py." },
    { ask: "You get ModuleNotFoundError: No module named 'tracker'. What should you check first?", options: ["That you ran Python from the folder that contains tracker", "That tracker.py has a main function", "That you used from instead of import"], right: 0, why: "Python looks for packages next to the file you start." },
  ],
};
