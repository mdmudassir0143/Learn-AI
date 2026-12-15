import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 11,
  title: "Classes and dataclasses",
  skill: "Classes",
  topics: [
    {
      short: "__init__ and self",
      head: "A class describes a kind of thing; each object is one of them",
      concept: [
        "A class is a template for objects that hold their own data. Expense is a class; tea and bus are two objects made from it, each with its own name and amount.",
        "__init__ runs when you create an object, and self is the object being created. self.name = name stores the value on that object, so tea.name later gives \"Tea\". Every method's first argument is self.",
      ],
      why: "A tuple like (\"Tea\", 2050, \"food\") makes you remember which position means what.",
      whyCode: `tea = ("Tea", 2050, "food")
print(tea[1])   # is 1 the amount or the category?`,
      example: `class Expense:
    def __init__(self, name, paise):
        self.name = name
        self.paise = paise

tea = Expense("Tea", 2050)
print(tea.name, tea.paise)`,
      walk: [
        [[0], "The class is called Expense. Class names start with a capital letter."],
        [[1], "__init__ takes self, then the values each expense needs."],
        [[2, 3], "Each value is stored on self, the new object."],
        [[5], "Expense(\"Tea\", 2050) runs __init__ and gives back the new object."],
        [[6], "It prints Tea 2050."],
      ],
      realTitle: "messages in a chat app",
      real: "A chat app with an AI model keeps each message as an object with a role (user or assistant) and its text. The screen and the code that calls the model both read the same fields.",
      realCode: `class Message:
    def __init__(self, role, text):
        self.role = role
        self.text = text

chat = [Message("user", "How much did I spend?"), Message("assistant", "₹170.50")]
for m in chat:
    print(f"{m.role}: {m.text}")`,
      realNote: "m.role reads far more clearly than m[0], and a typo in a field name fails loudly.",
      uses: ["An Expense in your tracker", "A user account in an API", "A message sent to an AI model"],
      slip: "You leave self out of __init__.",
      slipCode: `class Expense:
    def __init__(name, paise):
        name = name

tea = Expense("Tea", 2050)`,
      slipSee: "TypeError: Expense.__init__() takes 2 positional arguments but 3 were given",
      slipFix: "self always comes first: def __init__(self, name, paise):. Python passes the new object in as self, which is the third argument it counted.",
      q: { ask: "In tea = Expense(\"Tea\", 2050), what is self inside __init__?", options: ["The new object that becomes tea", "The Expense class", "The text \"Tea\""], right: 0, why: "self is the object being created." },
      remember: "__init__(self, ...) stores values on self; each object keeps its own.",
      checks: { example: { prints: "Tea 2050" }, real: { prints: "user: How much did I spend?\nassistant: ₹170.50" }, slip: { error: "TypeError: Expense.__init__() takes 2 positional arguments but 3 were given" } },
    },
    {
      short: "Methods",
      head: "A method is a function that belongs to an object",
      concept: [
        "A method is a function written inside a class. It can read and change the object's data through self. b.spend(2500) calls spend with b as self.",
        "Methods keep the data and the rules for that data together. A Budget object knows its own limit and how much is spent, and its left() method is the one place the rule lives.",
      ],
      why: "With loose variables and functions, nothing stops you from updating spent and forgetting the limit.",
      whyCode: `limit = 10000
spent = 0
spent = spent + 2500
left = limit - spent
spent = spent + 4000   # left is now out of date`,
      example: `class Budget:
    def __init__(self, limit):
        self.limit = limit
        self.spent = 0

    def spend(self, paise):
        self.spent += paise

    def left(self):
        return self.limit - self.spent

b = Budget(10000)
b.spend(2500)
b.spend(4000)
print(b.left())`,
      walk: [
        [[1, 2, 3], "A new budget stores its limit and starts with nothing spent."],
        [[5, 6], "spend adds an amount to this budget's spent."],
        [[8, 9], "left works out what remains, from the object's own data."],
        [[11, 12, 13], "A budget of 10000, then two payments."],
        [[14], "It prints 3500."],
      ],
      realTitle: "a conversation that counts its tokens",
      real: "AI models charge per token and accept only so many at once. A Conversation object adds each message and keeps a running token count, so the app knows when to trim old messages.",
      realCode: `class Conversation:
    def __init__(self, limit):
        self.limit = limit
        self.messages = []
        self.tokens = 0

    def add(self, text, tokens):
        self.messages.append(text)
        self.tokens += tokens

    def too_long(self):
        return self.tokens > self.limit

c = Conversation(1000)
c.add("Summarise my week", 6)
c.add("Here is your summary...", 1200)
print(c.tokens, c.too_long())`,
      realNote: "The rule for too long lives in one method, so changing the limit can't miss a spot.",
      uses: ["Budget.left() in your tracker", "Checking a user's plan limits", "Tracking tokens in a chat"],
      slip: "You leave self out of a method.",
      slipCode: `class Budget:
    def left():
        return 0

Budget().left()`,
      slipSee: "TypeError: Budget.left() takes 0 positional arguments but 1 was given",
      slipFix: "every method takes self first: def left(self):. b.left() passes b in as self.",
      q: { ask: "b = Budget(100); b.spend(30); b.spend(20). What is b.spent?", options: ["50", "20", "100"], right: 0, why: "Each call adds to the same object's spent." },
      remember: "Methods take self first and keep an object's rules next to its data.",
      checks: { example: { prints: "3500" }, real: { prints: "1206 True" }, slip: { error: "TypeError: Budget.left() takes 0 positional arguments but 1 was given" } },
    },
    {
      short: "Dataclasses",
      head: "A dataclass writes __init__ for you",
      concept: [
        "Many classes only hold data. @dataclass above the class writes __init__, a readable print-out and == for you. You list the fields with their types, one per line.",
        "A field can have a default: category: str = \"other\". Fields with defaults must come after the ones without. Add methods to a dataclass exactly as to any class.",
      ],
      why: "A plain class prints as a memory address and two equal expenses don't compare equal.",
      whyCode: `class Expense:
    def __init__(self, name, paise):
        self.name = name
        self.paise = paise

print(Expense("Tea", 2050))   # <__main__.Expense object at 0x...>`,
      example: `from dataclasses import dataclass

@dataclass
class Expense:
    name: str
    paise: int
    category: str = "other"

tea = Expense("Tea", 2050, "food")
print(tea)
print(tea == Expense("Tea", 2050, "food"))`,
      walk: [
        [[0, 2], "Import dataclass and put it above the class."],
        [[4, 5, 6], "Three fields. category has a default, so it comes last."],
        [[8], "The dataclass wrote __init__, so this works with no def."],
        [[9], "It prints Expense(name='Tea', paise=2050, category='food')."],
        [[10], "Two expenses with the same fields are equal, so it prints True."],
      ],
      realTitle: "an AI answer with its sources",
      real: "A document Q&A app gets back an answer, the pages it used and the tokens it cost. A dataclass makes that a single value to pass around, log and test.",
      realCode: `from dataclasses import dataclass, field

@dataclass
class Answer:
    text: str
    tokens: int
    sources: list[str] = field(default_factory=list)

a = Answer("Rent is ₹15,000.", 42, ["march.pdf"])
print(a.sources, a.tokens)`,
      realNote: "field(default_factory=list) gives each answer its own empty list, not one list shared by all.",
      uses: ["An Expense in your tracker", "Rows read from a CSV file", "The result of an AI call"],
      slip: "A field without a default comes after one with a default.",
      slipCode: `from dataclasses import dataclass

@dataclass
class Expense:
    category: str = "other"
    paise: int`,
      slipSee: "TypeError: non-default argument 'paise' follows default argument",
      slipFix: "put fields with defaults last: paise first, then category: str = \"other\".",
      q: { ask: "What does @dataclass write for you?", options: ["__init__, a readable print-out and ==", "A database table", "Type checks that stop wrong values"], right: 0, why: "Type hints in a dataclass aren't checked when the program runs." },
      remember: "Use @dataclass for classes that mostly hold data; defaults go last.",
      checks: { example: { prints: "Expense(name='Tea', paise=2050, category='food')\nTrue" }, real: { prints: "['march.pdf'] 42" }, slip: { error: "TypeError: non-default argument 'paise' follows default argument" } },
    },
  ],
  restText: "Pydantic models in FastAPI, which you'll meet in week 5, look like dataclasses and add checking of the values.",
  later: [
    { name: "Type hints", why: "The str and int on the fields, in more detail.", when: "Lesson 12" },
    { name: "Pydantic models", why: "Dataclasses that check their values, for APIs.", when: "Lesson 23" },
  ],
  skip: [
    { name: "Inheritance", why: "Most of your classes this year won't need it." },
    { name: "@property, __slots__, __repr__ by hand", why: "Dataclasses cover what you need." },
    { name: "Class methods and static methods", why: "Plain functions do the same job for now." },
  ],
  exercise: {
    kind: "code",
    title: "Expenses as a dataclass",
    text: "Turn the tuples into Expense objects. Write an Expense dataclass with name, paise and category (default \"other\"), and a total(expenses) function that adds up paise.",
    file: "expenses.py",
    starter: `from dataclasses import dataclass

# Write the Expense dataclass here

def total(expenses):
    return 0

expenses = [Expense("Tea", 2050, "food"), Expense("Bus", 3000)]
print(total(expenses))
print(expenses[1].category)
`,
    answer: `from dataclasses import dataclass

@dataclass
class Expense:
    name: str
    paise: int
    category: str = "other"

def total(expenses):
    return sum(e.paise for e in expenses)

expenses = [Expense("Tea", 2050, "food"), Expense("Bus", 3000)]
print(total(expenses))
print(expenses[1].category)
`,
    hints: ["Put @dataclass on the line above class Expense:.", "Three fields: name: str, paise: int, category: str = \"other\".", "total: return sum(e.paise for e in expenses)."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Expense should be a dataclass with name, paise and category.", test: "__import__('dataclasses').is_dataclass(Expense) and [f.name for f in __import__('dataclasses').fields(Expense)] == ['name', 'paise', 'category']" },
      { say: "category should default to \"other\".", test: "Expense('Pen', 500).category == 'other'" },
      { say: "total should add up the paise of any list: total([Expense('A', 1), Expense('B', 2)]) is 3.", test: "total([Expense('A', 1), Expense('B', 2)]) == 3 and total([]) == 0" },
      { say: "It should print 5050, then other.", test: "out.strip().splitlines() == ['5050', 'other']" },
    ] }],
  },
  build: {
    title: "Expenses become objects",
    text: "Your tracker's tuples turn into an Expense dataclass.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c expense-class\npython tracker.py",
    tasks: ["Add an Expense dataclass with name, paise and category", "Create Expense objects where the tracker made tuples", "Change e[1] style lookups to e.paise", "Run the tracker, check the totals match, then commit and merge"],
    proof: { label: "Paste your Expense dataclass", help: "The class and its fields." },
  },
  check: [
    { ask: "What is self in a method?", options: ["The object the method was called on", "The class itself", "The method's return value"], right: 0, why: "b.left() passes b in as self." },
    { ask: "Where must a field with a default go in a dataclass?", options: ["After the fields without defaults", "First", "Anywhere"], right: 0, why: "Otherwise Python raises a TypeError." },
  ],
  explain: "What is the difference between your Expense class and the tuples you used before? When would you add a method to it?",
  practice: [
    { ask: "class Budget: def left(self): ... How do you call left on b?", options: ["b.left()", "Budget.left()", "left(b, self)"], right: 0, why: "Python passes b as self." },
    { ask: "Which method runs when you write Expense(\"Tea\", 2050)?", options: ["__init__", "__new__ only", "Expense()"], right: 0, why: "__init__ sets up the new object." },
    { ask: "What does print(tea) show for a dataclass?", options: ["Its fields and values", "A memory address", "Nothing"], right: 0, why: "The dataclass writes a readable print-out." },
  ],
};
