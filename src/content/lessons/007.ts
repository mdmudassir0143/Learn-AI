import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 7,
  title: "Functions, arguments and return values",
  skill: "Functions",
  topics: [
    {
      short: "Arguments and defaults",
      head: "A function runs a named block of code with the values you give it",
      concept: [
        "A function is a block of code with a name, written def name(parameters): followed by an indented body. Calling it, name(values), runs the body with those values. The values you pass in are called arguments.",
        "A parameter can have a default: def add_fee(paise, fee=1500):. If the caller leaves fee out, 1500 is used. Parameters with defaults come after the ones without. Callers can also name an argument, add_fee(2000, fee=0), which makes the call easier to read.",
      ],
      why: "Code you copy must be fixed in every copy, and sooner or later one copy is missed.",
      whyCode: `print(f"₹{2050 / 100:.2f}")
print(f"₹{3000 / 100:.2f}")
print(f"₹{12000 / 100:.2f}")   # change the format, and you change three lines`,
      example: `def add_fee(paise, fee=1500):
    return paise + fee

print(add_fee(10000))
print(add_fee(10000, 500))
print(add_fee(10000, fee=0))`,
      walk: [
        [[0], "def creates a function named add_fee. It needs paise, and fee is 1500 unless the caller says otherwise."],
        [[1], "return gives the answer back to whoever called the function. The next topic is about return."],
        [[3], "fee is left out, so 1500 is used: 11500."],
        [[4], "Here fee is 500: 10500."],
        [[5], "Naming the argument makes it clear what the 0 is: 10000."],
      ],
      realTitle: "calling an AI model",
      real: "Code that calls an AI model usually wraps the request in a function with sensible defaults. Most callers pass only the question.",
      realCode: `def build_request(question, model="small-model", max_tokens=300):
    return {
        "model": model,
        "max_tokens": max_tokens,
        "messages": [{"role": "user", "content": question}],
    }

print(build_request("Summarise my spending")["max_tokens"])
print(build_request("Write a report", max_tokens=2000)["max_tokens"])`,
      realNote: "Only the caller writing a long report changes max_tokens. Everyone else gets the defaults, and the defaults can be changed in one place.",
      uses: ["Formatting money the same way on every screen", "Checking a password against a minimum length", "Retrying a web request a set number of times"],
      slip: "You call a function without a value it needs.",
      slipCode: `def add_fee(paise, fee):
    return paise + fee

print(add_fee(10000))`,
      slipSee: "TypeError: add_fee() missing 1 required positional argument: 'fee'",
      slipFix: "pass both values, or give fee a default: def add_fee(paise, fee=1500):.",
      q: { ask: "def greet(name, greeting=\"Hi\"): … What does greet(\"Asha\") use for greeting?", options: ["\"Hi\"", "Nothing, it stops with an error", "\"Asha\""], right: 0, why: "greeting was left out, so its default is used." },
      remember: "Parameters without defaults come first. Name an argument when it makes the call clearer.",
      link: { name: "\"Default Argument Values\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/controlflow.html#default-argument-values", time: "3 minutes" },
      checks: { example: { prints: "11500\n10500\n10000" }, real: { prints: "300\n2000" }, slip: { error: "TypeError: add_fee() missing 1 required positional argument: 'fee'" } },
    },
    {
      short: "Return, don't print",
      head: "return hands a value back to the code that called the function",
      concept: [
        "return sends a value back to the caller, which can store it, add to it or pass it on. print only shows text on the screen, and the caller gets nothing it can use.",
        "A function without return gives back None, Python's value for nothing. return also ends the function at once.",
      ],
      why: "A function that prints its answer can only ever be used for printing.",
      whyCode: `def show_total(a, b):
    print(a + b)

show_total(2050, 3000)   # you see 5050, but your code can't use it`,
      example: `def total(amounts):
    result = 0
    for amount in amounts:
        result = result + amount
    return result

food = total([2050, 12000])
print(food + 500)`,
      walk: [
        [[0], "total takes a list of amounts."],
        [[1, 2, 3], "It adds them up in result."],
        [[4], "return hands result back to the caller."],
        [[6], "The answer, 14050, is stored in food."],
        [[7], "Because food is a number, the code can keep using it: 14550."],
      ],
      realTitle: "an API that answers with data",
      real: "In a web API, one function works out the answer and returns it. Other code turns it into the web response, and a test can check the same function.",
      realCode: `def balance(paid_in, spent):
    return paid_in - spent

response = {"balance": balance(50000, 12500)}
print(response)
print(balance(100, 100) == 0)`,
      realNote: "One function serves both the web response and the check on the last line. A function that printed could serve neither.",
      uses: ["Getting an AI model's answer back so your code can check it", "Writing functions that pytest can test, in lesson 18", "Building a result from several smaller functions"],
      slip: "You forget return.",
      slipCode: `def add_fee(paise):
    paise + 1500

print(add_fee(10000))`,
      slipSee: "None",
      slipFix: "write return paise + 1500. When you see None where you expected a value, look for a missing return.",
      q: { ask: "def f(): print(5). After x = f(), what is x?", options: ["None", "5", "\"5\""], right: 0, why: "f prints 5 but returns nothing." },
      remember: "Functions return values. Print only where people read the result.",
      link: { name: "\"Defining Functions\" in the Python tutorial", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", time: "4 minutes" },
      checks: { example: { prints: "14550" }, real: { prints: "{'balance': 37500}\nTrue" }, slip: { prints: "None" } },
    },
    {
      short: "Keep each function small",
      head: "Give each function one job you can describe in a short sentence",
      concept: [
        "A good function does one job: read an expense, format an amount, add up a list. If you need the word and to describe it, it probably wants to be two functions.",
        "Small functions are easier to name, test and reuse. Python runs a file from top to bottom, and a function must be defined before the line that calls it runs. That is why programs put their functions at the top and the code that uses them at the bottom.",
      ],
      why: "One long block mixes reading, calculating and printing, so changing one part risks breaking the others.",
      whyCode: `lines = ["Tea,2050", "Bus,3000"]
total = 0
for line in lines:
    name, paise = line.split(",")
    total = total + int(paise)
    print(f"{name}: ₹{int(paise) / 100:.2f}")
print(f"Total: ₹{total / 100:.2f}")`,
      example: `def parse(line):
    name, paise = line.split(",")
    return name.strip(), int(paise)

def rupees(paise):
    return f"₹{paise / 100:.2f}"

name, paise = parse("Tea, 2050")
print(name, rupees(paise))`,
      walk: [
        [[0, 1, 2], "parse has one job: turn a line of text into a name and an amount. return with two values gives back a tuple."],
        [[4, 5], "rupees has one job: turn paise into text."],
        [[7], "The tuple (\"Tea\", 2050) is unpacked into two names."],
        [[8], "It prints Tea ₹20.50."],
      ],
      realTitle: "a sign-up form",
      real: "The code behind a sign-up form calls small functions one after another. Each one can be read and checked on its own.",
      realCode: `def clean_email(text):
    return text.strip().lower()

def is_valid(email):
    return "@" in email and "." in email

def sign_up(text):
    email = clean_email(text)
    if not is_valid(email):
        return "Please check your email"
    return f"Welcome, {email}"

print(sign_up("  Asha@Example.com "))
print(sign_up("asha"))`,
      realNote: "sign_up reads like a list of steps. lower() makes every letter small, so ASHA@ and asha@ count as the same address.",
      uses: ["Splitting an AI feature into prepare the prompt, call the model and check the answer", "Using one formatting function across a whole app", "Testing each part of a payment flow"],
      slip: "You call a function before Python has reached its def.",
      slipCode: `print(rupees(2050))

def rupees(paise):
    return f"₹{paise / 100:.2f}"`,
      slipSee: "NameError: name 'rupees' is not defined",
      slipFix: "move the def above the code that calls it.",
      q: { ask: "Which is easier to test and change?", options: ["Three functions: read, total and print", "One function that reads, totals and prints", "No functions at all"], right: 0, why: "Each small function has one job and can be checked on its own." },
      remember: "One function, one job, defined above the code that calls it.",
      checks: { example: { prints: "Tea ₹20.50" }, real: { prints: "Welcome, asha@example.com\nPlease check your email" }, slip: { error: "NameError: name 'rupees' is not defined" } },
    },
  ],
  restText: "Functions can do more, such as take any number of arguments or contain other functions. The basics here cover nearly all everyday code.",
  later: [
    { name: "Type hints", why: "For saying what each parameter should be, such as paise: int.", when: "Lesson 12" },
    { name: "Testing functions with pytest", why: "For checking a function automatically every time you change it.", when: "Lesson 18" },
  ],
  skip: [
    { name: "*args and **kwargs", why: "For functions that take any number of arguments. You'll read them in libraries long before you need to write them." },
    { name: "Decorators", why: "Functions that wrap other functions. They're on this week's skip list." },
    { name: "Recursion", why: "A function that calls itself. Rare in app code." },
  ],
  exercise: {
    kind: "code",
    title: "Write two money functions",
    text: "Write to_paise(text), which turns text such as \"20.50\" into 2050, and rupees(paise), which turns 2050 into \"₹20.50\". Both must return their result, not print it. The last line uses both and should print ₹23.50.",
    file: "money.py",
    starter: `def to_paise(text):
    # " 20.50 " should give 2050
    pass

def rupees(paise):
    # 2050 should give "₹20.50"
    pass

print(rupees(to_paise("20.50") + to_paise("3")))
`,
    answer: `def to_paise(text):
    return round(float(text) * 100)

def rupees(paise):
    return f"₹{paise / 100:.2f}"

print(rupees(to_paise("20.50") + to_paise("3")))
`,
    hints: ["pass means do nothing. Replace it with a return line. float(text) turns \"20.50\" into 20.5, and float ignores spaces around the digits.", "Multiply by 100 for paise. float maths can give 28.999999 instead of 29, so wrap it in round(...) to get the nearest whole number.", "rupees can be one line: return f\"₹{paise / 100:.2f}\"."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "to_paise(\"20.50\") should return 2050, a whole number.", test: "to_paise('20.50') == 2050 and type(to_paise('20.50')) is int" },
      { say: "to_paise(\"0.29\") should give 29. float maths gives 28.999999, so use round().", test: "to_paise('0.29') == 29" },
      { say: "to_paise should ignore spaces: \" 3 \" gives 300.", test: "to_paise(' 3 ') == 300" },
      { say: "rupees(5) should return \"₹0.05\".", test: "rupees(5) == '₹0.05' and rupees(2050) == '₹20.50'" },
      { say: "The program should print only ₹23.50. Return values from the functions instead of printing inside them.", test: "out.strip() == '₹23.50'" },
    ] }],
  },
  build: {
    title: "Split your tracker into functions",
    text: "Your tracker reads, stores and prints expenses. Give each job its own function, so next lesson's changes go into one place.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c functions\npython tracker.py",
    tasks: ["Write to_paise and rupees, and use them everywhere amounts are read or shown", "Write read_expense() that asks for one expense and returns a tuple", "Write total(expenses) that returns the sum without printing", "Check the program prints the same as before", "Commit, push, open a pull request and merge it"],
  },
  check: [
    { ask: "What does a function give back if it has no return line?", options: ["None", "0", "The last thing it printed"], right: 0, why: "Without return, Python gives back None." },
    { ask: "Which def is written correctly?", options: ["def pay(amount, fee=0):", "def pay(fee=0, amount):", "def pay(amount, fee=0)"], right: 0, why: "Parameters with defaults come last, and the line ends with a colon." },
  ],
  explain: "Pick one function in your tracker. What is its one job, and why does it return a value instead of printing?",
  practice: [
    { ask: "def double(n): return n * 2. What is double(4) + 1?", options: ["9", "8", "An error"], right: 0, why: "double(4) returns 8, and 8 + 1 is 9." },
    { ask: "Where should a def go?", options: ["Above the code that calls it", "Anywhere in the file", "Below the code that calls it"], right: 0, why: "Python must reach the def before the call runs." },
    { ask: "def f(a, b=2): return a + b. What is f(1)?", options: ["3", "1", "An error"], right: 0, why: "b uses its default, 2." },
  ],
};
