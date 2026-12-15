import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 12,
  title: "Type hints and docstrings",
  skill: "Type hints",
  topics: [
    {
      short: "Hints on arguments and returns",
      head: "A type hint says what a function takes and gives back",
      concept: [
        "def rupees(paise: int) -> str: says paise should be an int and the function returns a str. The colon after an argument starts its hint; the arrow before the final colon gives the return type.",
        "Python does not check hints when it runs. Your editor and tools such as mypy read them and warn you before you run anything. Hints are also documentation that can't go stale without someone noticing.",
      ],
      why: "Without hints, you read the whole function to learn whether it wants rupees, paise, a number or text.",
      whyCode: `def add(expenses, amount):
    # is amount in rupees or paise? a str or an int?
    expenses.append(amount)`,
      example: `def rupees(paise: int) -> str:
    return f"₹{paise / 100:,.2f}"

def total(amounts: list[int]) -> int:
    return sum(amounts)

print(rupees(total([2050, 3000])))`,
      walk: [
        [[0], "paise is an int, and rupees gives back a str."],
        [[1], "The body is the same as without hints."],
        [[3], "list[int] means a list whose items are ints."],
        [[6], "total gives 5050, and rupees turns it into ₹50.50."],
      ],
      realTitle: "the settings an AI call takes",
      real: "A function that calls a model takes a prompt, a model name and a limit on tokens. With hints, the editor shows exactly what to pass while you type the call.",
      realCode: `def ask(prompt: str, model: str = "small", max_tokens: int = 500) -> str:
    return f"[{model}, up to {max_tokens} tokens] {prompt}"

print(ask("Summarise my week", max_tokens=200))`,
      realNote: "A default goes after the hint: model: str = \"small\".",
      uses: ["Every function in your tracker", "FastAPI reads hints to check requests", "Pydantic reads hints to check data"],
      slip: "You expect Python to stop a wrong type.",
      slipCode: `def total(amounts: list[int]) -> int:
    return sum(amounts)

print(total(["20", "30"]))`,
      slipSee: "TypeError: unsupported operand type(s) for +: 'int' and 'str'",
      slipFix: "the hint didn't stop the call; sum failed inside. Run mypy, or watch your editor's warnings, to catch this before running. Convert text with int() where it comes in.",
      q: { ask: "In def f(x: int) -> str:, what does -> str say?", options: ["f returns a str", "x becomes a str", "f only runs on strings"], right: 0, why: "The arrow gives the return type." },
      remember: "Hints say what goes in and out; Python doesn't enforce them, your tools do.",
      checks: { example: { prints: "₹50.50" }, real: { prints: "[small, up to 200 tokens] Summarise my week" }, slip: { error: "TypeError: unsupported operand type(s) for +: 'int' and 'str'" } },
    },
    {
      short: "Optional values",
      head: "int | None means a value may be missing",
      concept: [
        "Some functions can't always give an answer. find_expense might find nothing. Write -> Expense | None: it returns an Expense, or None when there is none.",
        "Whoever calls it must handle None before using the result. Check with if result is None:. Older code writes the same thing as Optional[int] from the typing module.",
      ],
      why: "A function that sometimes returns None, without saying so, crashes later in a place far from the cause.",
      whyCode: `def find(expenses, name):
    for e in expenses:
        if e[0] == name:
            return e

find([], "Tea")[1]   # TypeError: 'NoneType' object is not subscriptable`,
      example: `def find_paise(expenses: dict[str, int], name: str) -> int | None:
    return expenses.get(name)

spent = {"Tea": 2050}
paise = find_paise(spent, "Bus")
if paise is None:
    print("No expense called Bus")
else:
    print(paise)`,
      walk: [
        [[0], "The hint says: an int, or None."],
        [[1], "get returns None when the key isn't there."],
        [[4], "Bus isn't in the dictionary, so paise is None."],
        [[5, 6], "The caller checks for None first, so it prints No expense called Bus."],
      ],
      realTitle: "a cached AI answer",
      real: "Calling a model costs money, so apps keep earlier answers. Looking one up may find nothing, and then the app calls the model.",
      realCode: `cache: dict[str, str] = {"What is RAG?": "Search, then answer."}

def cached(question: str) -> str | None:
    return cache.get(question)

for q in ["What is RAG?", "What is a token?"]:
    answer = cached(q)
    print(answer if answer is not None else "ask the model")`,
      realNote: "The hint warns every caller that the cache can miss.",
      uses: ["Finding a user that may not exist", "An optional note on an expense", "A setting that has no value yet"],
      slip: "You use the result without checking for None.",
      slipCode: `def find_paise(expenses: dict[str, int], name: str) -> int | None:
    return expenses.get(name)

print(find_paise({}, "Tea") + 100)`,
      slipSee: "TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'",
      slipFix: "check if paise is None: before doing maths with it, and decide what should happen then.",
      q: { ask: "What should you do with a value hinted int | None before adding to it?", options: ["Check whether it is None", "Convert it with str()", "Nothing, Python handles it"], right: 0, why: "None + 1 is a TypeError." },
      remember: "X | None means it may be missing; check is None before you use it.",
      checks: { example: { prints: "No expense called Bus" }, real: { prints: "Search, then answer.\nask the model" }, slip: { error: "TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'" } },
    },
    {
      short: "A one-line docstring",
      head: "A docstring says what a function is for",
      concept: [
        "A docstring is a string on the first line inside a function, in triple quotes. It says in one sentence what the function does, not how. help(rupees) and your editor show it.",
        "Hints say the types; the docstring says the meaning: is the amount in paise or rupees, what happens with a negative number. Keep it to one line unless something truly needs explaining.",
      ],
      why: "A # comment above a function isn't shown by help() or by your editor when you hover a call.",
      whyCode: `# turns paise into rupees text
def rupees(paise):
    return f"₹{paise / 100:,.2f}"

help(rupees)   # shows no description`,
      example: `def rupees(paise: int) -> str:
    """Paise as rupee text, such as ₹20.50."""
    return f"₹{paise / 100:,.2f}"

print(rupees.__doc__)
print(rupees(2050))`,
      walk: [
        [[1], "The docstring: one line in triple quotes, right after the def line."],
        [[4], "Python keeps it in __doc__. It prints Paise as rupee text, such as ₹20.50."],
        [[5], "The function works as before and prints ₹20.50."],
      ],
      realTitle: "a tool an AI model can call",
      real: "AI models can call your functions as tools. Libraries read the function's docstring and send it to the model, so the model knows when to use the tool.",
      realCode: `def spent_on(category: str) -> int:
    """Total paise spent on one category this month."""
    return {"food": 14050}.get(category, 0)

print(spent_on.__name__, "-", spent_on.__doc__)`,
      realNote: "A vague docstring here makes the model pick the wrong tool. Week 15 uses exactly this.",
      uses: ["Each function in money.py", "Tools for an AI model", "Functions in a shared package"],
      slip: "You put the docstring after the first line of code.",
      slipCode: `def rupees(paise):
    text = f"₹{paise / 100:,.2f}"
    """Paise as rupee text."""
    return text

print(rupees.__doc__)`,
      slipSee: "None",
      slipFix: "the docstring must be the first thing inside the function. Anywhere else it's just a string that does nothing.",
      q: { ask: "Where does a docstring go?", options: ["The first line inside the function", "Above the def line", "After the return"], right: 0, why: "Only there does Python store it as __doc__." },
      remember: "First line inside the function, triple quotes, one sentence on what it's for.",
      checks: { example: { prints: "Paise as rupee text, such as ₹20.50.\n₹20.50" }, real: { prints: "spent_on - Total paise spent on one category this month." }, slip: { prints: "None" } },
    },
  ],
  restText: "FastAPI and Pydantic, in weeks 5 and 6, read your hints and check every request against them. The hints you write now do real work there.",
  later: [
    { name: "Pydantic models", why: "Hints that are checked when data arrives.", when: "Lesson 23" },
    { name: "Tools for AI models", why: "Docstrings that a model reads.", when: "Week 15" },
  ],
  skip: [
    { name: "Generics, Protocol and TypeVar", why: "For library authors, not this course." },
    { name: "Strict mypy settings", why: "Start with hints on public functions." },
    { name: "Long docstring formats", why: "One clear line is enough for most functions." },
  ],
  exercise: {
    kind: "code",
    title: "Hint and document the tracker",
    text: "Add type hints and a one-line docstring to both functions. find_paise returns the amount, or None when the name isn't there. Then print Bus: not found instead of crashing.",
    file: "tracker.py",
    starter: `def rupees(paise):
    return f"₹{paise / 100:,.2f}"

def find_paise(expenses, name):
    return expenses.get(name)

spent = {"Tea": 2050}
for name in ["Tea", "Bus"]:
    print(f"{name}: {rupees(find_paise(spent, name))}")
`,
    answer: `def rupees(paise: int) -> str:
    """Paise as rupee text, such as ₹20.50."""
    return f"₹{paise / 100:,.2f}"

def find_paise(expenses: dict[str, int], name: str) -> int | None:
    """The paise spent on name, or None if there is no such expense."""
    return expenses.get(name)

spent = {"Tea": 2050}
for name in ["Tea", "Bus"]:
    paise = find_paise(spent, name)
    if paise is None:
        print(f"{name}: not found")
    else:
        print(f"{name}: {rupees(paise)}")
`,
    hints: ["rupees(paise: int) -> str and find_paise(expenses: dict[str, int], name: str) -> int | None.", "A docstring is a line in triple quotes right under each def.", "In the loop, store paise = find_paise(spent, name) and check if paise is None: first."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Give rupees a hint for paise and for its return: (paise: int) -> str.", test: "rupees.__annotations__ == {'paise': int, 'return': str}" },
      { say: "find_paise should return int | None, with hints on both arguments.", test: "set(find_paise.__annotations__) == {'expenses', 'name', 'return'} and find_paise.__annotations__['return'] == (int | None)" },
      { say: "Add a one-line docstring to both functions.", test: "bool(rupees.__doc__) and bool(find_paise.__doc__)" },
      { say: "It should print Tea: ₹20.50, then Bus: not found.", test: "out.strip().splitlines() == ['Tea: ₹20.50', 'Bus: not found']" },
    ] }],
  },
  build: {
    title: "Hints across your tracker",
    text: "Every function in the tracker gets hints and a docstring.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c hints\npip install mypy\nmypy tracker.py money.py",
    tasks: ["Add type hints to every function in tracker.py and money.py", "Give each function a one-line docstring", "Run mypy and fix what it reports", "Commit, push, open a pull request and merge it"],
    proof: { label: "Paste mypy's last line", help: "Success: no issues found, or what you fixed." },
  },
  check: [
    { ask: "You call total([\"1\"]) on def total(a: list[int]). What happens when it runs?", options: ["Python runs it; the hint isn't checked", "Python refuses to start", "The string is turned into an int"], right: 0, why: "Hints are read by tools, not enforced at run time." },
    { ask: "Which hint says a function may return nothing?", options: ["-> int | None", "-> int", "-> nothing"], right: 0, why: "None is the value for nothing." },
  ],
  explain: "Pick one function from your tracker. What do its hints and docstring tell someone who has never read the code?",
  practice: [
    { ask: "How do you write a hint for a list of strings?", options: ["list[str]", "[str]", "list(str)"], right: 0, why: "Square brackets give the item type." },
    { ask: "Where does help(f) get its text?", options: ["f's docstring", "The comment above f", "The file name"], right: 0, why: "help reads __doc__." },
    { ask: "result is hinted str | None. What's the safe check?", options: ["if result is None:", "if result == \"\":", "if type(result) == str():"], right: 0, why: "is None checks for the missing case." },
  ],
};
