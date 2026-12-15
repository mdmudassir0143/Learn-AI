import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 9,
  title: "Grouping and totalling transactions",
  skill: "Grouping and totals",
  topics: [
    {
      short: "Group rows in a dictionary",
      head: "A dictionary adds up rows that belong to the same group",
      concept: [
        "Grouping means adding up the rows that share something, such as a category. Use a dictionary: the key is the group, and the value is that group's total so far.",
        "totals[key] = totals.get(key, 0) + amount adds an amount to its group. The first time a key appears, get gives 0, so the group starts from nothing.",
      ],
      why: "A separate variable for each category quietly misses any category you didn't plan for.",
      whyCode: `food = 0
travel = 0
for name, paise, category in expenses:
    if category == "food":
        food = food + paise
    elif category == "travel":
        travel = travel + paise
    # an expense in "rent" is silently left out`,
      example: `expenses = [("Tea", 2050, "food"), ("Bus", 3000, "travel"), ("Lunch", 12000, "food")]
totals = {}
for name, paise, category in expenses:
    totals[category] = totals.get(category, 0) + paise
print(totals)`,
      walk: [
        [[0], "Three expenses, each with a name, an amount and a category."],
        [[1], "An empty dictionary for the totals."],
        [[2, 3], "Tea: food isn't a key yet, so get gives 0, and food becomes 2050. Bus: travel becomes 3000. Lunch: food is 2050 + 12000."],
        [[4], "It prints {'food': 14050, 'travel': 3000}."],
      ],
      realTitle: "billing customers for AI usage",
      real: "An AI service records every call with the customer and the tokens used. At the end of the month it adds up the tokens per customer to send each one a bill.",
      realCode: `calls = [("acme", 1200), ("zen", 300), ("acme", 800), ("zen", 4500)]

usage = {}
for customer, tokens in calls:
    usage[customer] = usage.get(customer, 0) + tokens

for customer, tokens in usage.items():
    print(f"{customer}: {tokens:,} tokens")`,
      realNote: "However many customers there are, the code stays the same. A new customer simply becomes a new key.",
      uses: ["Spending per month", "Errors per page of a website", "Votes for each answer in a poll"],
      slip: "You add to a group before it exists.",
      slipCode: `totals = {}
totals["food"] += 2050`,
      slipSee: "KeyError: 'food'",
      slipFix: "+= means add to what is already there, and nothing is there yet. Write totals[\"food\"] = totals.get(\"food\", 0) + 2050.",
      q: { ask: "totals = {\"food\": 100}. After totals[\"food\"] = totals.get(\"food\", 0) + 50, what is totals[\"food\"]?", options: ["150", "50", "100"], right: 0, why: "get finds 100, and 50 is added." },
      remember: "Group with a dictionary: the key is the group, and each total starts from get(key, 0).",
      checks: { example: { prints: "{'food': 14050, 'travel': 3000}" }, real: { prints: "acme: 2,000 tokens\nzen: 4,800 tokens" }, slip: { error: "KeyError: 'food'" } },
    },
    {
      short: "Running totals",
      head: "A running total is the sum so far, after each row",
      concept: [
        "A running total is the sum after each row, such as your balance after every payment. Keep one variable, add each amount to it inside the loop, and print or store the value each time.",
        "Store the running totals in a list when you need them later, for example to find the day you went over budget or to draw a chart.",
      ],
      why: "The final total tells you where you ended up, not when things went wrong.",
      whyCode: `daily = [500, 800, 4000, 300]
print(sum(daily))   # 5600, but on which day did you pass 5000?`,
      example: `daily = [500, 800, 4000, 300]
so_far = 0
history = []
for amount in daily:
    so_far = so_far + amount
    history.append(so_far)
print(history)`,
      walk: [
        [[0], "What was spent on each of four days."],
        [[1, 2], "The total starts at 0, before the loop, with an empty list to remember each value."],
        [[3, 4, 5], "Each day's amount is added, and the new total is stored: 500, then 1300, 5300 and 5600."],
        [[6], "It prints [500, 1300, 5300, 5600]. Day three is where 5000 was passed."],
      ],
      realTitle: "a bank statement",
      real: "A statement shows the balance after each transaction. Money coming in is positive and money going out is negative.",
      realCode: `balance = 10000
changes = [-2500, 50000, -12000, -800]

for change in changes:
    balance = balance + change
    print(f"{change:+,}  balance {balance:,}")`,
      realNote: ":+ shows a plus or minus sign. Each line can be checked against the one above it, which is how people spot mistakes on a statement.",
      uses: ["Showing a wallet balance after each payment", "Counting the tokens used so far in an AI conversation", "Stopping a job once it reaches a limit"],
      slip: "You reset the total inside the loop.",
      slipCode: `daily = [500, 800, 4000]
for amount in daily:
    so_far = 0
    so_far = so_far + amount
print(so_far)`,
      slipSee: "4000",
      slipFix: "set so_far = 0 once, before the loop. Inside the loop it starts again every round, so only the last amount is left.",
      q: { ask: "What are the running totals of [10, 20, 30]?", options: ["[10, 30, 60]", "[10, 20, 30]", "60"], right: 0, why: "10, then 10 + 20, then 30 + 30." },
      remember: "Start the total before the loop, add inside it, and keep each value if you need it later.",
      checks: { example: { prints: "[500, 1300, 5300, 5600]" }, real: { prints: "-2,500  balance 7,500\n+50,000  balance 57,500\n-12,000  balance 45,500\n-800  balance 44,700" }, slip: { prints: "4000" } },
    },
    {
      short: "Check totals by hand",
      head: "Check every total in two ways: by hand and in code",
      concept: [
        "Totals are easy to get slightly wrong: a missed row, a category spelled two ways, an amount counted twice. A report with wrong numbers looks exactly like one with right numbers.",
        "So check them twice. By hand: add three or four rows on paper and compare. In code: the group totals must add up to the total of all rows. sum(list) adds up a list, and assert condition stops the program with AssertionError when the condition is false, so a wrong total can't slip through.",
      ],
      why: "Looking at a printed result can't tell you whether a row is missing.",
      whyCode: `totals = {"food": 14050, "travel": 3000}
print(totals)   # looks fine, but is a row missing?`,
      example: `expenses = [("Tea", 2050, "food"), ("Bus", 3000, "travel"), ("Lunch", 12000, "food")]
totals = {}
for name, paise, category in expenses:
    totals[category] = totals.get(category, 0) + paise

grand = sum([paise for name, paise, category in expenses])
assert sum(totals.values()) == grand
print("Checked:", grand)`,
      walk: [
        [[0, 1, 2, 3], "The same grouping as in the first topic."],
        [[5], "A comprehension lists every amount, and sum adds them up: 17050."],
        [[6], "totals.values() gives just the group totals. Their sum must match. If it didn't, the program would stop here."],
        [[7], "The check passed, so it prints Checked: 17050."],
      ],
      realTitle: "paying sellers on a marketplace",
      real: "Before paying its sellers, a marketplace checks that the payouts plus its fees equal what customers paid. If they don't, nobody is paid until someone looks.",
      realCode: `orders = [("seller-a", 10000), ("seller-b", 25000), ("seller-a", 5000)]
fee_percent = 10

paid_by_customers = sum([amount for seller, amount in orders])
payouts = {}
fees = 0
for seller, amount in orders:
    fee = amount * fee_percent // 100
    fees = fees + fee
    payouts[seller] = payouts.get(seller, 0) + amount - fee

assert sum(payouts.values()) + fees == paid_by_customers
print(payouts, fees)`,
      realNote: "The assert line is the business rule written as code. A change that breaks the rule stops the payout instead of paying the wrong amounts.",
      uses: ["Checking that imported rows match the file's row count", "Making sure an AI-written summary kept every invoice", "Comparing your totals with your bank statement"],
      slip: "A category is spelled two ways.",
      slipCode: `expenses = [("Tea", 2050, "food"), ("Lunch", 12000, "Food")]
totals = {}
for name, paise, category in expenses:
    totals[category] = totals.get(category, 0) + paise
print(totals)`,
      slipSee: "{'food': 2050, 'Food': 12000}",
      slipFix: "clean each key before grouping: category.strip().lower().",
      q: { ask: "total is 90. What happens on the line assert total == 100?", options: ["The program stops with AssertionError", "It prints False and carries on", "total becomes 100"], right: 0, why: "assert stops the program when its condition is false." },
      remember: "Check that the group totals add up to the overall total, and check a small sample by hand.",
      checks: { example: { prints: "Checked: 17050" }, real: { prints: "{'seller-a': 13500, 'seller-b': 22500} 4000" }, slip: { prints: "{'food': 2050, 'Food': 12000}" } },
    },
  ],
  restText: "Data tools such as pandas group and total a table in one line. You'll know what they do, because you've done it by hand.",
  later: [
    { name: "Saving totals to a file", why: "For keeping your data between runs.", when: "Lesson 15" },
    { name: "Testing totals with pytest", why: "For checking totals automatically after every change.", when: "Lesson 18" },
  ],
  skip: [
    { name: "itertools.groupby", why: "It needs sorted data and is easy to misuse. A dictionary is clearer." },
    { name: "Counter and defaultdict", why: "Shortcuts for the same pattern." },
    { name: "Charts", why: "Printed totals are enough this week." },
  ],
  exercise: {
    kind: "code",
    title: "Summarise transactions",
    text: "Finish summarize(expenses) so it returns the total for each category, with categories cleaned by strip() and lower(). Then add an assert after the call, checking that the category totals add up to the total of all expenses.",
    file: "summary.py",
    starter: `expenses = [
    ("Tea", 2050, "food"),
    ("Bus", 3000, "travel"),
    ("Lunch", 12000, " Food"),
    ("Cab", 25000, "Travel "),
]

def summarize(expenses):
    totals = {}
    # Add each expense to its category, cleaned with strip() and lower()
    return totals

totals = summarize(expenses)
# Check that the totals add up

for category, paise in totals.items():
    print(f"{category}: ₹{paise / 100:.2f}")
`,
    answer: `expenses = [
    ("Tea", 2050, "food"),
    ("Bus", 3000, "travel"),
    ("Lunch", 12000, " Food"),
    ("Cab", 25000, "Travel "),
]

def summarize(expenses):
    totals = {}
    for name, paise, category in expenses:
        key = category.strip().lower()
        totals[key] = totals.get(key, 0) + paise
    return totals

totals = summarize(expenses)
assert sum(totals.values()) == sum([paise for name, paise, category in expenses])

for category, paise in totals.items():
    print(f"{category}: ₹{paise / 100:.2f}")
`,
    hints: ["Loop with for name, paise, category in expenses: and clean the category with key = category.strip().lower().", "Inside the loop: totals[key] = totals.get(key, 0) + paise.", "After the call: assert sum(totals.values()) == sum([paise for name, paise, category in expenses])"],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "summarize(expenses) should return {'food': 14050, 'travel': 28000}. Clean each category with strip() and lower().", test: "summarize(expenses) == {'food': 14050, 'travel': 28000}" },
      { say: "summarize should work for any list: summarize([(\"Pen\", 500, \" Office\")]) should be {'office': 500}.", test: "summarize([('Pen', 500, ' Office')]) == {'office': 500} and summarize([]) == {}" },
      { say: "Add an assert after the call that checks the category totals add up to the total of all expenses.", test: "'assert' in code.split('totals = summarize')[1]" },
      { say: "It should print food: ₹140.50, then travel: ₹280.00.", test: "out.strip().splitlines() == ['food: ₹140.50', 'travel: ₹280.00']" },
    ] }],
  },
  build: {
    title: "Your transaction summary",
    text: "This completes week 2's goal: a transaction summary script built from small functions.",
    needsComputer: true,
    steps: "git switch main\ngit pull\ngit switch -c summary\npython tracker.py",
    tasks: ["Add summarize(expenses), which returns the total for each category", "Print each category's total, then the overall total", "Add an assert that the category totals add up to the overall total", "Check one category's total by hand, with three or four expenses", "Commit, push, open a pull request and merge it"],
    proof: { label: "Paste your tracker's summary", help: "The category totals and the overall total are enough." },
  },
  check: [
    { ask: "Where should a group's total start from?", options: ["totals.get(category, 0)", "totals[category]", "sum(totals)"], right: 0, why: "get gives 0 the first time a category appears." },
    { ask: "The category totals are 300 and 200, and all the rows add up to 600. What does that tell you?", options: ["A row is missing from a group, or counted wrongly", "Everything is fine", "The overall total is always bigger"], right: 0, why: "The groups must add up to the whole." },
  ],
  explain: "How does your tracker work out each category's total, and how do you know the totals are right?",
  practice: [
    { ask: "What does sum([1, 2, 3]) give?", options: ["6", "3", "[1, 2, 3]"], right: 0, why: "sum adds up a list of numbers." },
    { ask: "Where does so_far = 0 belong for a running total?", options: ["Before the loop", "Inside the loop", "After the loop"], right: 0, why: "Inside the loop, it would start again every round." },
    { ask: "Why clean categories with strip().lower() before grouping?", options: ["So \"Food \" and \"food\" become one group", "To make the program faster", "Python needs keys in small letters"], right: 0, why: "Otherwise one category is split into several." },
  ],
};
