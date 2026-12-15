import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 5,
  title: "Lists, tuples and looping",
  skill: "Lists and loops",
  topics: [
    {
      short: "A list or a tuple",
      head: "A list holds many values, and a tuple holds one fixed record",
      concept: [
        "A list holds several values in order, inside square brackets: [2050, 3000, 12000]. You can add, remove and change its items while the program runs.",
        "A tuple is written with round brackets: (\"Tea\", 2050). Once it is made, it can't change. Use a tuple for one record whose parts belong together, such as a name and an amount. Use a list for a collection that grows, such as all the expenses.",
      ],
      why: "One variable for each value stops working the moment there is one more value.",
      whyCode: `amount1 = 2050
amount2 = 3000
amount3 = 12000
total = amount1 + amount2 + amount3   # a fourth expense means editing this line`,
      example: `expenses = [("Tea", 2050), ("Bus", 3000)]
first = expenses[0]
name, paise = first
print(name, paise)
print(len(expenses))`,
      walk: [
        [[0], "A list with two items. Each item is a tuple of a name and an amount in paise."],
        [[1], "Positions start at 0, so expenses[0] is the first tuple: (\"Tea\", 2050)."],
        [[2], "Two names on the left take the tuple's two parts: name is \"Tea\" and paise is 2050. This is called unpacking."],
        [[3, 4], "It prints Tea 2050, then 2, because len counts the items in the list."],
      ],
      realTitle: "the items in an order",
      real: "A grocery order holds several items. Each item is a product and a quantity, which must never get mixed up with another item's.",
      realCode: `order = [("Rice 5kg", 1), ("Dal 1kg", 2)]
order.append(("Oil 1L", 1))

for product, quantity in order:
    print(f"{quantity} x {product}")
print("Items:", len(order))`,
      realNote: "The list grows as the customer adds things. Each tuple stays fixed, and the for loop unpacks it into product and quantity.",
      uses: ["The messages in a conversation with an AI model", "A latitude and longitude pair on a map", "The rows read from a spreadsheet"],
      slip: "You try to change a tuple.",
      slipCode: `item = ("Tea", 2050)
item[1] = 2500`,
      slipSee: "TypeError: 'tuple' object does not support item assignment",
      slipFix: "make a new tuple: item = (\"Tea\", 2500). If the values need to change often, use a list.",
      q: { ask: "Which fits one expense with a name and an amount?", options: ["A tuple: (\"Tea\", 2050)", "Two separate lists", "One string: \"Tea 2050\""], right: 0, why: "The two parts belong together, and a tuple keeps them together." },
      remember: "A list is a collection that can grow. A tuple is one fixed record.",
      link: { name: "\"Tuples and Sequences\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences", time: "3 minutes" },
      checks: { example: { prints: "Tea 2050\n2" }, real: { prints: "1 x Rice 5kg\n2 x Dal 1kg\n1 x Oil 1L\nItems: 3" }, slip: { error: "TypeError: 'tuple' object does not support item assignment" } },
    },
    {
      short: "Add, remove and slice",
      head: "append adds, remove deletes, and a slice takes part of a list",
      concept: [
        "append(x) adds x to the end of a list. remove(x) deletes the first item equal to x. pop() takes the last item off and gives it back to you.",
        "A slice takes part of a list: items[1:3] gives the items at positions 1 and 2, stopping before 3. Leave out a number to go from the start or to the end. items[:2] is the first two, and items[-2:] is the last two, because negative positions count from the end. A slice is a new list, and the original stays as it was.",
      ],
      why: "Data changes while a program runs. New items arrive, mistakes get deleted, and a screen often shows only the newest few.",
      whyCode: `amounts = [2050, 3000, 12000, 800, 4500]
print(amounts[3], amounts[4])   # the last two, but only if you know there are five`,
      example: `amounts = [2050, 3000, 12000]
amounts.append(800)
amounts.remove(3000)
print(amounts)
print(amounts[:2])
print(amounts[-2:])`,
      walk: [
        [[0], "A list of three amounts."],
        [[1], "append adds 800 at the end: [2050, 3000, 12000, 800]."],
        [[2], "remove deletes the 3000: [2050, 12000, 800]."],
        [[3], "It prints [2050, 12000, 800]."],
        [[4], "[:2] is the first two items: [2050, 12000]."],
        [[5], "[-2:] starts two from the end: [12000, 800]."],
      ],
      realTitle: "the latest activity on a dashboard",
      real: "A banking app keeps every transaction, but its home screen shows only the five newest.",
      realCode: `history = [1200, 4500, 300, 9900, 250, 1800, 700]
history.append(5000)

latest = history[-5:]
print("Showing", len(latest), "of", len(history))
print(latest)`,
      realNote: "history still holds all eight. latest is a new, shorter list made only for the screen.",
      uses: ["Sending only the last 10 messages of a chat to an AI model", "Showing page 2 of search results", "Undoing the last action with pop()"],
      slip: "You ask for a position past the end of the list.",
      slipCode: `amounts = [2050, 3000]
print(amounts[2])`,
      slipSee: "IndexError: list index out of range",
      slipFix: "positions start at 0, so a list of two has positions 0 and 1. Use amounts[-1] for the last item. A slice never fails: amounts[:5] gives whatever there is.",
      q: { ask: "items = [\"a\", \"b\", \"c\", \"d\"]. What is items[1:3]?", options: ["[\"b\", \"c\"]", "[\"a\", \"b\", \"c\"]", "[\"b\", \"c\", \"d\"]"], right: 0, why: "It starts at position 1 and stops before position 3." },
      remember: "append adds, remove deletes, and [start:stop] takes a part that stops before stop.",
      link: { name: "\"More on Lists\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/datastructures.html#more-on-lists", time: "4 minutes" },
      checks: { example: { prints: "[2050, 12000, 800]\n[2050, 12000]\n[12000, 800]" }, real: { prints: "Showing 5 of 8\n[9900, 250, 1800, 700, 5000]" }, slip: { error: "IndexError: list index out of range" } },
    },
    {
      short: "Loop with enumerate",
      head: "enumerate gives you each item and its position",
      concept: [
        "A for loop gives you each item in turn. Sometimes you also need the item's position, for example to number lines on screen.",
        "enumerate(items) gives pairs of position and item, so you write for i, item in enumerate(items):. Add start=1 to count from 1, which is how people number things.",
      ],
      why: "Counting with your own variable means one more line to remember, and forgetting it gives every line the same number.",
      whyCode: `names = ["Tea", "Bus", "Lunch"]
number = 1
for name in names:
    print(number, name)
    number = number + 1   # forget this, and every line says 1`,
      example: `names = ["Tea", "Bus", "Lunch"]
for i, name in enumerate(names, start=1):
    print(f"{i}. {name}")`,
      walk: [
        [[0], "A list of three names."],
        [[1], "enumerate gives (1, \"Tea\"), then (2, \"Bus\"), then (3, \"Lunch\"). Each pair is unpacked into i and name."],
        [[2], "Each round prints one numbered line: 1. Tea, 2. Bus, 3. Lunch."],
      ],
      realTitle: "choosing from a menu",
      real: "A command-line tool lists its options with numbers, and the person types a number to choose one.",
      realCode: `plans = ["Free", "Pro", "Team"]
for i, plan in enumerate(plans, start=1):
    print(f"{i}) {plan}")

choice = int(input("Choose a plan: "))
print("You chose", plans[choice - 1])`,
      realNote: "People count from 1 and lists count from 0, so choice - 1 turns the person's number into a position.",
      uses: ["Showing line numbers next to an error", "Numbering the steps of an AI agent's plan", "Saying which row of a file has a problem"],
      slip: "You forget start=1.",
      slipCode: `names = ["Tea", "Bus"]
for i, name in enumerate(names):
    print(f"{i}. {name}")`,
      slipSee: "0. Tea, then 1. Bus",
      slipFix: "add start=1 whenever the numbers are for people to read.",
      q: { ask: "What does enumerate([\"a\", \"b\"]) give first?", options: ["(0, \"a\")", "(1, \"a\")", "\"a\""], right: 0, why: "Without start=1, counting starts at 0." },
      remember: "Use enumerate when you need the position, and start=1 when people will read it.",
      link: { name: "\"Looping Techniques\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/datastructures.html#looping-techniques", time: "3 minutes" },
      checks: { example: { prints: "1. Tea\n2. Bus\n3. Lunch" }, real: { inputs: ["2"], prints: "1) Free\n2) Pro\n3) Team\nChoose a plan: 2\nYou chose Pro" }, slip: { prints: "0. Tea\n1. Bus" } },
    },
  ],
  restText: "Lists have a few more methods, such as insert and sort. You'll use sorting in lesson 8.",
  later: [
    { name: "Dictionaries", why: "For looking values up by name instead of by position.", when: "Lesson 6" },
    { name: "Sorting and comprehensions", why: "For putting lists in order and building them in one line.", when: "Lesson 8" },
  ],
  skip: [
    { name: "Arrays and linked lists from computer science courses", why: "Python's list already does this job." },
    { name: "The array module and NumPy", why: "For huge amounts of numbers. A tracker doesn't need them." },
    { name: "Slice steps such as items[::2]", why: "Rare in everyday code." },
  ],
  exercise: {
    kind: "code",
    title: "Number your expenses",
    text: "expenses holds three expenses as (name, paise) tuples. Add (\"Snacks\", 4000) with append. Then print each expense numbered from 1, like 1. Tea: ₹20.50, and finish with Total: ₹210.50.",
    file: "expenses.py",
    starter: `expenses = [("Tea", 2050), ("Bus", 3000), ("Lunch", 12000)]

# Add ("Snacks", 4000), then print a numbered line for each expense and the total
`,
    answer: `expenses = [("Tea", 2050), ("Bus", 3000), ("Lunch", 12000)]

expenses.append(("Snacks", 4000))
total = 0
for i, expense in enumerate(expenses, start=1):
    name, paise = expense
    print(f"{i}. {name}: ₹{paise / 100:.2f}")
    total = total + paise
print(f"Total: ₹{total / 100:.2f}")
`,
    hints: ["expenses.append((\"Snacks\", 4000)) adds it. Note the two pairs of round brackets: one for append and one for the tuple.", "for i, expense in enumerate(expenses, start=1): and then name, paise = expense inside the loop.", "Add paise to total inside the loop. After the loop, print the total with paise / 100 and :.2f."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Add (\"Snacks\", 4000) to the end of expenses with append.", test: "len(expenses) == 4 and expenses[-1] == ('Snacks', 4000)" },
      { say: "The first line should be 1. Tea: ₹20.50. Use enumerate with start=1.", test: "out.strip().splitlines()[0] == '1. Tea: ₹20.50'" },
      { say: "Print all four expenses. The fourth line should be 4. Snacks: ₹40.00.", test: "out.strip().splitlines()[3] == '4. Snacks: ₹40.00'" },
      { say: "The last line should be Total: ₹210.50.", test: "out.strip().splitlines()[-1] == 'Total: ₹210.50'" },
    ] }],
  },
  build: {
    title: "Keep every expense in a list",
    text: "Until now your tracker kept only a running total. Now it keeps each expense, so it can show them again.",
    needsComputer: true,
    steps: "cd expense-tracker\nsource .venv/bin/activate\ngit switch main\ngit pull\ngit switch -c expense-list\npython tracker.py",
    tasks: ["Store each expense as a (name, paise) tuple in a list", "When the person types done, print every expense numbered from 1", "Print the total and how many expenses there were", "Commit, push, open a pull request and merge it"],
    proof: { label: "Paste what your tracker printed", help: "Three numbered expenses and the total are enough." },
  },
  check: [
    { ask: "Which line adds 500 to the end of amounts?", options: ["amounts.append(500)", "amounts + 500", "amounts[0] = 500"], right: 0, why: "append adds one item at the end." },
    { ask: "items = [10, 20, 30]. What is items[-1]?", options: ["30", "10", "An error"], right: 0, why: "Negative positions count from the end, so -1 is the last item." },
  ],
  explain: "Why does your tracker keep each expense as a tuple inside a list, and not the other way round?",
  practice: [
    { ask: "What does len([4, 5, 6]) give?", options: ["3", "6", "15"], right: 0, why: "len counts the items." },
    { ask: "Which can't be changed after it is made?", options: ["A tuple", "A list", "Both"], right: 0, why: "A tuple is fixed. To change it, make a new one." },
    { ask: "What is [1, 2, 3, 4][:2]?", options: ["[1, 2]", "[1, 2, 3]", "[3, 4]"], right: 0, why: "[:2] takes the first two items." },
  ],
};
