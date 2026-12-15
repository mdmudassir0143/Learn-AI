import type { Lesson } from "@/lib/types";
import { SETUP_FILES } from "../sql";

const files = SETUP_FILES;

export const lesson: Lesson = {
  n: 25,
  title: "SELECT, WHERE and ORDER BY",
  skill: "SQL",
  topics: [
    {
      short: "Choose columns",
      head: "SELECT names the columns you want; FROM names the table",
      concept: [
        "A database stores data in tables: rows of records, each with the same columns. The practice database here has a documents table (id, title, kind, amount_paise, issued_on, vendor_id, paid) and a vendors table (id, name, city). Open See setup.py in the exercise to see all of it.",
        "SELECT title, amount_paise FROM documents returns those two columns for every row. SELECT * returns all columns; use it to look around, but name the columns in your app's code. AS gives a column a new name in the result.",
      ],
      why: "SQL is how every app reads its data, and it's the same language whether the table holds 8 rows or 80 million.",
      whyCode: `SELECT title, amount_paise FROM documents;`,
      example: `from setup import db, show

rows = db.execute("""
    SELECT id, title, amount_paise / 100 AS rupees
    FROM documents
""").fetchall()
show(rows)`,
      walk: [
        [[0], "setup.py builds the practice database and a show() that prints one row per line."],
        [[3], "Three columns: id, title, and the amount turned into rupees, named rupees with AS."],
        [[4], "From the documents table."],
        [[5, 6], "fetchall() returns the rows as a list. show prints all eight."],
      ],
      realTitle: "a document list screen",
      real: "The list screen in your app needs only the title, kind and date, not every column. Asking for only what the screen shows keeps responses small and fast.",
      realCode: `from setup import db, show

show(db.execute("SELECT title, kind, issued_on FROM documents").fetchall()[:3])`,
      realNote: "These examples run on SQLite, which comes with Python. The SQL is the same in PostgreSQL, which you'll install for the build.",
      uses: ["A list screen", "An export to a spreadsheet", "Context for an AI model"],
      slip: "You forget the comma between two columns.",
      slipCode: `from setup import db, show

show(db.execute("SELECT title amount_paise FROM documents").fetchall()[:2])`,
      slipSee: "Office chairs",
      slipFix: "without the comma, SQL reads amount_paise as a new name for title, so you get one column. Separate columns with commas.",
      q: { ask: "What does SELECT * FROM documents return?", options: ["Every column of every row", "Only the first row", "The number of rows"], right: 0, why: "* means all columns." },
      remember: "SELECT columns FROM table. Name the columns your code needs.",
      link: { name: "PostgreSQL tutorial: querying a table", url: "https://www.postgresql.org/docs/current/tutorial-select.html", time: "10 min" },
      checks: {
        example: { files, prints: "1 | Office chairs | 12500\n2 | January electricity | 4800\n3 | Internet, January | 1499\n4 | Printer paper | 350\n5 | February electricity | 5120\n6 | Bank statement, January | 0\n7 | Desk lamps | 2600\n8 | Internet, February | 1499" },
        real: { files, prints: "Office chairs | invoice | 2026-01-05\nJanuary electricity | invoice | 2026-01-10\nInternet, January | invoice | 2026-01-12" },
        slip: { files, prints: "Office chairs\nJanuary electricity" },
      },
    },
    {
      short: "Filter with WHERE",
      head: "WHERE keeps only the rows that match a condition",
      concept: [
        "WHERE kind = 'invoice' keeps invoices. Text goes in single quotes. Compare with =, <> (not equal), <, >, <= and >=. Join conditions with AND and OR, and use brackets when you mix them. IN ('invoice', 'receipt') matches any value in a list.",
        "An empty value is NULL, and NULL is never equal to anything, not even NULL. To find empty values, write IS NULL or IS NOT NULL. LIKE 'Internet%' matches text that starts with Internet; % stands for any characters.",
      ],
      why: "Your app almost never wants every row: it wants this user's documents, the unpaid ones, the ones from March. WHERE does that inside the database, before anything is sent.",
      whyCode: `SELECT title FROM documents WHERE kind = 'invoice' AND paid = 0;`,
      example: `from setup import db, show

show(db.execute("""
    SELECT title, amount_paise
    FROM documents
    WHERE kind = 'invoice' AND paid = 0 AND amount_paise > 200000
""").fetchall())`,
      walk: [
        [[5], "Three conditions, all of which must be true: an invoice, not paid, and more than 2,000 rupees."],
        [[2, 6], "Prints February electricity and Desk lamps."],
      ],
      realTitle: "the unpaid bills widget",
      real: "A dashboard shows unpaid bills from two vendors you pay first. IN keeps the list readable, and the brackets make sure OR doesn't swallow the other conditions.",
      realCode: `from setup import db, show

show(db.execute("""
    SELECT title, vendor_id
    FROM documents
    WHERE paid = 0 AND (vendor_id IN (2, 3) OR title LIKE 'Desk%')
""").fetchall())`,
      realNote: "Without the brackets, AND would be done before OR and paid bills could slip in.",
      uses: ["One user's documents", "Unpaid bills", "Documents from one month"],
      slip: "You compare with = NULL.",
      slipCode: `from setup import db

print(db.execute("SELECT title FROM documents WHERE vendor_id = NULL").fetchall())`,
      slipSee: "[]",
      slipFix: "= NULL is never true, so nothing comes back, even though one document has no vendor. Write WHERE vendor_id IS NULL.",
      q: { ask: "How do you find documents with no vendor?", options: ["WHERE vendor_id IS NULL", "WHERE vendor_id = NULL", "WHERE vendor_id = ''"], right: 0, why: "NULL needs IS." },
      remember: "WHERE with =, <>, <, >, AND, OR, IN, LIKE. NULL needs IS NULL.",
      checks: {
        example: { files, prints: "February electricity | 512000\nDesk lamps | 260000" },
        real: { files, prints: "Internet, January | 3\nFebruary electricity | 2\nDesk lamps | 1\nInternet, February | 3" },
        slip: { files, prints: "[]" },
      },
    },
    {
      short: "Sort and limit",
      head: "ORDER BY sorts the rows; LIMIT keeps the first few",
      concept: [
        "ORDER BY amount_paise sorts smallest first. Add DESC for largest first. List several columns to break ties: ORDER BY amount_paise DESC, issued_on sorts by amount, then by date when amounts are equal.",
        "LIMIT 5 keeps only the first five rows. OFFSET 10 skips ten first, which is how you get page 3 of a list. Without ORDER BY, the database may return rows in any order, so always sort before you LIMIT.",
      ],
      why: "\"The latest five\" and \"the biggest unpaid bill\" are sort-then-limit questions. Doing it in SQL means only five rows travel to your app, not all of them.",
      whyCode: `SELECT title FROM documents ORDER BY issued_on DESC LIMIT 5;`,
      example: `from setup import db, show

show(db.execute("""
    SELECT title, issued_on
    FROM documents
    ORDER BY issued_on DESC
    LIMIT 3
""").fetchall())`,
      walk: [
        [[5], "Newest first: dates written as YYYY-MM-DD sort correctly."],
        [[6], "Keep the first three."],
        [[2], "Prints Desk lamps, Internet February and February electricity."],
      ],
      realTitle: "recent documents for an AI assistant",
      real: "When a user asks an assistant about their recent bills, the app fetches only the latest few, sorted, and puts them in the prompt. Sending everything would be slow and expensive.",
      realCode: `from setup import db

rows = db.execute("""
    SELECT title, amount_paise
    FROM documents
    WHERE kind = 'invoice'
    ORDER BY issued_on DESC
    LIMIT 2
""").fetchall()
context = "\\n".join(f"- {title}: {paise / 100:.2f} rupees" for title, paise in rows)
print(context)`,
      realNote: "You'll build prompts from database rows like this in week 11.",
      uses: ["Newest first lists", "Top 5 biggest bills", "Pages of results"],
      slip: "You LIMIT without ORDER BY and expect the newest.",
      slipCode: `from setup import db

print(db.execute("SELECT title FROM documents LIMIT 1").fetchone())`,
      slipSee: "('Office chairs',)",
      slipFix: "that's the oldest document, returned only because of how it happened to be stored. Add ORDER BY issued_on DESC before LIMIT.",
      q: { ask: "How do you get the largest amount first?", options: ["ORDER BY amount_paise DESC", "ORDER BY amount_paise", "LIMIT DESC"], right: 0, why: "DESC means descending." },
      remember: "ORDER BY column DESC for biggest or newest first, then LIMIT. Never LIMIT without ORDER BY.",
      checks: {
        example: { files, prints: "Desk lamps | 2026-02-14\nInternet, February | 2026-02-12\nFebruary electricity | 2026-02-10" },
        real: { files, prints: "- Desk lamps: 2600.00 rupees\n- Internet, February: 1499.00 rupees" },
        slip: { files, prints: "('Office chairs',)" },
      },
    },
  ],
  restText: "SELECT, WHERE, ORDER BY and LIMIT answer most questions you'll ask a single table.",
  later: [
    { name: "Joining documents to vendors", why: "Questions across two tables.", when: "Lesson 26" },
    { name: "Indexes", why: "Making WHERE and ORDER BY fast on big tables.", when: "Lesson 33" },
  ],
  skip: [
    { name: "Window functions", why: "Running totals and rankings; useful, not needed yet." },
    { name: "Subqueries", why: "Joins answer the same questions more readably for now." },
    { name: "Database-specific date functions", why: "They differ between databases; dates as YYYY-MM-DD sort correctly anyway." },
  ],
  exercise: {
    kind: "code",
    title: "The three biggest unpaid invoices",
    text: "Write QUERY so it returns the title and amount_paise of unpaid invoices (paid = 0), biggest first, three at most. When two amounts are equal, the earlier issued_on comes first.",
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
SELECT title, amount_paise
FROM documents
WHERE kind = 'invoice' AND paid = 0
ORDER BY amount_paise DESC, issued_on
LIMIT 3
"""

rows = db.execute(QUERY).fetchall()
show(rows)
`,
    hints: ["SELECT only title and amount_paise.", "WHERE kind = 'invoice' AND paid = 0", "ORDER BY amount_paise DESC, issued_on, then LIMIT 3."],
    mode: "script",
    runLabel: "Run query",
    runs: [{ checks: [
      { say: "Return two columns: title and amount_paise.", test: "all(len(r) == 2 for r in rows)" },
      { say: "Keep only invoices that aren't paid.", test: "{r[0] for r in rows} <= {'Internet, January', 'February electricity', 'Desk lamps', 'Internet, February'}" },
      { say: "Return three rows at most, biggest first.", test: "len(rows) == 3 and rows[0] == ('February electricity', 512000) and rows[1] == ('Desk lamps', 260000)" },
      { say: "Two internet bills both cost 149900. The earlier one, Internet, January, should come third.", test: "rows[2] == ('Internet, January', 149900)" },
    ] }],
  },
  build: {
    title: "Install PostgreSQL and run your first queries",
    text: "Your API will store documents in PostgreSQL. Install it, make a database, and run this lesson's queries in psql, PostgreSQL's terminal.",
    needsComputer: true,
    steps: "# Mac: install Postgres.app from postgresapp.com and press Initialize\n# Windows: the installer from postgresql.org/download\ncreatedb docs\npsql docs\n\\i schema.sql\nSELECT title FROM documents WHERE paid = 0 ORDER BY amount_paise DESC LIMIT 3;\n\\q",
    tasks: [
      "Install PostgreSQL and create a database called docs",
      "Copy the CREATE TABLE and INSERT lines from setup.py into schema.sql in doc-api, and load it with \\i schema.sql",
      "Run three queries from this lesson in psql",
      "Write one query of your own that answers a question about your documents",
      "Commit schema.sql and push",
    ],
    proof: { label: "Paste your own query and what psql printed", help: "The query and its rows." },
  },
  check: [
    { ask: "Which condition finds documents from vendor 2 or 3?", options: ["vendor_id IN (2, 3)", "vendor_id = 2 AND 3", "vendor_id = (2, 3)"], right: 0, why: "IN matches any value in the list." },
    { ask: "Why put ORDER BY before LIMIT?", options: ["Without it, which rows you get isn't defined", "LIMIT needs a number", "It makes the query shorter"], right: 0, why: "Sort first, then take the top." },
  ],
  explain: "Write the query for \"my five most recent unpaid bills\" and explain what each line does.",
  practice: [
    { ask: "How do you write text in a WHERE condition?", options: ["In single quotes: 'invoice'", "With no quotes", "In backticks"], right: 0, why: "Single quotes for text values." },
    { ask: "What does DESC do in ORDER BY?", options: ["Largest or newest first", "Removes duplicates", "Describes the table"], right: 0, why: "Descending order." },
    { ask: "What does LIKE 'Internet%' match?", options: ["Text starting with Internet", "Exactly Internet%", "Text ending with Internet"], right: 0, why: "% stands for any characters." },
  ],
};
