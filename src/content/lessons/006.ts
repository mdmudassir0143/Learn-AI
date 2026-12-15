import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 6,
  title: "Dictionaries and sets",
  skill: "Dictionaries and sets",
  topics: [
    {
      short: "Look up by key",
      head: "A dictionary finds a value by its key",
      concept: [
        "A dictionary stores values under keys: {\"food\": 5000, \"travel\": 3000}. You find a value by its key, budgets[\"food\"], instead of by its position.",
        "budgets[\"food\"] = 6000 changes a value, or adds the key if it is new. When a key might be missing, budgets.get(\"rent\", 0) gives 0 instead of stopping with an error.",
      ],
      why: "In a list you must remember which position means what, and nothing warns you when you mix them up.",
      whyCode: `budget = [5000, 3000, 2000]
print(budget[1])   # is position 1 food or travel? You have to remember`,
      example: `budgets = {"food": 5000, "travel": 3000}
print(budgets["food"])
budgets["food"] = 6000
budgets["rent"] = 20000
print(budgets.get("fun", 0))
print(budgets)`,
      walk: [
        [[0], "A dictionary with two keys, food and travel, each with an amount in paise."],
        [[1], "Looking up the key food gives 5000."],
        [[2], "food already exists, so its value changes to 6000."],
        [[3], "rent is a new key, so it is added."],
        [[4], "There is no key fun, so get gives the default you passed: 0."],
        [[5], "It prints {'food': 6000, 'travel': 3000, 'rent': 20000}."],
      ],
      realTitle: "a user's settings",
      real: "An app keeps each user's settings in a dictionary. Anything the user never chose falls back to a default.",
      realCode: `settings = {"theme": "dark", "language": "hi"}

theme = settings.get("theme", "light")
font_size = settings.get("font_size", 16)
print(theme, font_size)`,
      realNote: "The user chose a dark theme, so that is used. They never chose a font size, so 16 is used. Options you leave out of a call to an AI model work the same way.",
      uses: ["The JSON data sent to and from an API", "Counting how often each word appears", "Finding a product by its ID"],
      slip: "You look up a key that isn't there.",
      slipCode: `budgets = {"food": 5000}
print(budgets["shopping"])`,
      slipSee: "KeyError: 'shopping'",
      slipFix: "use budgets.get(\"shopping\", 0), or check first with if \"shopping\" in budgets:.",
      q: { ask: "budgets = {\"food\": 5000}. What does budgets.get(\"rent\", 0) give?", options: ["0", "5000", "An error"], right: 0, why: "rent isn't a key, so get gives the default." },
      remember: "Look up with d[key], and use d.get(key, default) when the key might be missing.",
      link: { name: "\"Dictionaries\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/datastructures.html#dictionaries", time: "3 minutes" },
      checks: { example: { prints: "5000\n0\n{'food': 6000, 'travel': 3000, 'rent': 20000}" }, real: { prints: "dark 16" }, slip: { error: "KeyError: 'shopping'" } },
    },
    {
      short: "Loop over items()",
      head: "items() gives you each key and its value together",
      concept: [
        "A for loop over a dictionary gives you only its keys. items() gives each key with its value, so for name, value in d.items(): gets both at once.",
        "A dictionary keeps its keys in the order they were added, so a report prints in a predictable order.",
      ],
      why: "Looping over keys and looking each one up again repeats the dictionary's name and is easy to get wrong.",
      whyCode: `budgets = {"food": 5000, "travel": 3000}
for category in budgets:
    print(category, budgets[category])`,
      example: `spent = {"food": 4200, "travel": 3500}
budgets = {"food": 5000, "travel": 3000}
for category, limit in budgets.items():
    left = limit - spent[category]
    print(f"{category}: {left} left")`,
      walk: [
        [[0, 1], "Two dictionaries with the same keys: what was spent and what the budget is."],
        [[2], "The first round gives category \"food\" and limit 5000."],
        [[3], "5000 minus the 4200 spent on food is 800."],
        [[4], "It prints food: 800 left. The next round prints travel: -500 left, because travel went over its budget."],
      ],
      realTitle: "checking the headers of a web request",
      real: "When a request to an API fails, developers print the headers it sent. The secret key must be hidden before anything is printed.",
      realCode: `headers = {"Content-Type": "application/json", "Authorization": "Bearer abc123"}

for name, value in headers.items():
    if name == "Authorization":
        value = "hidden"
    print(f"{name}: {value}")`,
      realNote: "Printing every header helps you find why a request failed, but keys must never end up in logs or on screen.",
      uses: ["Printing a report from totals per category", "Writing settings into a config file", "Checking every field of a form"],
      slip: "You loop over the dictionary itself and expect pairs.",
      slipCode: `spent = {"food": 4200}
for category, amount in spent:
    print(category, amount)`,
      slipSee: "ValueError: too many values to unpack (expected 2)",
      slipFix: "add .items(): for category, amount in spent.items():. Without it, each round gives only the key, the text \"food\", and Python tries to split its four letters into two names.",
      q: { ask: "What does each round of for k, v in d.items() give you?", options: ["A key and its value", "Only the keys", "Only the values"], right: 0, why: "items() gives pairs of key and value." },
      remember: "Use .items() to loop over keys and values together.",
      checks: { example: { prints: "food: 800 left\ntravel: -500 left" }, real: { prints: "Content-Type: application/json\nAuthorization: hidden" }, slip: { error: "ValueError: too many values to unpack (expected 2)" } },
    },
    {
      short: "Remove duplicates",
      head: "A set keeps each value only once",
      concept: [
        "A set holds each value once, inside curly brackets: {\"food\", \"travel\"}. Adding a value that is already there changes nothing.",
        "set(items) turns a list into a set, which removes the duplicates. A set has no positions, so you can't write s[0]. Checking whether a value is in a set is very fast, even with millions of values.",
      ],
      why: "A list keeps every copy, so it can't directly answer which different values there are.",
      whyCode: `categories = ["food", "travel", "food", "food"]
print(categories)   # food three times, when you only wanted to know which were used`,
      example: `categories = ["food", "travel", "food", "rent"]
used = set(categories)
print(len(used))
print("rent" in used)
print(sorted(used))`,
      walk: [
        [[0], "food appears twice in the list."],
        [[1], "The set keeps each category once: food, travel and rent."],
        [[2], "So len gives 3."],
        [[3], "in checks whether rent is in the set: True."],
        [[4], "A set has no fixed order. sorted gives a list from A to Z for printing: ['food', 'rent', 'travel']."],
      ],
      realTitle: "stopping a double payment",
      real: "Networks sometimes deliver the same request twice. A payment service remembers the IDs it has already paid, so a repeated request is ignored.",
      realCode: `done = set()
requests = ["pay-101", "pay-102", "pay-101"]

for request in requests:
    if request in done:
        print("Already paid:", request)
    else:
        done.add(request)
        print("Paying:", request)`,
      realNote: "add puts a value into a set. Without this check, the customer would pay twice for pay-101.",
      uses: ["Finding which users visited today", "Removing repeated documents before sending them to an AI model", "Checking whether an email is already registered"],
      slip: "You write {} for an empty set.",
      slipCode: `seen = {}
seen.add("food")`,
      slipSee: "AttributeError: 'dict' object has no attribute 'add'",
      slipFix: "{} is an empty dictionary. Write seen = set().",
      q: { ask: "What is len(set([1, 1, 2]))?", options: ["2", "3", "1"], right: 0, why: "The set keeps 1 and 2, once each." },
      remember: "A set keeps each value once. Make an empty one with set().",
      link: { name: "\"Sets\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/datastructures.html#sets", time: "2 minutes" },
      checks: { example: { prints: "3\nTrue\n['food', 'rent', 'travel']" }, real: { prints: "Paying: pay-101\nPaying: pay-102\nAlready paid: pay-101" }, slip: { error: "AttributeError: 'dict' object has no attribute 'add'" } },
    },
  ],
  restText: "Dictionaries and sets have more methods, and you can put dictionaries inside lists. You'll do that when you save data as JSON.",
  later: [
    { name: "Grouping with a dictionary", why: "For adding up spending per category.", when: "Lesson 9" },
    { name: "JSON", why: "For saving dictionaries to a file.", when: "Lesson 15" },
  ],
  skip: [
    { name: "defaultdict and Counter", why: "Handy shortcuts. get() does the same job and is easier to read at first." },
    { name: "Set maths such as union and intersection", why: "Rarely needed in an expense tracker." },
    { name: "frozenset", why: "A set that can't change. You won't need it." },
  ],
  exercise: {
    kind: "code",
    title: "Check a budget",
    text: "budgets holds a budget in paise for some categories. The person types a category and an amount in paise. If the category has a budget, print what is left, like food: 1500 left. If it has none, print No budget for shopping.",
    file: "budget.py",
    starter: `budgets = {"food": 5000, "travel": 3000}

category = input("Category: ").strip()
paise = int(input("Paise: "))

# Print what is left, or say there is no budget
`,
    answer: `budgets = {"food": 5000, "travel": 3000}

category = input("Category: ").strip()
paise = int(input("Paise: "))

if category in budgets:
    left = budgets[category] - paise
    print(f"{category}: {left} left")
else:
    print(f"No budget for {category}")
`,
    hints: ["if category in budgets: checks whether the key exists.", "budgets[category] gives that category's budget. Subtract paise from it.", "Use else: for the message when there is no budget."],
    mode: "script",
    runLabel: "Run program",
    runs: [
      { inputs: ["food", "3500"], checks: [{ say: "For food and 3500, the last line should be food: 1500 left.", test: "out.strip().splitlines()[-1] == 'food: 1500 left'" }] },
      { inputs: ["shopping", "900"], checks: [{ say: "For shopping, print No budget for shopping instead of stopping with an error.", test: "out.strip().splitlines()[-1] == 'No budget for shopping'" }] },
      { inputs: ["travel", "4000"], checks: [{ say: "For travel and 4000, the last line should be travel: -1000 left.", test: "out.strip().splitlines()[-1] == 'travel: -1000 left'" }] },
    ],
  },
  build: {
    title: "Sort your expenses into categories",
    text: "Give each expense a category, so next week's summary can add them up.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c categories\npython tracker.py",
    tasks: ["Ask for a category with each expense, and store (name, paise, category)", "Keep a dictionary of monthly budgets for two or three categories", "At the end, print the categories you used, each once", "Print a warning when an expense's category has no budget", "Commit, push, open a pull request and merge it"],
    proof: { label: "Paste what your tracker printed", help: "A few expenses and the list of categories are enough." },
  },
  check: [
    { ask: "How do you add the key \"rent\" with the value 20000 to budgets?", options: ["budgets[\"rent\"] = 20000", "budgets.add(\"rent\", 20000)", "budgets.append(20000)"], right: 0, why: "Assigning to a new key adds it." },
    { ask: "Which removes the duplicates from a list called tags?", options: ["set(tags)", "tags.items()", "tags[0]"], right: 0, why: "A set keeps each value once." },
  ],
  explain: "Where does your tracker use a dictionary, and where a set? Why that one in each place?",
  practice: [
    { ask: "d = {\"a\": 1}. What does d[\"b\"] do?", options: ["Stops with KeyError", "Gives None", "Gives 0"], right: 0, why: "Square brackets need the key to exist. Use get for a default." },
    { ask: "What does for k in d: give you each round?", options: ["A key", "A value", "A key and a value"], right: 0, why: "Use d.items() to get both." },
    { ask: "How do you make an empty set?", options: ["set()", "{}", "[]"], right: 0, why: "{} is an empty dictionary." },
  ],
};
