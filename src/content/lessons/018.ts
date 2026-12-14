import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  "n": 18,
  "title": "Test file loading with pytest fixtures",
  "skill": "Testing with pytest",
  "topics": [
    {
      "short": "What a fixture does",
      "head": "A fixture prepares what a test needs",
      "concept": [
        "A fixture is a function that gets something ready for your tests: data, a file, a database connection or a signed-in user. The line @pytest.fixture above the function tells pytest to treat it that way.",
        "You never call it yourself. You write its name in the brackets of your test, as an argument. Before the test starts, pytest looks for a fixture with that name, runs it, and passes the returned value to your test."
      ],
      "why": "Without a fixture, every test has to build the same data again. If the basket changes, you must edit every test.",
      "whyCode": "def test_count():\n    basket = [\"rice\", \"dal\"]\n    assert len(basket) == 2\n\ndef test_first():\n    # the same line again\n    basket = [\"rice\", \"dal\"]\n    assert basket[0] == \"rice\"",
      "example": "@pytest.fixture\ndef basket():\n    return [\"rice\", \"dal\"]\n\ndef test_count(basket):\n    assert len(basket) == 2",
      "walk": [
        [
          [
            4,
            5
          ],
          "pytest finds test_count and sees that it needs something called basket."
        ],
        [
          [
            0,
            1
          ],
          "It looks for a fixture with exactly that name, and finds one."
        ],
        [
          [
            2
          ],
          "It runs the fixture and keeps the result: [\"rice\", \"dal\"]."
        ],
        [
          [
            4
          ],
          "It calls test_count and passes that list in as basket."
        ],
        [
          [
            5
          ],
          "len(basket) is 2, so the check is true and the test passes."
        ]
      ],
      "realTitle": "testing an invoice API",
      "real": "Your app has an API that returns invoices. Every test needs a client that can send requests to it. One fixture creates the client, and every API test uses it.",
      "realCode": "@pytest.fixture\ndef client():\n    return TestClient(app)\n\ndef test_invoice_found(client):\n    reply = client.get(\"/invoices/1\")\n    assert reply.status_code == 200\n\ndef test_invoice_missing(client):\n    reply = client.get(\"/invoices/999\")\n    assert reply.status_code == 404",
      "realNote": "If the app later needs a login, you add it in the fixture. The tests stay the same.",
      "uses": [
        "A test database connection",
        "A signed-in user or an admin",
        "A fake AI model, so tests cost nothing"
      ],
      "slip": "You use basket inside the test but forget to put it in the brackets.",
      "slipCode": "# basket is missing here\ndef test_count():\n    assert len(basket) == 2",
      "slipSee": "TypeError: object of type 'FixtureFunctionDefinition' has no len()",
      "slipFix": "write def test_count(basket): so pytest knows to run the fixture.",
      "q": {
        "ask": "How does test_count get the basket?",
        "options": [
          "It lists the fixture as an argument",
          "It imports the fixture",
          "It calls basket() itself"
        ],
        "right": 0,
        "why": "pytest matches the argument name to the fixture."
      },
      "remember": "Put the fixture name in the brackets, and pytest passes in what it returns.",
      "link": {
        "name": "\"Quick example\" in the pytest guide",
        "time": "1 minute",
        "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html#quick-example"
      }
    },
    {
      "short": "A fresh copy each time",
      "head": "Every test gets a fresh copy",
      "concept": [
        "pytest runs a fixture once for every test that asks for it. Two tests that use basket get two separate lists, even though the fixture is written once.",
        "This is called test isolation: each test starts from the same known data. You can then run tests in any order, or run just one, and get the same result."
      ],
      "why": "If all tests share one list, a change in one test can break another. The tests then pass or fail depending on their order.",
      "whyCode": "SHARED = [\"rice\", \"dal\"]\n\ndef test_add():\n    SHARED.append(\"tea\")\n    assert len(SHARED) == 3\n\ndef test_count():\n    # fails: it is 3 now\n    assert len(SHARED) == 2",
      "example": "def test_add(basket):\n    basket.append(\"tea\")\n    assert len(basket) == 3\n\ndef test_first(basket):\n    assert basket[0] == \"rice\"",
      "walk": [
        [
          [
            0
          ],
          "pytest runs the basket fixture for test_add. Basket is [\"rice\", \"dal\"]."
        ],
        [
          [
            1
          ],
          "The test adds tea. Its own basket now has 3 items."
        ],
        [
          [
            2
          ],
          "3 equals 3, so test_add passes. Its basket is thrown away."
        ],
        [
          [
            4
          ],
          "For test_first, pytest runs the fixture again. This basket is new: [\"rice\", \"dal\"]."
        ],
        [
          [
            5
          ],
          "The first item is rice, so this test passes too."
        ]
      ],
      "realTitle": "testing withdrawals in a payments app",
      "real": "One test withdraws money from an account. Another checks that you can't withdraw more than you have. If both used the same account, the first would change the balance the second relies on.",
      "realCode": "@pytest.fixture\ndef account():\n    return Account(balance=500)\n\ndef test_withdraw(account):\n    account.withdraw(200)\n    assert account.balance == 300\n\ndef test_too_much(account):\n    # balance is 500 again here\n    with pytest.raises(ValueError):\n        account.withdraw(501)",
      "realNote": "Each test gets a new account with 500, so a withdrawal in one can't affect the other.",
      "uses": [
        "A shopping cart that starts empty",
        "A user whose settings a test changes",
        "A chat history for an AI assistant"
      ],
      "slip": "You expect data added in one test to still be there in the next one.",
      "slipCode": "def test_tea(basket):\n    assert \"tea\" in basket",
      "slipSee": "AssertionError: assert 'tea' in ['rice', 'dal']",
      "slipFix": "add tea inside the test that needs it. Each test should work on its own.",
      "q": {
        "ask": "test_add runs first. How many items does test_first receive?",
        "options": [
          "3, because tea was added",
          "2, because it gets a new basket",
          "0, because the basket was used"
        ],
        "right": 1,
        "why": "The fixture ran again, so the added tea is gone."
      },
      "remember": "By default, the fixture runs again for every test, so no test depends on another.",
      "link": {
        "name": "\"Fixtures are reusable\" in the pytest guide",
        "time": "2 minutes",
        "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html#fixtures-are-reusable"
      }
    },
    {
      "short": "A safe folder for files",
      "head": "tmp_path gives each test its own folder",
      "concept": [
        "tmp_path is a fixture that comes with pytest, so you don't write it. It gives your test the path to a new, empty folder outside your project.",
        "The value is a Path object, which is Python's way of handling file locations. With it you can join names using /, write text, read it back and check that a file exists."
      ],
      "why": "A test that writes to your real expenses.json could wipe your real data. It could also pass only because an old file was still there.",
      "whyCode": "def test_save():\n    # this empties your real file\n    save(\"expenses.json\", [])",
      "example": "def test_note(tmp_path, basket):\n    file = tmp_path / \"note.txt\"\n    file.write_text(basket[0])\n    assert file.read_text() == \"rice\"",
      "walk": [
        [
          [
            0
          ],
          "pytest creates a new empty folder and passes it in as tmp_path. It also runs the basket fixture."
        ],
        [
          [
            1
          ],
          "This builds the full path to note.txt in that folder. No file exists yet."
        ],
        [
          [
            2
          ],
          "basket[0] is \"rice\". write_text creates note.txt and saves the word in it."
        ],
        [
          [
            3
          ],
          "read_text opens the file and gives back \"rice\". They match, so the test passes."
        ]
      ],
      "realTitle": "testing a CSV export",
      "real": "Your app lets customers download their invoices as a CSV file. The test needs to create a real file and read it back, without leaving files in your project.",
      "realCode": "def test_export(tmp_path):\n    invoices = [\n        {\"id\": 1, \"total\": 250},\n        {\"id\": 2, \"total\": 900},\n    ]\n    file = tmp_path / \"invoices.csv\"\n\n    export_csv(invoices, file)\n\n    lines = file.read_text().splitlines()\n    assert lines[0] == \"id,total\"\n    assert len(lines) == 3",
      "realNote": "The test checks the real file a customer would get: one heading row and two invoices.",
      "uses": [
        "Uploaded documents before an AI reads them",
        "Saved settings files",
        "Generated reports and logs"
      ],
      "slip": "You join the folder and the file name with + instead of /.",
      "slipCode": "file = tmp_path + \"/note.txt\"",
      "slipSee": "TypeError: unsupported operand type(s) for +: 'PosixPath' and 'str'",
      "slipFix": "write tmp_path / \"note.txt\". tmp_path is a path, not plain text.",
      "q": {
        "ask": "Where does note.txt go?",
        "options": [
          "Next to your test file",
          "In your home folder",
          "In a temporary folder made for this test"
        ],
        "right": 2,
        "why": "Your real files stay untouched."
      },
      "remember": "List tmp_path in the brackets and use / to name files inside it.",
      "link": {
        "name": "\"The tmp_path fixture\" in the pytest guide",
        "time": "1 minute",
        "url": "https://docs.pytest.org/en/stable/how-to/tmp_path.html#the-tmp-path-fixture"
      }
    }
  ],
  "restText": "The pytest guide is long, and you don't need to read it all. You've covered what this lesson uses.",
  "later": [
    {
      "name": "Clean-up code with yield",
      "why": "For closing a test database after each test.",
      "when": "Lesson 40"
    },
    {
      "name": "Sharing fixtures with conftest.py",
      "why": "Useful once several test files need the same setup.",
      "when": "Lesson 40"
    },
    {
      "name": "Fixture scope",
      "why": "Runs slow setup once instead of before every test.",
      "when": "Lesson 40"
    }
  ],
  "skip": [
    {
      "name": "Autouse fixtures",
      "why": "They run without being listed, which makes tests harder to follow."
    },
    {
      "name": "Finalizers",
      "why": "yield does the same job more simply."
    },
    {
      "name": "Overriding fixtures and dynamic scope",
      "why": "These help with very large test suites."
    }
  ],
  "exercise": {
    "kind": "code",
    "mode": "pytest",
    "files": {
      "tracker.py": "import json\n\ndef save(file, expenses):\n    with open(file, \"w\") as f:\n        json.dump(expenses, f)\n\ndef load(file):\n    with open(file) as f:\n        return json.load(f)\n"
    },
    "broken": [
      {
        "files": {
          "tracker.py": "import json\n\ndef save(file, expenses):\n    with open(file, \"w\") as f:\n        json.dump(expenses, f)\n\ndef load(file):\n    with open(file) as f:\n        return []\n"
        },
        "say": "Your test passes even when load returns the wrong data. Compare the loaded file with expenses."
      }
    ],
    "title": "Finish the test",
    "text": "This test saves expenses to a file but never checks them. Load the file and confirm nothing changed.",
    "file": "test_tracker.py",
    "starter": "import pytest\nfrom tracker import save, load\n\n@pytest.fixture\ndef expenses():\n    return [{\"item\": \"Tea\", \"amount\": 20}]\n\ndef test_save_and_load(tmp_path, expenses):\n    file = tmp_path / \"expenses.json\"\n    save(file, expenses)\n    # Check the saved file here\n",
    "answer": "import pytest\nfrom tracker import save, load\n\n@pytest.fixture\ndef expenses():\n    return [{\"item\": \"Tea\", \"amount\": 20}]\n\ndef test_save_and_load(tmp_path, expenses):\n    file = tmp_path / \"expenses.json\"\n    save(file, expenses)\n    assert load(file) == expenses\n",
    "hints": [
      "Load(file) gives you back what was saved.",
      "A test checks something with the word assert.",
      "Compare the loaded value with the expenses fixture using ==."
    ],
    "runLabel": "Run test"
  },
  "build": {
    "title": "Add this to your expense tracker",
    "text": "Use the same idea in your own project.",
    "tasks": [
      "Add the save and load test to your repo",
      "Test what happens when the file is missing",
      "Run every test, then commit"
    ],
    "needsComputer": true
  },
  "check": [
    {
      "ask": "Why use tmp_path instead of a file in your project?",
      "options": [
        "It makes Python faster",
        "Each test starts with a clean folder",
        "It saves the file permanently"
      ],
      "right": 1,
      "why": "Tests stay independent of each other."
    },
    {
      "ask": "Which line checks that a missing file raises an error?",
      "options": [
        "assert load(file) == None",
        "print(load(file))",
        "with pytest.raises(FileNotFoundError):"
      ],
      "right": 2,
      "why": "The test passes only if that error happens inside the block."
    }
  ],
  "explain": "What does a fixture do, and when would a plain function be enough?",
  "practice": [
    {
      "ask": "test_add runs first. How many items does test_first receive?",
      "options": [
        "3, because tea was added",
        "2, because it gets a new basket",
        "0, because the basket was used"
      ],
      "right": 1,
      "why": "The fixture ran again, so the added tea is gone."
    },
    {
      "ask": "Which name does a test file need?",
      "options": [
        "tracker_test_file.py",
        "test_tracker.py",
        "tracker.txt"
      ],
      "right": 1,
      "why": "pytest looks for files that start with test_ or end with _test.py."
    },
    {
      "ask": "What does a fixture return its value to?",
      "options": [
        "The test that lists its name",
        "Every file in the project",
        "The terminal"
      ],
      "right": 0,
      "why": "pytest passes the value in as an argument."
    }
  ]
};
