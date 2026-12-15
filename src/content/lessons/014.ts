import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 14,
  title: "Refactoring one long script into modules",
  skill: "Refactoring",
  topics: [
    {
      short: "Code that changes together",
      head: "Group code by what it's about",
      concept: [
        "Refactoring means changing how code is arranged without changing what it does. The aim is that the next change is easy.",
        "Look for code that changes together. Everything about money (paise, rupees, rounding) changes together; everything about reading input changes together. Those become one module each: money.py, storage.py, report.py.",
      ],
      why: "In one 300-line file, a change to how amounts print means searching the whole file.",
      whyCode: `# tracker.py, 300 lines:
# - asking for input
# - converting rupees to paise
# - grouping by category
# - printing a report
# - more converting rupees to paise, copied`,
      example: `# Before: one file, mixed together
def to_paise(text):
    return round(float(text) * 100)

def rupees(paise):
    return f"₹{paise / 100:,.2f}"

def summarize(expenses):
    totals = {}
    for name, paise, category in expenses:
        totals[category] = totals.get(category, 0) + paise
    return totals

print(rupees(summarize([("Tea", to_paise("20.50"), "food")])["food"]))`,
      walk: [
        [[1, 2, 4, 5], "to_paise and rupees are about money. They go to money.py."],
        [[7, 8, 9, 10, 11], "summarize is about totals. It goes to report.py."],
        [[13], "The main lines stay in tracker.py and import the rest. It prints ₹20.50."],
      ],
      realTitle: "an AI app's layout",
      real: "A document assistant splits into ingest.py (reading files), search.py (finding passages), prompts.py and api.py. When search gets better, only search.py changes.",
      realCode: `# ingest.py   read PDFs into text chunks
# search.py   find the chunks for a question
# prompts.py  the text sent to the model
# api.py      the FastAPI routes
# Each file can be tested on its own.`,
      realNote: "You'll build this layout in weeks 12 to 14.",
      uses: ["Splitting your tracker", "Moving prompts out of route code", "Pulling settings into one file"],
      slip: "Two modules import each other.",
      slipCode: `# money.py
from report import summarize

# report.py
from money import rupees`,
      slipSee: "ImportError: cannot import name 'summarize' from partially initialized module 'report'",
      slipFix: "imports should go one way. money.py needs nothing from report, so remove that import. The low-level module, money, imports nothing from the higher ones.",
      q: { ask: "What does refactoring change?", options: ["How the code is arranged, not what it does", "What the program prints", "Which features it has"], right: 0, why: "Behaviour stays the same." },
      remember: "Group code that changes together; imports go one way.",
      checks: { example: { prints: "₹20.50" } },
    },
    {
      short: "Move one piece at a time",
      head: "Move one function, run, then move the next",
      concept: [
        "Don't move everything at once. Move one function to its new file, add the import where it's used, delete the old copy, and run the program. If it still works, commit.",
        "When something breaks after a small move, you know exactly which move did it. After a big move, the error could come from anywhere.",
      ],
      why: "Moving ten functions then running gives you ten possible causes for one error.",
      whyCode: `# moved everything, then:
python tracker.py
NameError: name 'to_paise' is not defined
# which of the ten moves forgot an import?`,
      example: `# money.py: rupees has moved here
def rupees(paise):
    return f"₹{paise / 100:,.2f}"

# tracker.py: imports it, old copy deleted
from money import rupees

print(rupees(2050))`,
      walk: [
        [[1, 2], "Step 1: rupees is copied into money.py."],
        [[5], "Step 2: tracker.py imports it."],
        [[4], "Step 3: the old def rupees in tracker.py is deleted."],
        [[7], "Step 4: run. It prints ₹20.50, so commit, and move the next function."],
      ],
      realTitle: "a pull request a reviewer can follow",
      real: "Teams split refactors into small commits: one per moved piece. A reviewer can check each one quickly, and if one breaks production it can be undone on its own.",
      realCode: `git log --oneline
a41f2 Move summarize to report.py
93bc0 Move to_paise to money.py
7e1d4 Move rupees to money.py`,
      realNote: "Each commit message says exactly one move.",
      uses: ["Splitting your tracker this week", "Renaming a function used in many files", "Moving prompts into prompts.py"],
      slip: "You move a function but forget the import.",
      slipCode: `# rupees moved to money.py, no import added
print(rupees(2050))`,
      slipSee: "NameError: name 'rupees' is not defined",
      slipFix: "add from money import rupees at the top. Run after every single move, and this shows up at once.",
      q: { ask: "After moving one function, what's next?", options: ["Run the program, then commit", "Move the next function", "Write the README"], right: 0, why: "Each small move is checked on its own." },
      remember: "Move, import, delete, run, commit. Then the next one.",
      checks: { example: { files: { "money.py": "def rupees(paise):\n    return f\"₹{paise / 100:,.2f}\"\n" }, prints: "₹20.50" }, slip: { error: "NameError: name 'rupees' is not defined" } },
    },
    {
      short: "Run after every move",
      head: "Check the output stays exactly the same",
      concept: [
        "A refactor is correct when the program does exactly what it did before. Save the output before you start, then compare after each move.",
        "python tracker.py > before.txt saves what the program prints. After a move, save to after.txt and run diff before.txt after.txt. No output from diff means nothing changed.",
      ],
      why: "Checking by eye misses a lost row or a rounding change.",
      whyCode: `food: ₹140.50
travel: ₹280.00
# after the refactor:
food: ₹140.50
travel: ₹280.0     <- easy to miss`,
      example: `python tracker.py > before.txt
# move rupees to money.py
python tracker.py > after.txt
diff before.txt after.txt
# no output: identical`,
      walk: [
        [[0], "Save what the program prints before you change anything."],
        [[1], "Make one move."],
        [[2], "Save the new output."],
        [[3, 4], "diff prints nothing when the files match. Any line it prints is a change to look at."],
      ],
      realTitle: "golden files for AI prompts",
      real: "Teams keep the exact prompts their app builds for a few sample inputs. After a refactor, the tests compare new prompts with the saved ones, so a moved function can't quietly change what the model is sent.",
      realCode: `def test_prompt_unchanged():
    expected = open("golden/summary.txt").read()
    assert build_prompt(SAMPLE) == expected`,
      realNote: "The saved file is called a golden file. You'll write tests like this in lesson 17.",
      uses: ["Every move in this week's refactor", "Checking a library upgrade changed nothing", "Comparing two versions of a report"],
      slip: "You compare after making several changes, including a real fix.",
      slipCode: `diff before.txt after.txt
2c2
< travel: ₹28.00
---
> travel: ₹280.00`,
      slipSee: "> travel: ₹280.00",
      slipFix: "keep fixes and refactors in separate commits. Refactor first with no changes in output, then fix the bug as its own change.",
      q: { ask: "diff before.txt after.txt prints nothing. What does that mean?", options: ["The output didn't change", "diff failed", "The files are empty"], right: 0, why: "diff only prints the differences." },
      remember: "Save the output first; after every move, diff must print nothing.",
    },
  ],
  restText: "This closes week 3: your tracker is now several modules with classes and hints, and you can find bugs in it.",
  later: [
    { name: "Tests instead of diff", why: "pytest checks behaviour automatically after each change.", when: "Lesson 17" },
    { name: "Saving to a file", why: "Your tracker keeps its data between runs.", when: "Lesson 15" },
  ],
  skip: [
    { name: "Design patterns", why: "Good module boundaries matter more right now." },
    { name: "Automatic refactoring tools", why: "Learn the steps by hand first." },
    { name: "Packaging with pyproject.toml", why: "Not needed until you publish a package." },
  ],
  exercise: {
    kind: "order",
    title: "Move rupees safely",
    text: "Put the steps for moving rupees into money.py in a safe order.",
    items: [
      { code: "python tracker.py > before.txt", does: "Save the output before changing anything" },
      { code: "def rupees(paise): ...   # in money.py", does: "Copy the function into money.py" },
      { code: "from money import rupees   # in tracker.py", does: "Import it where it's used" },
      { code: "# delete def rupees from tracker.py", does: "Delete the old copy" },
      { code: "python tracker.py > after.txt && diff before.txt after.txt", does: "Run and compare: diff prints nothing" },
      { code: "git commit -am \"Move rupees to money.py\"", does: "Commit this one move" },
    ],
    shown: [3, 0, 5, 2, 4, 1],
    hints: ["Save the output first, before anything changes.", "The function has to exist in money.py before you import it.", "Commit last, after diff shows nothing."],
  },
  build: {
    title: "Your tracker in modules",
    text: "This completes week 3's goal: a modular tracker with classes, type hints and docstrings.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c modules\npython tracker.py > before.txt",
    tasks: ["Move the money helpers to money.py, then run and diff", "Move the Expense dataclass to models.py, then run and diff", "Move summarize and the report to report.py, then run and diff", "Keep only input and the main loop in tracker.py", "Commit after each move, then open one pull request and merge it"],
    proof: { label: "Paste git log --oneline for your branch", help: "One commit per move." },
  },
  check: [
    { ask: "Why move one function at a time?", options: ["If something breaks, you know which move did it", "Python can only import one function per file", "It makes the files smaller"], right: 0, why: "Small steps keep the cause obvious." },
    { ask: "money.py imports from report.py, and report.py imports from money.py. What happens?", options: ["An ImportError from a circular import", "Both load fine", "Python merges them"], right: 0, why: "Imports should go one way." },
  ],
  explain: "How is your tracker split now? For each file, say in one line what it's responsible for.",
  practice: [
    { ask: "What must stay the same during a refactor?", options: ["What the program does", "The file names", "The number of lines"], right: 0, why: "Only the arrangement changes." },
    { ask: "What does diff print when two files are the same?", options: ["Nothing", "Same", "0"], right: 0, why: "It only prints differences." },
    { ask: "Which module should import nothing from the others?", options: ["The lowest-level one, such as money.py", "The main script", "Whichever is longest"], right: 0, why: "Imports go one way, from high to low." },
  ],
};
