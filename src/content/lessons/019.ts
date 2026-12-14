import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  "n": 19,
  "title": "Split your tracker into clean modules",
  "skill": "Modules",
  "topics": [
    {
      "short": "Import your own file",
      "head": "A module is a file you can import",
      "concept": [
        "Every .py file is a module. Its name is the file name without .py, so prices.py is the module prices.",
        "import does two things. It runs the file once to create its functions, then makes the names you asked for available in your own file. If another file imports the same module later, Python reuses what it already loaded."
      ],
      "why": "Without modules, you would copy with_fee into every file that needs it. When the fee changes, it is easy to miss a copy.",
      "whyCode": "# shop.py\ndef with_fee(price):\n    return price + 10\n\n# report.py\ndef with_fee(price):\n    # which one is right?\n    return price + 12",
      "example": "# prices.py\ndef with_fee(price):\n    return price + 10\n\n# shop.py\nfrom prices import with_fee\nprint(with_fee(100))  # 110",
      "walk": [
        [
          [
            5
          ],
          "You run shop.py. Python reads the import line and looks for prices.py."
        ],
        [
          [
            1,
            2
          ],
          "It runs prices.py once. That creates the with_fee function."
        ],
        [
          [
            5
          ],
          "The name with_fee is now ready to use in shop.py."
        ],
        [
          [
            6
          ],
          "with_fee(100) returns 110, and print shows it."
        ]
      ],
      "realTitle": "one fee rule in a payments app",
      "real": "Checkout shows the customer a fee, and the monthly report adds up the same fees. Both must use the same rule, so it lives in one module.",
      "realCode": "# fees.py\ndef card_fee(amount):\n    return round(amount * 0.02, 2)\n\n# checkout.py\nfrom fees import card_fee\n\ndef total_to_pay(amount):\n    return amount + card_fee(amount)\n\n# report.py\nfrom fees import card_fee\n\ndef total_fees(payments):\n    return sum(card_fee(p) for p in payments)",
      "realNote": "When the fee changes from 2% to 3%, you edit one line in fees.py. Checkout and the report both follow.",
      "uses": [
        "Login checks shared by every API route",
        "One file that holds your AI prompts",
        "Settings such as the database address"
      ],
      "slip": "You add .py to the name in the import line.",
      "slipCode": "import prices.py",
      "slipSee": "ModuleNotFoundError: No module named 'prices.py'; 'prices' is not a package",
      "slipFix": "leave out .py and write import prices.",
      "q": {
        "ask": "What lets shop.py use with_fee?",
        "options": [
          "Both files are open",
          "The import line",
          "The print line"
        ],
        "right": 1,
        "why": "The import makes that function available in shop.py."
      },
      "remember": "Import the file name without .py, then use the functions you named.",
      "link": {
        "name": "the opening part of \"Modules\" in the Python tutorial",
        "time": "2 minutes",
        "url": "https://docs.python.org/3/tutorial/modules.html#modules"
      }
    },
    {
      "short": "One job per file",
      "head": "Give each file one job",
      "concept": [
        "A file has one job when you can describe it in a few words, such as \"reads and writes expenses\". Programmers call this separation of concerns.",
        "Other files use its functions without knowing how they work inside. As long as load still takes a file name and returns a list, you can rewrite everything inside it and nothing else has to change."
      ],
      "why": "When reading files, doing sums and printing are mixed together, every small change risks breaking something else.",
      "whyCode": "# tracker.py does everything\nwith open(\"expenses.json\") as f:\n    expenses = json.load(f)\nprint(len(expenses))\n# the same file code again in every command",
      "example": "# storage.py\nimport json\n\ndef load(file):\n    with open(file) as f:\n        return json.load(f)\n\n# tracker.py\nfrom storage import load\n\nexpenses = load(\"expenses.json\")\nprint(len(expenses))",
      "walk": [
        [
          [
            8
          ],
          "You run tracker.py. It asks storage.py for the load function."
        ],
        [
          [
            10
          ],
          "tracker.py calls load with a file name. It does not know how the file is read."
        ],
        [
          [
            4,
            5
          ],
          "storage.py opens the file and turns the JSON into a Python list."
        ],
        [
          [
            10
          ],
          "The list comes back and is kept in expenses."
        ],
        [
          [
            11
          ],
          "tracker.py prints how many expenses there are. Printing is its job."
        ]
      ],
      "realTitle": "moving customer documents to the cloud",
      "real": "A document app first saves uploads on one computer. Later it moves them to cloud storage such as Amazon S3. Only storage.py knows where files are kept.",
      "realCode": "# storage.py\nfrom pathlib import Path\n\nFOLDER = Path(\"uploads\")\n\ndef save_document(name, data):\n    FOLDER.mkdir(exist_ok=True)\n    (FOLDER / name).write_bytes(data)\n\n# upload.py\nfrom storage import save_document\n\ndef handle_upload(name, data):\n    if not name.endswith(\".pdf\"):\n        raise ValueError(\"PDF files only\")\n    save_document(name, data)",
      "realNote": "To move to S3, you rewrite the inside of save_document. upload.py doesn't change.",
      "uses": [
        "Keeping AI model calls in one file, so you can switch models",
        "Keeping database queries apart from API routes",
        "Keeping email sending in its own file"
      ],
      "slip": "Each file imports the other one.",
      "slipCode": "# storage.py\nfrom tracker import FILE\n\n# tracker.py\nfrom storage import load",
      "slipSee": "ImportError: cannot import name 'load' from partially initialized module 'storage' (most likely due to a circular import)",
      "slipFix": "let tracker.py import storage.py, never the other way round. Pass the file name in when you call load.",
      "q": {
        "ask": "You switch from JSON to a database later. Which file should change most?",
        "options": [
          "storage.py",
          "tracker.py",
          "Every file equally"
        ],
        "right": 0,
        "why": "Storage has its own file, so the change stays there."
      },
      "remember": "One job per file, and imports go in one direction."
    },
    {
      "short": "Run only when started",
      "head": "Run code only when you start the file",
      "concept": [
        "Python gives every file a variable called __name__. In the file you start, its value is \"__main__\". In a file that was imported, its value is the module name, such as \"tracker\".",
        "So if __name__ == \"__main__\": asks: was this file started directly? The code under it runs only when the answer is yes. The functions above it can still be imported by any file."
      ],
      "why": "A test needs your functions, not the whole program. Without the if line, importing tracker.py would start the program in the middle of your tests.",
      "whyCode": "# tracker.py\ndef main():\n    print(\"Expense tracker\")\n\n# also runs when a test\n# imports this file\nmain()",
      "example": "# tracker.py\ndef main():\n    print(\"Expense tracker\")\n\nif __name__ == \"__main__\":\n    main()",
      "walk": [
        [
          [
            1,
            2
          ],
          "You run python tracker.py. Python creates main but does not run it yet."
        ],
        [
          [
            4
          ],
          "Python sets __name__ to \"__main__\" for the file you started, so this is true."
        ],
        [
          [
            5
          ],
          "main() runs and prints Expense tracker."
        ],
        [
          [
            4
          ],
          "Now a test imports the file instead. This time __name__ is \"tracker\", so the if is false and nothing prints."
        ]
      ],
      "realTitle": "a nightly payment reminder job",
      "real": "Every night a script emails customers with late invoices. Your API also needs one function from that script. Importing it must never send the emails.",
      "realCode": "# reminders.py\ndef is_late(invoice, today):\n    return not invoice[\"paid\"] and invoice[\"due\"] < today\n\ndef send_all():\n    print(\"Sending reminders to customers\")\n\nif __name__ == \"__main__\":\n    send_all()\n\n# api.py\n# this import sends nothing\nfrom reminders import is_late",
      "realNote": "The nightly job runs python reminders.py and sends the emails. The API imports is_late, and no email goes out.",
      "uses": [
        "A script that loads documents into an AI search index",
        "A database clean-up job",
        "A command-line tool whose functions you also test"
      ],
      "slip": "You leave out the underscores around main.",
      "slipCode": "if __name__ == \"main\":\n    main()",
      "slipSee": "nothing at all. The program ends without an error.",
      "slipFix": "write \"__main__\", with two underscores on each side.",
      "q": {
        "ask": "A test imports tracker.py. Does main() run?",
        "options": [
          "Yes, every time",
          "No, only when you run tracker.py itself",
          "Only if the test passes"
        ],
        "right": 1,
        "why": "__name__ equals \"__main__\" only in the file you start."
      },
      "remember": "Start-up code goes under if __name__ == \"__main__\":",
      "link": {
        "name": "\"Executing modules as scripts\" in the Python tutorial",
        "time": "1 minute",
        "url": "https://docs.python.org/3/tutorial/modules.html#executing-modules-as-scripts"
      }
    }
  ],
  "restText": "The tutorial covers more than you need today. You've covered what this lesson uses.",
  "later": [
    {
      "name": "Packages",
      "why": "You met these in lesson 10. You will use them when your API has several files.",
      "when": "Lesson 22"
    }
  ],
  "skip": [
    {
      "name": "The module search path",
      "why": "Look this up only if an import fails."
    },
    {
      "name": "Compiled Python files",
      "why": "Python creates and updates these for you."
    },
    {
      "name": "import *",
      "why": "It hides where names come from."
    }
  ],
  "exercise": {
    "kind": "code",
    "mode": "script",
    "files": {
      "storage.py": "import json\n\ndef save(file, expenses):\n    with open(file, \"w\") as f:\n        json.dump(expenses, f)\n\ndef load(file):\n    with open(file) as f:\n        return json.load(f)\n",
      "expenses.json": "[{\"item\": \"Tea\", \"amount\": 20}]"
    },
    "runs": [
      {
        "checks": [
          {
            "say": "Bring both save and load into tracker.py.",
            "test": "callable(save) and callable(load)"
          },
          {
            "say": "Import them from storage.py. Do not write them again here.",
            "test": "'def ' not in code"
          },
          {
            "say": "The new expense should be added.",
            "test": "len(expenses) == 2 and expenses[-1]['item'] == 'Bus'"
          }
        ]
      }
    ],
    "title": "Connect the two files",
    "text": "save and load now live in storage.py. Add the line that brings both into tracker.py.",
    "file": "tracker.py",
    "starter": "# Import save and load here\n\nexpenses = load(\"expenses.json\")\nexpenses.append({\"item\": \"Bus\", \"amount\": 35})\nsave(\"expenses.json\", expenses)\n",
    "answer": "from storage import save, load\n\nexpenses = load(\"expenses.json\")\nexpenses.append({\"item\": \"Bus\", \"amount\": 35})\nsave(\"expenses.json\", expenses)\n",
    "hints": [
      "The line starts with from.",
      "Name the module without .py at the end.",
      "Separate the two function names with a comma."
    ],
    "runLabel": "Run program"
  },
  "build": {
    "title": "Finish your tested expense tracker",
    "text": "This completes week 4's goal: a tested command-line tracker that saves to JSON.",
    "tasks": [
      "Move saving and loading into storage.py",
      "Run every test again",
      "Update the README, then commit and push"
    ],
    "needsComputer": true
  },
  "check": [
    {
      "ask": "Why keep file handling in its own module?",
      "options": [
        "You can change it in one place",
        "Python requires it",
        "It hides errors"
      ],
      "right": 0,
      "why": "The rest of the program does not need to change."
    },
    {
      "ask": "What should you do after each small move?",
      "options": [
        "Delete the old tests",
        "Wait until everything is moved",
        "Run the tests"
      ],
      "right": 2,
      "why": "You will know straight away which move broke something."
    }
  ],
  "explain": "Follow one expense from the command you type to the JSON file.",
  "practice": [
    {
      "ask": "What does from storage import save do?",
      "options": [
        "Copies storage.py",
        "Makes save ready to use here",
        "Runs your tests"
      ],
      "right": 1,
      "why": "import makes the name available in this file."
    },
    {
      "ask": "Which line keeps code from running on import?",
      "options": [
        "if __name__ == \"__main__\":",
        "import main",
        "def main():"
      ],
      "right": 0,
      "why": "It is true only in the file you start."
    },
    {
      "ask": "Two files import each other. What is the usual fix?",
      "options": [
        "Delete one",
        "Make imports go one way",
        "Rename both"
      ],
      "right": 1,
      "why": "Circular imports stop Python from loading the names."
    }
  ]
};
