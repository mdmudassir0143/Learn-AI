import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 8,
  title: "Comprehensions and sorting",
  skill: "Comprehensions and sorting",
  topics: [
    {
      short: "List comprehensions",
      head: "A list comprehension builds a new list in one line",
      concept: [
        "A list comprehension builds a new list from another one: [expression for item in items]. Read it as: for each item, put expression into the new list.",
        "Add if at the end to keep only some items: [a for a in amounts if a > 10000]. The original list doesn't change.",
      ],
      why: "Building a list with a loop takes three lines for one simple idea.",
      whyCode: `rupees = []
for paise in [2050, 3000]:
    rupees.append(paise / 100)`,
      example: `amounts = [2050, 3000, 12000, 800]
big = [a for a in amounts if a >= 3000]
labels = [f"₹{a / 100:.2f}" for a in big]
print(big)
print(labels)`,
      walk: [
        [[0], "Four amounts in paise."],
        [[1], "Keep only the amounts of 3000 or more: [3000, 12000]."],
        [[2], "Turn each of those into text: ['₹30.00', '₹120.00']."],
        [[3, 4], "Both new lists are printed. amounts still has all four."],
      ],
      realTitle: "preparing data for an AI model",
      real: "Before sending records to an AI model, an app keeps only what the model needs. Here only the open support tickets are sent, and only their text.",
      realCode: `tickets = [
    {"id": 1, "status": "open", "text": "Refund not received"},
    {"id": 2, "status": "closed", "text": "Card blocked"},
    {"id": 3, "status": "open", "text": "App crashes on login"},
]

open_texts = [t["text"] for t in tickets if t["status"] == "open"]
print(open_texts)`,
      realNote: "Sending less text to an AI model costs less, and leaves the model less to get confused by.",
      uses: ["Getting every email address from a list of users", "Turning prices into text for a screen", "Removing empty lines from a file"],
      slip: "You put the if in the wrong place.",
      slipCode: `amounts = [2050, 3000]
big = [a if a >= 3000 for a in amounts]`,
      slipSee: "SyntaxError: expected 'else' after 'if' expression",
      slipFix: "a filter goes at the end: [a for a in amounts if a >= 3000].",
      q: { ask: "What is [n * 2 for n in [1, 2, 3]]?", options: ["[2, 4, 6]", "[1, 2, 3, 1, 2, 3]", "6"], right: 0, why: "Each item is doubled." },
      remember: "[result for item in items if test]. The filter goes last.",
      link: { name: "\"List Comprehensions\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions", time: "4 minutes" },
      checks: { example: { prints: "[3000, 12000]\n['₹30.00', '₹120.00']" }, real: { prints: "['Refund not received', 'App crashes on login']" }, slip: { error: "SyntaxError: expected 'else' after 'if' expression" } },
    },
    {
      short: "sorted with a key",
      head: "sorted puts a list in order, and key says what to compare",
      concept: [
        "sorted(items) gives a new list in order, smallest first. Add reverse=True for the biggest first. items.sort() puts the list itself in order and gives back None.",
        "To sort tuples or dictionaries by one part, pass a key: a function that picks the part to compare. key=lambda e: e[1] compares by item 1. lambda writes a small function in one line, so lambda e: e[1] does the same as def f(e): return e[1].",
      ],
      why: "Tuples are compared by their first part, so expenses get sorted by name instead of by amount.",
      whyCode: `expenses = [("Tea", 2050), ("Bus", 3000), ("Lunch", 12000)]
print(sorted(expenses))   # Bus, Lunch, Tea: sorted by name, not amount`,
      example: `expenses = [("Tea", 2050), ("Lunch", 12000), ("Bus", 3000)]
by_amount = sorted(expenses, key=lambda e: e[1], reverse=True)
print(by_amount[0])
print(by_amount[:2])`,
      walk: [
        [[0], "Three expenses in no particular order."],
        [[1], "key picks the amount from each tuple, and reverse=True puts the biggest first."],
        [[2], "The biggest expense: ('Lunch', 12000)."],
        [[3], "A slice gives the two biggest."],
      ],
      realTitle: "ranking products",
      real: "A shop lists products with the best rating first. When two ratings are equal, the cheaper one comes first.",
      realCode: `products = [
    {"name": "Kettle", "rating": 4.5, "price": 1800},
    {"name": "Toaster", "rating": 4.7, "price": 2500},
    {"name": "Mixer", "rating": 4.5, "price": 1500},
]

ranked = sorted(products, key=lambda p: (-p["rating"], p["price"]))
print([p["name"] for p in ranked])`,
      realNote: "The key returns a tuple. Python compares the first parts, and looks at the second parts only when the first are equal. The minus sign puts high ratings first.",
      uses: ["Showing the newest messages first", "Ranking documents by how well they match a question", "Finding the biggest expenses"],
      slip: "You store what .sort() gives back.",
      slipCode: `amounts = [3000, 2050]
amounts = amounts.sort()
print(amounts)`,
      slipSee: "None",
      slipFix: "either write amounts.sort() on its own line, or write amounts = sorted(amounts).",
      q: { ask: "Which gives the expenses with the biggest amount first?", options: ["sorted(expenses, key=lambda e: e[1], reverse=True)", "sorted(expenses)", "sorted(expenses, reverse=True)"], right: 0, why: "key compares the amounts, and reverse puts the biggest first." },
      remember: "sorted gives a new list. key says what to compare, and reverse=True puts the biggest first.",
      link: { name: "\"Key Functions\" in Python's sorting guide", url: "https://docs.python.org/3/howto/sorting.html#key-functions", time: "3 minutes" },
      checks: { example: { prints: "('Lunch', 12000)\n[('Lunch', 12000), ('Bus', 3000)]" }, real: { prints: "['Toaster', 'Mixer', 'Kettle']" }, slip: { prints: "None" } },
    },
    {
      short: "When a loop is clearer",
      head: "Use a plain loop when the work has more than one step",
      concept: [
        "A comprehension is good for one simple step: change each item, or keep some of them. When each item needs several steps, an if with more than one line, or a message printed along the way, a plain for loop is easier to read and to fix.",
        "A good test: if you can't read the comprehension aloud as one sentence, write a loop.",
      ],
      why: "A clever one-liner is hard to fix, because there is nowhere to add a print and look inside.",
      whyCode: `report = [f"{n}: {'over' if s > b else 'ok'}" for n, s, b in rows if b > 0 and n != "rent"]`,
      example: `rows = [("food", 5200, 5000), ("travel", 2000, 3000)]
for name, spent, budget in rows:
    if spent > budget:
        over = spent - budget
        print(f"{name}: over by {over}")
    else:
        print(f"{name}: ok")`,
      walk: [
        [[0], "Each row is a category, what was spent and the budget."],
        [[1], "Each tuple is unpacked into three names."],
        [[2, 3, 4], "food is over its budget, so the difference is worked out and printed: food: over by 200."],
        [[5, 6], "travel is within its budget: travel: ok."],
      ],
      realTitle: "handling payments one by one",
      real: "When any item might be bad, a loop can report each problem and carry on with the rest.",
      realCode: `payments = ["120", "abc", "300"]
total = 0
for text in payments:
    if not text.isdigit():
        print("Skipping bad amount:", text)
    else:
        total = total + int(text)
print("Total:", total)`,
      realNote: "isdigit() is True when text contains only digits. A comprehension could skip the bad amount, but it couldn't say so as it went.",
      uses: ["Retrying failed calls to an AI model", "Logging each step of a data import", "Stopping as soon as you find what you need"],
      slip: "You squeeze an if and else into a comprehension, in the wrong order.",
      slipCode: `amounts = [5200, 2000]
labels = ["over" for a in amounts if a > 5000 else "ok"]`,
      slipSee: "SyntaxError: invalid syntax",
      slipFix: "write a loop. If you keep the comprehension, if and else go before for: [\"over\" if a > 5000 else \"ok\" for a in amounts].",
      q: { ask: "When is a for loop better than a comprehension?", options: ["When each item needs several steps or a message", "When you double every number", "When you keep only some items"], right: 0, why: "Comprehensions suit one simple step." },
      remember: "Comprehensions for one simple step. Loops for everything else.",
      checks: { example: { prints: "food: over by 200\ntravel: ok" }, real: { prints: "Skipping bad amount: abc\nTotal: 420" }, slip: { error: "SyntaxError: invalid syntax" } },
    },
  ],
  restText: "Python also has dictionary and set comprehensions. You'll recognise them in other people's code, and list comprehensions are all you need now.",
  later: [
    { name: "Grouping", why: "For adding up expenses per category.", when: "Lesson 9" },
  ],
  skip: [
    { name: "Generator expressions", why: "They save memory on huge data. They're on this week's skip list." },
    { name: "Comprehensions with two for parts", why: "Hard to read. Write two loops instead." },
    { name: "map and filter", why: "An older style. Comprehensions do the same and read better." },
  ],
  exercise: {
    kind: "code",
    title: "Find your biggest expenses",
    text: "Build big_names with a list comprehension: the names of expenses of ₹100 (10000 paise) or more. Then print the three biggest expenses, biggest first, one per line, like Rent: ₹15000.00.",
    file: "biggest.py",
    starter: `expenses = [("Tea", 2050), ("Rent", 1500000), ("Lunch", 12000), ("Bus", 3000), ("Phone", 49900)]

# 1. In one line: the names of expenses of 10000 paise or more
big_names = []
print(big_names)

# 2. The three biggest expenses, biggest first
`,
    answer: `expenses = [("Tea", 2050), ("Rent", 1500000), ("Lunch", 12000), ("Bus", 3000), ("Phone", 49900)]

big_names = [name for name, paise in expenses if paise >= 10000]
print(big_names)

top = sorted(expenses, key=lambda e: e[1], reverse=True)[:3]
for name, paise in top:
    print(f"{name}: ₹{paise / 100:.2f}")
`,
    hints: ["[name for name, paise in expenses if paise >= 10000]", "sorted(expenses, key=lambda e: e[1], reverse=True) puts the biggest first, and [:3] keeps three.", "Loop over those three and print each with f\"{name}: ₹{paise / 100:.2f}\"."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "big_names should be ['Rent', 'Lunch', 'Phone']: the expenses of 10000 paise or more, in their original order.", test: "big_names == ['Rent', 'Lunch', 'Phone']" },
      { say: "Build big_names in one line, with a list comprehension.", test: "'for' in code.split('big_names =')[1].splitlines()[0]" },
      { say: "After the list, print the three biggest, biggest first: Rent: ₹15000.00, then Phone: ₹499.00, then Lunch: ₹120.00.", test: "out.strip().splitlines()[1:] == ['Rent: ₹15000.00', 'Phone: ₹499.00', 'Lunch: ₹120.00']" },
    ] }],
  },
  build: {
    title: "Show your biggest expenses",
    text: "Add two views to your tracker that help you see where your money goes.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c biggest\npython tracker.py",
    tasks: ["Print the three biggest expenses, biggest first", "Ask for an amount, and print the names of expenses above it", "Use a comprehension where it reads as one sentence, and a loop everywhere else", "Commit, push, open a pull request and merge it"],
  },
  check: [
    { ask: "What does sorted([3, 1, 2]) give?", options: ["[1, 2, 3]", "[3, 2, 1]", "None"], right: 0, why: "sorted gives a new list, smallest first." },
    { ask: "words is a list of text. Which words does [w for w in words if w] keep?", options: ["The ones that aren't empty", "Only the first word", "All of them, twice"], right: 0, why: "Empty text counts as false, so it is left out." },
  ],
  explain: "Where did you use a comprehension in your tracker, and where a loop? Why each one?",
  practice: [
    { ask: "What does amounts.sort() give back?", options: ["None", "The sorted list", "A copy"], right: 0, why: "sort changes the list itself and returns None." },
    { ask: "What is [x for x in [1, 5, 9] if x > 3]?", options: ["[5, 9]", "[1]", "[True, True]"], right: 0, why: "Only items that pass the if are kept." },
    { ask: "What does lambda e: e[1] do?", options: ["Returns item 1 of whatever it is given", "Sorts a list", "Deletes item 1"], right: 0, why: "It is a one-line function, used here as a sort key." },
  ],
};
