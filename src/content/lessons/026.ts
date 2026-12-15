import type { Lesson } from "@/lib/types";
import { SETUP_FILES } from "../sql";

const files = SETUP_FILES;

export const lesson: Lesson = {
  n: 26,
  title: "Joins and aggregation",
  skill: "SQL",
  topics: [
    {
      short: "INNER and LEFT JOIN",
      head: "A join combines rows from two tables that belong together",
      concept: [
        "documents.vendor_id holds the id of a row in vendors. JOIN vendors ON documents.vendor_id = vendors.id puts each document next to its vendor, so one row has the title and the vendor's name. Short names make this readable: FROM documents d JOIN vendors v, then d.title and v.name.",
        "JOIN, also called INNER JOIN, keeps only documents that have a matching vendor. LEFT JOIN keeps every row of the left table, the one after FROM, and fills the vendor's columns with NULL when there's no match.",
      ],
      why: "Data is split into tables so each fact is stored once: a vendor's name lives in one row, not on every invoice. Joins put it back together when you read.",
      whyCode: `SELECT d.title, v.name
FROM documents d
JOIN vendors v ON d.vendor_id = v.id;`,
      example: `from setup import db, show

show(db.execute("""
    SELECT d.title, v.name
    FROM documents d
    JOIN vendors v ON d.vendor_id = v.id
    WHERE d.paid = 0
    ORDER BY d.id
""").fetchall())`,
      walk: [
        [[4, 5], "d and v are short names. ON says which column connects the two tables."],
        [[6], "Unpaid documents only."],
        [[2], "Four rows. The unpaid bank statement has no vendor, so JOIN drops it."],
      ],
      realTitle: "a list that must show every document",
      real: "The documents screen must show every document, including bank statements with no vendor. LEFT JOIN keeps them and shows the vendor as empty.",
      realCode: `from setup import db, show

show(db.execute("""
    SELECT d.title, v.name
    FROM documents d
    LEFT JOIN vendors v ON d.vendor_id = v.id
    WHERE d.paid = 0
    ORDER BY d.id
""").fetchall())`,
      realNote: "Python prints SQL's NULL as None.",
      uses: ["Documents with their vendor's name", "Orders with their customer", "Chat messages with their author"],
      slip: "You list two tables without saying how they connect.",
      slipCode: `from setup import db

print(db.execute("SELECT COUNT(*) FROM documents, vendors").fetchone())`,
      slipSee: "(32,)",
      slipFix: "with no ON, every document is paired with every vendor: 8 times 4 is 32 rows. Use JOIN ... ON d.vendor_id = v.id.",
      q: { ask: "A document has no vendor. Which join still shows it?", options: ["documents LEFT JOIN vendors", "documents JOIN vendors", "Neither"], right: 0, why: "LEFT JOIN keeps every row of the left table." },
      remember: "JOIN keeps matches only. LEFT JOIN keeps every row on the left, with NULL where nothing matches. Always write ON.",
      link: { name: "PostgreSQL tutorial: joins between tables", url: "https://www.postgresql.org/docs/current/tutorial-join.html", time: "10 min" },
      checks: {
        example: { files, prints: "Internet, January | City Telecom\nFebruary electricity | Bright Power\nDesk lamps | Acme Supplies\nInternet, February | City Telecom" },
        real: { files, prints: "Internet, January | City Telecom\nFebruary electricity | Bright Power\nBank statement, January | None\nDesk lamps | Acme Supplies\nInternet, February | City Telecom" },
        slip: { files, prints: "(32,)" },
      },
    },
    {
      short: "GROUP BY, COUNT and SUM",
      head: "GROUP BY turns many rows into one row per group, with totals",
      concept: [
        "GROUP BY v.name makes one result row per vendor. In the SELECT, COUNT(*) counts the rows in each group, and SUM(d.amount_paise) adds them up. AVG, MIN and MAX work the same way.",
        "Every column in the SELECT must either be in the GROUP BY or be inside a function like COUNT. COUNT(*) counts rows; COUNT(d.id) counts only rows where d.id isn't NULL, which matters after a LEFT JOIN.",
      ],
      why: "Totals per vendor, per month or per user come from the database in one query. Fetching every row and adding up in Python is slower and gets slower as data grows.",
      whyCode: `SELECT v.name, SUM(d.amount_paise)
FROM documents d JOIN vendors v ON d.vendor_id = v.id
GROUP BY v.name;`,
      example: `from setup import db, show

show(db.execute("""
    SELECT v.name, COUNT(*) AS documents, SUM(d.amount_paise) AS total
    FROM documents d
    JOIN vendors v ON d.vendor_id = v.id
    GROUP BY v.name
    ORDER BY total DESC
""").fetchall())`,
      walk: [
        [[6], "One group per vendor name."],
        [[3], "For each group: its name, how many documents, and their total."],
        [[7], "Biggest total first. You can sort by the name you gave with AS."],
      ],
      realTitle: "vendors with no documents yet",
      real: "A vendor screen shows how many documents each vendor has, including new vendors with none. LEFT JOIN from vendors keeps them, and COUNT(d.id) gives them 0.",
      realCode: `from setup import db, show

show(db.execute("""
    SELECT v.name, COUNT(d.id) AS documents
    FROM vendors v
    LEFT JOIN documents d ON d.vendor_id = v.id
    GROUP BY v.id, v.name
    ORDER BY v.id
""").fetchall())`,
      realNote: "Delta Couriers has no documents, so it shows 0.",
      uses: ["Spending per vendor", "Documents per month", "Messages per user"],
      slip: "You count with COUNT(*) after a LEFT JOIN.",
      slipCode: `from setup import db, show

show(db.execute("""
    SELECT v.name, COUNT(*)
    FROM vendors v
    LEFT JOIN documents d ON d.vendor_id = v.id
    GROUP BY v.id, v.name
    ORDER BY v.id
""").fetchall()[3:])`,
      slipSee: "Delta Couriers | 1",
      slipFix: "the LEFT JOIN made one row for Delta Couriers with NULL document columns, and COUNT(*) counts that row. COUNT(d.id) skips NULLs and gives 0.",
      q: { ask: "What does SUM(d.amount_paise) with GROUP BY v.name give?", options: ["One total per vendor", "One total for everything", "The largest amount"], right: 0, why: "One row per group." },
      remember: "GROUP BY the thing you want one row per. COUNT, SUM, AVG for the rest. COUNT(column) after a LEFT JOIN.",
      checks: {
        example: { files, prints: "Acme Supplies | 3 | 1545000\nBright Power | 2 | 992000\nCity Telecom | 2 | 299800" },
        real: { files, prints: "Acme Supplies | 3\nBright Power | 2\nCity Telecom | 2\nDelta Couriers | 0" },
        slip: { files, prints: "Delta Couriers | 1" },
      },
    },
    {
      short: "HAVING",
      head: "HAVING filters groups, after they're added up",
      concept: [
        "WHERE filters rows before grouping. HAVING filters groups after: HAVING SUM(d.amount_paise) > 280000 keeps only the vendors whose total is over 2,800 rupees.",
        "The order inside the database is: FROM and JOIN, then WHERE, then GROUP BY, then HAVING, then ORDER BY and LIMIT. So WHERE can't use SUM, because the groups don't exist yet.",
      ],
      why: "Questions such as \"vendors we owe more than 2,800 rupees\" need the total before they can filter. HAVING is how you ask them.",
      whyCode: `... GROUP BY v.name HAVING SUM(d.amount_paise) > 280000`,
      example: `from setup import db, show

show(db.execute("""
    SELECT v.name, SUM(d.amount_paise) AS unpaid
    FROM documents d
    JOIN vendors v ON d.vendor_id = v.id
    WHERE d.paid = 0
    GROUP BY v.name
    HAVING SUM(d.amount_paise) > 280000
    ORDER BY v.name
""").fetchall())`,
      walk: [
        [[6], "First keep unpaid rows."],
        [[7], "Then group them by vendor."],
        [[8], "Then keep only groups whose total is over 280000 paise."],
        [[2], "Acme's unpaid total is 260000, so only Bright Power and City Telecom are left."],
      ],
      realTitle: "spotting duplicate invoices",
      real: "The same vendor billing the same amount twice is worth a second look. Grouping by vendor and amount, then keeping groups with more than one row, finds them.",
      realCode: `from setup import db, show

show(db.execute("""
    SELECT v.name, d.amount_paise, COUNT(*) AS times
    FROM documents d
    JOIN vendors v ON d.vendor_id = v.id
    GROUP BY v.name, d.amount_paise
    HAVING COUNT(*) > 1
""").fetchall())`,
      realNote: "Here it's two monthly internet bills, which is fine. A person decides; the query just points them out.",
      uses: ["Vendors over a spending limit", "Possible duplicates", "Users with many failed logins"],
      slip: "You use SUM in WHERE.",
      slipCode: `from setup import db

db.execute("SELECT vendor_id FROM documents WHERE SUM(amount_paise) > 280000 GROUP BY vendor_id")`,
      slipSee: "misuse of aggregate",
      slipFix: "WHERE runs before grouping, so there's no total yet. Move the condition to HAVING. PostgreSQL says it as: aggregate functions are not allowed in WHERE.",
      q: { ask: "Which filters groups by their total?", options: ["HAVING", "WHERE", "ORDER BY"], right: 0, why: "HAVING runs after GROUP BY." },
      remember: "WHERE filters rows before grouping. HAVING filters groups after.",
      checks: {
        example: { files, prints: "Bright Power | 512000\nCity Telecom | 299800" },
        real: { files, prints: "City Telecom | 149900 | 2" },
        slip: { files, error: "misuse of aggregate" },
      },
    },
  ],
  restText: "Joins and GROUP BY are where SQL saves the most code: one query replaces loops, dictionaries and sums in Python.",
  later: [
    { name: "Changing data with INSERT, UPDATE and DELETE", why: "So far you've only read.", when: "Lesson 27" },
    { name: "Why tables are split this way", why: "Designing keys and relationships.", when: "Lesson 30" },
  ],
  skip: [
    { name: "RIGHT and FULL OUTER JOIN", why: "LEFT JOIN with the tables swapped covers the same need." },
    { name: "Self joins and CROSS JOIN", why: "Rare in app code." },
    { name: "ROLLUP and CUBE", why: "For reports with subtotals; not needed now." },
  ],
  exercise: {
    kind: "code",
    title: "Unpaid documents by city",
    text: "Write QUERY so it returns, for each vendor city, the number of unpaid documents and their total amount_paise. Keep only cities with at least two unpaid documents.",
    file: "query.py",
    files,
    starter: `from setup import db, show

QUERY = """
SELECT *
FROM documents
"""

rows = db.execute(QUERY).fetchall()
show(rows)
`,
    answer: `from setup import db, show

QUERY = """
SELECT v.city, COUNT(*) AS unpaid, SUM(d.amount_paise) AS total
FROM documents d
JOIN vendors v ON d.vendor_id = v.id
WHERE d.paid = 0
GROUP BY v.city
HAVING COUNT(*) >= 2
"""

rows = db.execute(QUERY).fetchall()
show(rows)
`,
    hints: ["The city is in vendors, so JOIN vendors v ON d.vendor_id = v.id.", "WHERE d.paid = 0, then GROUP BY v.city.", "SELECT v.city, COUNT(*), SUM(d.amount_paise), and HAVING COUNT(*) >= 2."],
    mode: "script",
    runLabel: "Run query",
    runs: [{ checks: [
      { say: "Return three columns: city, how many, and the total.", test: "all(len(r) == 3 for r in rows)" },
      { say: "Count only unpaid documents. Pune has 3 unpaid documents.", test: "any(r[0] == 'Pune' and r[1] == 3 for r in rows)" },
      { say: "Pune's unpaid total is 559800.", test: "any(r[0] == 'Pune' and r[2] == 559800 for r in rows)" },
      { say: "Mumbai has only one unpaid document, so HAVING should leave it out.", test: "rows == [('Pune', 3, 559800)]" },
    ] }],
  },
  build: {
    title: "Add vendors to your document API's database",
    text: "Split vendors into their own table in PostgreSQL and answer questions across both tables.",
    needsComputer: true,
    steps: "psql docs\n\\d documents\n\\d vendors",
    tasks: [
      "Check that your schema.sql has a vendors table and a vendor_id column on documents",
      "Write a query that lists every document with its vendor's name, including documents with no vendor",
      "Write a query for the total per vendor, biggest first",
      "Write a query that finds possible duplicate invoices",
      "Save the three queries in queries.sql, then commit and push",
    ],
    proof: { label: "Paste your total-per-vendor query and its result", help: "From psql." },
  },
  check: [
    { ask: "Why use LEFT JOIN for a list of every document?", options: ["So documents without a vendor still appear", "It's faster", "JOIN can't use ON"], right: 0, why: "JOIN drops rows with no match." },
    { ask: "Where does \"total over 2,800 rupees\" go?", options: ["HAVING SUM(amount_paise) > 280000", "WHERE SUM(amount_paise) > 280000", "ORDER BY 280000"], right: 0, why: "Totals exist only after GROUP BY." },
  ],
  explain: "Explain, in the order the database does it, how a query finds the vendors you owe more than 2,800 rupees.",
  practice: [
    { ask: "What happens to rows with no match in an INNER JOIN?", options: ["They're dropped", "They get NULLs", "They cause an error"], right: 0, why: "Only matches are kept." },
    { ask: "After a LEFT JOIN, which counts 0 for no matches?", options: ["COUNT(d.id)", "COUNT(*)", "SUM(*)"], right: 0, why: "COUNT(column) skips NULLs." },
    { ask: "Which runs first?", options: ["WHERE", "HAVING", "ORDER BY"], right: 0, why: "Rows are filtered before grouping." },
  ],
};
