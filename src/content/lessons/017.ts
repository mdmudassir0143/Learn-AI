import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 17,
  title: "Write your first pytest tests",
  skill: "Testing with pytest",
  topics: [
    {
      short: "Test files and functions",
      head: "pytest finds files and functions whose names start with test_",
      concept: [
        "A test is a function that runs your code and checks the result. Put tests in a file whose name starts with test_, such as test_money.py, and start each test function's name with test_.",
        "Run pytest in the project folder. It finds every test file, runs every test function, and prints a dot for each pass and an F for each failure.",
      ],
      why: "Checking by running the tracker and reading its output takes minutes, and you skip it when you're in a hurry.",
      whyCode: `python tracker.py
# type 20.50, then food, then look at the total...
# again after every change`,
      example: `def to_paise(text):
    return round(float(text) * 100)

def test_whole_rupees():
    assert to_paise("20") == 2000

def test_paise():
    assert to_paise("20.50") == 2050`,
      walk: [
        [[0, 1], "The function being tested. Usually it lives in its own file and is imported."],
        [[3, 4], "A test: its name starts with test_, and it checks one thing."],
        [[6, 7], "A second test for a second case."],
        [[3, 6], "pytest runs both and prints 2 passed."],
      ],
      realTitle: "testing a prompt builder",
      real: "AI apps build prompts from data. A test checks the prompt contains what it must, without calling the model, so it's free and fast.",
      realCode: `def build_prompt(expenses):
    lines = "\\n".join(f"{n}: {p}" for n, p in expenses)
    return "Summarise these expenses:\\n" + lines

def test_prompt_lists_every_expense():
    prompt = build_prompt([("Tea", 2050), ("Bus", 3000)])
    assert "Tea: 2050" in prompt
    assert "Bus: 3000" in prompt`,
      realNote: "If someone changes the prompt and drops a line, this test fails before any money is spent.",
      uses: ["Testing to_paise and rupees", "Testing your summary totals", "Testing an API route in week 5"],
      slip: "The test function's name doesn't start with test_.",
      slipCode: `def check_paise():
    assert round(float("20.50") * 100) == 2050`,
      slipSee: "no tests ran",
      slipFix: "pytest only collects functions named test_something. Rename it to test_paise.",
      q: { ask: "Which function will pytest run?", options: ["def test_total():", "def total_test():", "def check_total():"], right: 0, why: "Names must start with test_." },
      remember: "test_*.py files, test_* functions, run with pytest.",
    },
    {
      short: "assert one result",
      head: "assert checks that something is true",
      concept: [
        "assert expression passes silently when the expression is true and fails the test when it's false. Most tests end with one assert comparing what you got with what you expected: assert got == expected.",
        "Keep each test to one idea. A test called test_empty_list_totals_zero says exactly what broke when it fails.",
      ],
      why: "A test with ten asserts stops at the first failure and hides whether the other nine are fine.",
      whyCode: `def test_everything():
    assert to_paise("20") == 2000
    assert rupees(2050) == "₹20.50"    # fails here
    assert summarize([]) == {}         # never checked`,
      example: `def summarize(expenses):
    totals = {}
    for name, paise, category in expenses:
        totals[category] = totals.get(category, 0) + paise
    return totals

def test_groups_by_category():
    expenses = [("Tea", 2050, "food"), ("Lunch", 12000, "food")]
    assert summarize(expenses) == {"food": 14050}

def test_no_expenses():
    assert summarize([]) == {}`,
      walk: [
        [[0, 1, 2, 3, 4], "summarize from lesson 9."],
        [[6, 7, 8], "One test: two food expenses add up to one total."],
        [[10, 11], "Another test: no expenses gives an empty dictionary."],
        [[8, 11], "Each test checks one idea with one assert."],
      ],
      realTitle: "checking an AI cost estimate",
      real: "An app shows the cost of a request before sending it. Tests pin the maths, including the edge case of zero tokens.",
      realCode: `def cost_paise(tokens, paise_per_1000):
    return tokens * paise_per_1000 // 1000

def test_cost_for_2000_tokens():
    assert cost_paise(2000, 30) == 60

def test_no_tokens_costs_nothing():
    assert cost_paise(0, 30) == 0`,
      realNote: "Test names read like the rules of the app.",
      uses: ["Each rule in your tracker", "Edge cases: empty, zero, one item", "A bug you just fixed, so it can't come back"],
      slip: "You compare with = instead of ==.",
      slipCode: `def test_total():
    assert sum([1, 2]) = 3`,
      slipSee: "SyntaxError",
      slipFix: "= assigns; == compares. assert needs a comparison: assert sum([1, 2]) == 3.",
      q: { ask: "What happens when an assert's expression is true?", options: ["Nothing; the test continues and passes", "It prints True", "The test is skipped"], right: 0, why: "assert is silent when it holds." },
      remember: "One idea per test, ending in assert got == expected.",
    },
    {
      short: "Read a failing test",
      head: "A failing test tells you what it got and what it expected",
      concept: [
        "When an assert fails, pytest prints the test's name, the assert line, and both values: what your code returned and what the test expected. Lines starting with E explain the failure.",
        "Read the test name first: it says which rule broke. Then the E lines: they show the difference. Then decide whether the code is wrong, or the test is.",
      ],
      why: "Without reading the output, people change the expected value until the test passes, and the bug stays.",
      whyCode: `# test fails: got 2049, expected 2050
# "fix": change the test to expect 2049
# the rounding bug ships`,
      example: `FAILED test_money.py::test_paise
    def test_paise():
>       assert to_paise("20.50") == 2050
E       assert 2049 == 2050
E        +  where 2049 = to_paise('20.50')`,
      walk: [
        [[0], "The test that failed: test_paise in test_money.py."],
        [[2], "> marks the assert that failed."],
        [[3], "E: the code gave 2049, the test expected 2050."],
        [[4], "to_paise('20.50') returned 2049. The code uses int() instead of round(), so the test is right."],
      ],
      realTitle: "a test that caught a model change",
      real: "A team switched to a new AI model. A test that checks the reply is valid JSON failed, showing the new model wrapped its JSON in extra text. They fixed the parsing before users saw errors.",
      realCode: `E   json.decoder.JSONDecodeError: Expecting value: line 1 column 1
E    +  where reply = 'Here you go: {"total": 2050}'`,
      realNote: "The E lines show the exact reply, which made the fix obvious.",
      uses: ["Finding a rounding bug", "Checking a refactor broke nothing", "Catching a changed API reply"],
      slip: "You change the expected value to match wrong output.",
      slipCode: `def test_paise():
    assert to_paise("20.50") == 2049   # "fixed"`,
      slipSee: "1 passed",
      slipFix: "the test now protects the bug. Check by hand what the right answer is, and fix the code if the code is wrong.",
      q: { ask: "pytest prints E assert 2049 == 2050. Which is the value your code returned?", options: ["2049, on the left", "2050, on the right", "Neither"], right: 0, why: "The left side is what the code returned in got == expected." },
      remember: "Test name: which rule. E lines: got versus expected. Then decide what's wrong.",
    },
  ],
  restText: "From here on, every function you add to your tracker comes with a test. Lesson 18 tests file loading with fixtures.",
  later: [
    { name: "Fixtures and tmp_path", why: "Preparing data and files for tests.", when: "Lesson 18" },
    { name: "Tests in CI", why: "GitHub runs your tests on every pull request.", when: "Week 9" },
  ],
  skip: [
    { name: "unittest classes", why: "pytest functions are shorter and do the same." },
    { name: "Coverage numbers", why: "Test the rules first; numbers later." },
    { name: "Mocks", why: "Not needed until you call outside services." },
  ],
  exercise: {
    kind: "code",
    title: "Test to_paise",
    text: "money.py has to_paise. Write a test that checks \"20.50\" becomes 2050. Your test must fail on a version that drops the paise.",
    file: "test_money.py",
    mode: "pytest",
    files: { "money.py": "def to_paise(text):\n    \"\"\"Rupee text, such as \\\"20.50\\\", as whole paise.\"\"\"\n    return round(float(text) * 100)\n" },
    broken: [{ files: { "money.py": "def to_paise(text):\n    return int(float(text)) * 100\n" }, say: "Your test passes even when to_paise drops the paise. Check \"20.50\" gives exactly 2050." }],
    starter: `from money import to_paise

def test_paise():
    # check to_paise("20.50") here
    pass
`,
    answer: `from money import to_paise

def test_paise():
    assert to_paise("20.50") == 2050
`,
    hints: ["A test checks with assert.", "Compare what to_paise returns with the number you expect using ==.", "assert to_paise(\"20.50\") == 2050"],
    runLabel: "Run test",
  },
  build: {
    title: "Your tracker's first tests",
    text: "Add a tests file with one test per rule.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c first-tests\npip install pytest\npytest",
    tasks: ["Create test_money.py with tests for to_paise and rupees", "Add test_report.py with a test for summarize, including an empty list", "Make one test fail on purpose and read the E lines", "Run pytest until everything passes, then commit and merge"],
    proof: { label: "Paste pytest's last line", help: "Such as 5 passed in 0.02s." },
  },
  check: [
    { ask: "Where does pytest look for tests?", options: ["Files named test_*.py, functions named test_*", "Every .py file", "Only a tests folder"], right: 0, why: "It collects by name." },
    { ask: "A test fails with E assert 0 == 3. What should you do first?", options: ["Work out which side is right by hand", "Change 3 to 0", "Delete the test"], right: 0, why: "The test may be catching a real bug." },
  ],
  explain: "Which rule of your tracker did you test first, and what would its failing output tell you?",
  practice: [
    { ask: "Which line checks a result in a test?", options: ["assert total == 3", "check total == 3", "return total == 3"], right: 0, why: "assert fails the test when false." },
    { ask: "What does pytest print for a passing test while running?", options: ["A dot", "An F", "PASS in capitals"], right: 0, why: "Dots for passes, F for failures." },
    { ask: "Why keep one idea per test?", options: ["The name says exactly what broke", "pytest allows only one assert", "It runs faster"], right: 0, why: "Clear failures are quicker to fix." },
  ],
};
