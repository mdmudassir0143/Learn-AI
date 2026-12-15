import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 13,
  title: "Reading tracebacks and using a debugger",
  skill: "Debugging",
  topics: [
    {
      short: "Read from the bottom",
      head: "Read a traceback from the bottom up",
      concept: [
        "When Python stops with an error, it prints a traceback: the chain of calls that led there. The last line is the error itself, its type and message. The line above it is where it happened.",
        "Read the last line first, then the last line of your own code above it. Lines inside Python's own files, or a library's, are rarely where the mistake is; your call into them usually is.",
      ],
      why: "Reading a traceback from the top sends you to the first call, which is usually fine.",
      whyCode: `Traceback (most recent call last):
  File "tracker.py", line 9, in <module>     <- started here, not the problem
    report(expenses)
  File "tracker.py", line 5, in report
    print(rupees(e[1]))
  File "money.py", line 2, in rupees         <- the error is here
    return f"₹{paise / 100:,.2f}"
TypeError: unsupported operand type(s) for /: 'str' and 'int'`,
      example: `def rupees(paise):
    return f"₹{paise / 100:,.2f}"

def report(expenses):
    for name, paise in expenses:
        print(name, rupees(paise))

report([("Tea", 2050), ("Bus", "3000")])`,
      walk: [
        [[7], "Two expenses. The second amount is the text \"3000\", not a number."],
        [[5], "Tea prints fine: Tea ₹20.50."],
        [[1], "For Bus, \"3000\" / 100 fails. The last line reads TypeError: unsupported operand type(s) for /: 'str' and 'int'."],
        [[7], "The cause is the data passed in here, not the maths in rupees."],
      ],
      realTitle: "an API that sends back the wrong shape",
      real: "An AI API changed and now sends the tokens as text. The traceback ends inside your billing code, but the real fix is where the reply is read.",
      realCode: `reply = {"tokens": "812"}

def cost(tokens):
    return tokens * 2 / 1000

print(cost(int(reply["tokens"])))`,
      realNote: "int() at the edge, where data comes in, keeps the rest of the code simple.",
      uses: ["Every crash in your tracker", "Errors in CI logs", "A failed request in a FastAPI log"],
      slip: "You read only the top line of a long traceback.",
      slipCode: `def rupees(paise):
    return f"₹{paise / 100:,.2f}"

rupees("3000")`,
      slipSee: "TypeError: unsupported operand type(s) for /: 'str' and 'int'",
      slipFix: "the last line names the error. Here the input is a str, so find where the text came from and convert it with int() there.",
      q: { ask: "Which line of a traceback do you read first?", options: ["The last one", "The first one", "The middle one"], right: 0, why: "It names the error and its message." },
      remember: "Last line: what went wrong. Your last file above it: where to look.",
      checks: { example: { prints: "Tea ₹20.50", error: "TypeError: unsupported operand type(s) for /: 'str' and 'int'" }, real: { prints: "1.624" }, slip: { error: "TypeError: unsupported operand type(s) for /: 'str' and 'int'" } },
    },
    {
      short: "Set a breakpoint",
      head: "breakpoint() pauses your program so you can look inside",
      concept: [
        "Put breakpoint() on a line and run the program. It stops there and shows a (Pdb) prompt. Python's debugger, pdb, is now waiting, with all your variables as they are at that moment.",
        "Type a variable's name to see its value, or p expression to print anything, such as p len(expenses). Type c to continue running, or q to quit. Remove the breakpoint when you're done.",
      ],
      why: "Adding print lines means editing, running and deleting again, and you only see what you thought to print.",
      whyCode: `print("here 1")
print("expenses:", expenses)
print("here 2", total)
# ...and remember to delete them all later`,
      example: `def summarize(expenses):
    totals = {}
    for name, paise, category in expenses:
        breakpoint()
        totals[category] = totals.get(category, 0) + paise
    return totals

summarize([("Tea", 2050, "food"), ("Bus", 3000, "Travel ")])`,
      walk: [
        [[3], "The program stops here on every round of the loop."],
        [[2], "At (Pdb), type category to see \"food\". Type c to go on."],
        [[3], "Second stop: type p repr(category) to see 'Travel ', with its capital and space."],
        [[4], "Now you know why travel totals come out split. Type q, remove breakpoint(), and fix it."],
      ],
      realTitle: "a prompt that comes out wrong",
      real: "An AI feature gives strange answers. A breakpoint just before the model call lets you read the exact prompt your code built, with the real user data in it.",
      realCode: `def build_prompt(expenses):
    lines = [f"{n}: {p}" for n, p in expenses]
    prompt = "Summarise:\\n" + "\\n".join(lines)
    breakpoint()          # type: p prompt
    return prompt`,
      realNote: "Often the bug is in the text you send, not in the model.",
      uses: ["A total that's wrong for one row", "A loop that ends too early", "An API reply you don't understand"],
      slip: "You commit a breakpoint().",
      slipCode: `git diff
+        breakpoint()`,
      slipSee: "+        breakpoint()",
      slipFix: "read git diff before every commit and delete any breakpoint(). Left in, it freezes the program for whoever runs it next.",
      q: { ask: "At the (Pdb) prompt, what does c do?", options: ["Continues running until the next breakpoint", "Closes Python", "Clears the variables"], right: 0, why: "c is short for continue." },
      remember: "breakpoint() pauses; look at variables, c to continue, q to quit, then remove it.",
    },
    {
      short: "Step and inspect",
      head: "Step through code one line at a time",
      concept: [
        "At the (Pdb) prompt, n runs the next line and stops again. s steps into a function call on this line. l lists the code around where you are. pp prints a dictionary or list neatly.",
        "Your editor has the same debugger with buttons: click beside a line number to set a breakpoint, run in debug mode, and watch the variables panel change as you step.",
      ],
      why: "Guessing what a loop does by reading it is slower than watching it.",
      whyCode: `# reading and guessing:
for name, paise, category in expenses:
    key = category.strip()
    totals[key] = totals.get(key, 0) + paise
# "it looks right..."`,
      example: `(Pdb) l
  3         for name, paise, category in expenses:
  4  ->         key = category.strip()
  5             totals[key] = totals.get(key, 0) + paise
(Pdb) n
(Pdb) p key
'Travel'
(Pdb) pp totals
{'food': 2050}`,
      walk: [
        [[0, 1, 2, 3], "l shows the code. The arrow marks the line about to run."],
        [[4], "n runs that line."],
        [[5, 6], "key is 'Travel', with a capital T. strip() alone didn't lower it."],
        [[7, 8], "pp shows totals so far. The fix is category.strip().lower()."],
      ],
      realTitle: "following a request through an API",
      real: "A FastAPI endpoint returns the wrong invoice. Set a breakpoint in the route, send one request, and step with n through each line until a value differs from what you expected.",
      realCode: `(Pdb) n
(Pdb) p invoice_id
'12'
(Pdb) p type(invoice_id)
<class 'str'>`,
      realNote: "The id arrived as text, so a lookup with the number 12 found nothing.",
      uses: ["Watching a running total change", "Finding the round where a loop goes wrong", "Checking what a library returned"],
      slip: "You press n over a function you meant to look inside.",
      slipCode: `(Pdb) n
-> totals = summarize(expenses)
(Pdb) n
-> print(totals)`,
      slipSee: "-> print(totals)",
      slipFix: "use s on the line with the call to step into summarize. n runs the whole call as one step.",
      q: { ask: "Which command steps into a function on the current line?", options: ["s", "n", "c"], right: 0, why: "s is step; n runs the whole line." },
      remember: "n: next line. s: into the call. p and pp: look. l: where am I.",
    },
  ],
  restText: "Every developer spends real time debugging. Reading the last line first and using breakpoints instead of print saves most of it.",
  later: [
    { name: "Logging", why: "Records what happened when you weren't watching.", when: "Week 9" },
    { name: "Tests that catch bugs early", why: "So fewer bugs reach the debugger.", when: "Lesson 17" },
  ],
  skip: [
    { name: "Post-mortem debugging", why: "breakpoint() covers what you need now." },
    { name: "Remote debuggers", why: "For servers; not needed yet." },
    { name: "Profilers", why: "Those find slow code, not wrong code." },
  ],
  exercise: {
    kind: "code",
    title: "Fix it from the traceback",
    text: "Run this. It crashes. Read the last line of the traceback, find which data caused it, and fix the data where it is read, so every amount is an int before report uses it.",
    file: "report.py",
    starter: `rows = ["Tea,2050", "Bus,3000", "Lunch,12000"]

def read(rows):
    expenses = []
    for row in rows:
        name, paise = row.split(",")
        expenses.append((name, paise))
    return expenses

def rupees(paise):
    return f"₹{paise / 100:,.2f}"

for name, paise in read(rows):
    print(name, rupees(paise))
`,
    answer: `rows = ["Tea,2050", "Bus,3000", "Lunch,12000"]

def read(rows):
    expenses = []
    for row in rows:
        name, paise = row.split(",")
        expenses.append((name, int(paise)))
    return expenses

def rupees(paise):
    return f"₹{paise / 100:,.2f}"

for name, paise in read(rows):
    print(name, rupees(paise))
`,
    hints: ["The last line says / doesn't work on a str and an int.", "split gives text pieces, so paise is \"2050\", not 2050.", "Convert it where it's read: expenses.append((name, int(paise)))."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "read should return ints: read([\"Pen,500\"]) should be [('Pen', 500)].", test: "read(['Pen,500']) == [('Pen', 500)]" },
      { say: "Fix it in read, where the text comes in. rupees should stay the same.", test: "'int(' not in code.split('def rupees')[1].split('\\n\\n')[0]" },
      { say: "It should print Tea ₹20.50, Bus ₹30.00, Lunch ₹120.00.", test: "out.strip().splitlines() == ['Tea ₹20.50', 'Bus ₹30.00', 'Lunch ₹120.00']" },
    ] }],
  },
  build: {
    title: "Debug your own tracker",
    text: "Use the debugger on the project you've been building.",
    needsComputer: true,
    steps: "git switch main\ngit pull\npython tracker.py",
    tasks: ["Add breakpoint() inside your summarize loop and run the tracker", "Step through two rounds with n, and print the totals with pp", "Remove the breakpoint and check git diff shows nothing left", "Break something on purpose, read the traceback bottom up, and fix it"],
    proof: { label: "Paste the last line of the traceback you made", help: "And one sentence on where the fix went." },
  },
  check: [
    { ask: "A traceback ends in requests/models.py. Where should you look first?", options: ["The last line from your own files above it", "Inside requests", "The first line"], right: 0, why: "Your call into the library is usually the cause." },
    { ask: "You're paused at (Pdb). How do you see totals?", options: ["p totals", "print totals()", "show totals"], right: 0, why: "p prints any expression." },
  ],
  explain: "Describe a bug you found this week: what the traceback said, and how you found the line that caused it.",
  practice: [
    { ask: "Which command runs the next line in pdb?", options: ["n", "c", "q"], right: 0, why: "n is next." },
    { ask: "What does breakpoint() do?", options: ["Pauses and opens the debugger", "Stops the program for good", "Prints the variables"], right: 0, why: "It opens pdb at that line." },
    { ask: "What should you check before committing after debugging?", options: ["git diff for leftover breakpoint() lines", "That pdb is installed", "That the traceback is gone from the screen"], right: 0, why: "A leftover breakpoint freezes the program." },
  ],
};
