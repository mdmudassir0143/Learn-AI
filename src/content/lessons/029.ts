import type { Lesson } from "@/lib/types";
import { SETUP_FILES } from "../sql";

const files = SETUP_FILES;

export const lesson: Lesson = {
  n: 29,
  title: "Parameterised queries and transactions",
  skill: "SQL",
  topics: [
    {
      short: "Why string-built SQL is dangerous",
      head: "Pasting a user's text into SQL lets that text change the query",
      concept: [
        "f\"SELECT ... WHERE title = '{text}'\" builds SQL by pasting text in. If the text contains a quote, it ends your string early, and whatever follows is read as SQL. That's SQL injection: someone types ' OR '1'='1 into a search box and gets every row, or worse.",
        "It also breaks on ordinary data. A vendor called O'Brien Traders has a quote in its name, so the pasted SQL is broken and the request fails.",
      ],
      why: "SQL injection is one of the most common ways real apps leak data. Any value that came from outside your code, such as a form, a URL or a file, must never be pasted into SQL.",
      whyCode: `db.execute(f"SELECT * FROM users WHERE email = '{email}'")   # never`,
      example: `from setup import db

def search(text):
    sql = f"SELECT title FROM documents WHERE title = '{text}'"
    print(sql)
    return db.execute(sql).fetchall()

print(len(search("Desk lamps")))
print(len(search("x' OR '1'='1")))`,
      walk: [
        [[3], "The text is pasted into the SQL."],
        [[7], "A normal search finds 1 document."],
        [[8], "This text closes the quote and adds OR '1'='1', which is always true. The printed SQL shows it, and all 8 documents come back."],
      ],
      realTitle: "a login form",
      real: "The classic attack is a login that looks up a user with pasted SQL. Typing ' OR '1'='1' -- as the email turns the check into \"any user\", and -- makes the database ignore the rest of the line, including the password check.",
      realCode: `email = "' OR '1'='1' --"
sql = f"SELECT id FROM users WHERE email = '{email}' AND password_ok = 1"
print(sql)`,
      realNote: "Everything after -- is a comment, so the password check is gone.",
      uses: ["Search boxes", "Login forms", "Filters from the URL"],
      slip: "Real data has a quote in it.",
      slipCode: `from setup import db

name = "O'Brien Traders"
db.execute(f"INSERT INTO vendors (name, city) VALUES ('{name}', 'Pune')")`,
      slipSee: "syntax error",
      slipFix: "the apostrophe ends the string early. Don't add escaping yourself; pass the value as a parameter, as the next topic shows.",
      q: { ask: "Why is f\"... WHERE title = '{text}'\" dangerous?", options: ["The text can change the query itself", "f-strings are slow", "SQL can't read f-strings"], right: 0, why: "A quote in the text ends the string and the rest runs as SQL." },
      remember: "Never put outside values into SQL with f-strings, + or .format.",
      link: { name: "OWASP: SQL injection prevention cheat sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html", time: "10 min: read Primary Defenses, Option 1 only" },
      checks: {
        example: { files, prints: "SELECT title FROM documents WHERE title = 'Desk lamps'\n1\nSELECT title FROM documents WHERE title = 'x' OR '1'='1'\n8" },
        real: { prints: "SELECT id FROM users WHERE email = '' OR '1'='1' --' AND password_ok = 1" },
        slip: { files, error: "syntax error" },
      },
    },
    {
      short: "Pass values as parameters",
      head: "Put a placeholder in the SQL and pass the values separately",
      concept: [
        "db.execute(\"SELECT title FROM documents WHERE title = ?\", (text,)) sends the SQL and the value separately. The database treats the value only as data, never as SQL, so quotes and tricks can't change the query.",
        "The placeholder depends on the library. Python's sqlite3 uses ?. psycopg, for PostgreSQL, uses %s. SQLAlchemy's text() uses names, :title, with a dictionary of values. With SQLAlchemy's ORM, session.get and select(...).where(...) do this for you.",
      ],
      why: "Parameters fix injection completely, and also fix names with quotes, dates and numbers, with no escaping code from you.",
      whyCode: `db.execute("SELECT id FROM users WHERE email = ?", (email,))`,
      example: `from setup import db

def search(text):
    return db.execute("SELECT title FROM documents WHERE title = ?", (text,)).fetchall()

print(len(search("Desk lamps")))
print(len(search("x' OR '1'='1")))
db.execute("INSERT INTO vendors (name, city) VALUES (?, ?)", ("O'Brien Traders", "Pune"))
print(db.execute("SELECT name FROM vendors WHERE city = ? ORDER BY id DESC", ("Pune",)).fetchone())`,
      walk: [
        [[3], "? marks where the value goes. (text,) is a tuple with one value."],
        [[6], "The trick text is now just a title nobody has, so 0 rows come back."],
        [[7, 8], "A name with an apostrophe goes in and comes out unchanged."],
      ],
      realTitle: "named parameters with SQLAlchemy",
      real: "When you need raw SQL in a SQLAlchemy app, text() with :names keeps the query readable when there are several values.",
      realCode: `from sqlalchemy import create_engine, text

engine = create_engine("sqlite://")
with engine.connect() as conn:
    conn.execute(text("CREATE TABLE documents (title TEXT, amount_paise INTEGER)"))
    conn.execute(text("INSERT INTO documents VALUES (:title, :amount)"), {"title": "Desk lamps", "amount": 260000})
    rows = conn.execute(text("SELECT title FROM documents WHERE amount_paise > :least"), {"least": 100000})
    print(rows.all())`,
      realNote: "sqlite:// with nothing after it is a database in memory.",
      uses: ["Every query with a value from outside", "Search and filters", "Inserts from forms"],
      slip: "You put the placeholder inside quotes.",
      slipCode: `from setup import db

db.execute("SELECT title FROM documents WHERE title = '?'", ("Desk lamps",))`,
      slipSee: "Incorrect number of bindings supplied",
      slipFix: "'?' in quotes is the text question mark, not a placeholder, so the value has nowhere to go. Write WHERE title = ? with no quotes.",
      q: { ask: "Which is safe?", options: ["db.execute(\"... WHERE id = ?\", (doc_id,))", "db.execute(f\"... WHERE id = {doc_id}\")", "db.execute(\"... WHERE id = \" + str(doc_id))"], right: 0, why: "The value is sent separately from the SQL." },
      remember: "SQL with placeholders, values in a tuple or dictionary. ? for sqlite3, %s for psycopg, :name for SQLAlchemy text().",
      checks: {
        example: { files, prints: "1\n0\n(\"O'Brien Traders\",)" },
        real: { prints: "[('Desk lamps',)]" },
        slip: { files, error: "Incorrect number of bindings supplied" },
      },
    },
    {
      short: "Commit and roll back",
      head: "A transaction makes several changes count as one: all saved, or none",
      concept: [
        "Paying a bill might mean two changes: insert a payment row and mark the document paid. If the second fails after the first worked, your data disagrees with itself. A transaction groups them: commit saves all of them, and rollback undoes all of them.",
        "In sqlite3, with db: starts a block that commits at the end, or rolls back if an error escapes it. In SQLAlchemy, with Session(engine) as session, session.begin(): does the same. PostgreSQL works the same way, with BEGIN, COMMIT and ROLLBACK underneath.",
      ],
      why: "Errors happen half-way through: a bad value, a lost connection, a bug. Transactions mean half-done work is never saved.",
      whyCode: `INSERT INTO payments ...   -- worked
UPDATE documents ...       -- failed: a payment with no paid bill`,
      example: `from setup import db

db.execute("CREATE TABLE payments (document_id INTEGER NOT NULL, amount_paise INTEGER NOT NULL)")

def pay(doc_id, amount):
    with db:
        db.execute("INSERT INTO payments VALUES (?, ?)", (doc_id, amount))
        db.execute("UPDATE documents SET paid = 1 WHERE id = ?", (doc_id,))
        if amount <= 0:
            raise ValueError("A payment must be more than 0")

pay(3, 149900)
try:
    pay(5, 0)
except ValueError as error:
    print(error)
print(db.execute("SELECT * FROM payments").fetchall())
print(db.execute("SELECT id, paid FROM documents WHERE id IN (3, 5)").fetchall())`,
      walk: [
        [[5], "Everything in this block is one transaction."],
        [[6, 7], "Two changes."],
        [[8, 9], "An error escapes the block, so both changes are rolled back."],
        [[11], "The first payment commits."],
        [[12, 13, 14, 15], "The second fails, and nothing of it is saved."],
        [[16, 17], "One payment, and only document 3 is paid."],
      ],
      realTitle: "a transaction in your API",
      real: "In the document API, uploading a document and recording who uploaded it happen together. session.begin() commits both when the block ends, or neither if anything raises.",
      realCode: `from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

engine = create_engine("sqlite://")
with engine.begin() as conn:
    conn.execute(text("CREATE TABLE documents (title TEXT NOT NULL)"))

try:
    with Session(engine) as session, session.begin():
        session.execute(text("INSERT INTO documents VALUES (:t)"), {"t": "Rent"})
        session.execute(text("INSERT INTO documents VALUES (:t)"), {"t": None})
except Exception as error:
    print(type(error).__name__)

with Session(engine) as session:
    print(session.execute(text("SELECT COUNT(*) FROM documents")).scalar())`,
      realNote: "The second insert breaks NOT NULL, so the first is rolled back too: 0 documents.",
      uses: ["Paying a bill", "Moving money between accounts", "Saving a document and its pages"],
      slip: "You catch the error inside the transaction.",
      slipCode: `from setup import db

with db:
    db.execute("UPDATE documents SET paid = 1 WHERE id = 5")
    try:
        db.execute("INSERT INTO documents (title) VALUES ('Broken')")
    except Exception:
        pass
print(db.execute("SELECT paid FROM documents WHERE id = 5").fetchone())`,
      slipSee: "(1,)",
      slipFix: "the error never left the with block, so it committed the half that worked. Let errors escape the block, and catch them outside it.",
      q: { ask: "An error escapes a with db: block. What's saved?", options: ["None of the block's changes", "The changes before the error", "All of them"], right: 0, why: "The whole block rolls back." },
      remember: "Group related changes in one transaction: with db: or session.begin(). Catch errors outside it.",
      checks: {
        example: { files, prints: "A payment must be more than 0\n[(3, 149900)]\n[(3, 1), (5, 0)]" },
        real: { prints: "IntegrityError\n0" },
        slip: { files, prints: "(1,)" },
      },
    },
  ],
  restText: "This completes week 6: an API on PostgreSQL that reads and writes safely. Next week is about designing the tables themselves.",
  later: [
    { name: "Keys and relationships", why: "Designing tables that fit together.", when: "Lesson 30" },
    { name: "Constraints", why: "The database refusing bad data on its own.", when: "Lesson 31" },
    { name: "OWASP review", why: "Checking your whole API for injection and more.", when: "Lesson 39" },
  ],
  skip: [
    { name: "Stored procedures and triggers", why: "On this week's skip list: keep logic in Python for now." },
    { name: "Isolation levels", why: "The defaults are right for this project." },
    { name: "Savepoints", why: "Transactions inside transactions; rarely needed." },
  ],
  exercise: {
    kind: "code",
    title: "Pay several bills, or none",
    text: "Finish pay_all(ids). It marks every document in ids as paid, in one transaction, using ? parameters. If any id doesn't exist, raise ValueError(\"No document 99\") with that id, and nothing should be saved.",
    file: "bills.py",
    files,
    starter: `from setup import db

def pay_all(ids):
    for doc_id in ids:
        db.execute(f"UPDATE documents SET paid = 1 WHERE id = {doc_id}")
`,
    answer: `from setup import db

def pay_all(ids):
    with db:
        for doc_id in ids:
            cursor = db.execute("UPDATE documents SET paid = 1 WHERE id = ?", (doc_id,))
            if cursor.rowcount == 0:
                raise ValueError(f"No document {doc_id}")
`,
    hints: ["Replace the f-string with \"... WHERE id = ?\" and pass (doc_id,).", "Put the loop inside with db: so it's one transaction.", "If cursor.rowcount == 0, raise ValueError(f\"No document {doc_id}\") inside the block, so everything rolls back."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Use ? parameters, not an f-string, in the SQL.", test: "'?' in code and 'id = {' not in code" },
      { say: "pay_all([3, 5]) should mark both documents paid.", test: "(pay_all([3, 5]) or True) and db.execute('SELECT paid FROM documents WHERE id IN (3, 5)').fetchall() == [(1,), (1,)]" },
      { say: "pay_all([7, 99]) should raise ValueError(\"No document 99\").", test: "raises(pay_all, [7, 99]) == 'ValueError: No document 99'" },
      { say: "When an id is missing, nothing should be saved: document 7 must stay unpaid.", test: "raises(pay_all, [7, 99]) and db.execute('SELECT paid FROM documents WHERE id = 7').fetchone() == (0,)" },
    ] }],
  },
  build: {
    title: "Finish week 6: a safe FastAPI and PostgreSQL API",
    text: "Your API now stores documents in PostgreSQL. Make sure every query is safe and every multi-step change is all-or-nothing. That's week 6's goal.",
    needsComputer: true,
    steps: "grep -n 'execute(f' -r . --include=*.py   # should print nothing",
    tasks: [
      "Search your code for SQL built with f-strings or +, and replace each with parameters",
      "Add GET /documents?q= that searches titles with LIKE and a parameter",
      "Add POST /documents/{doc_id}/pay that records a payment and marks the document paid in one transaction",
      "Try the search with ' OR '1'='1 in /docs and check it finds nothing",
      "Commit and push",
    ],
    proof: { label: "Paste the code of your pay route", help: "The route function and its transaction." },
  },
  check: [
    { ask: "A search box sends x' OR '1'='1. With parameters, what happens?", options: ["It's searched for as plain text and finds nothing", "Every row comes back", "The query fails"], right: 0, why: "Values can't change the query." },
    { ask: "Where should you catch an error that happens inside a transaction?", options: ["Outside the with block", "Inside, right after the line", "Nowhere"], right: 0, why: "So the block rolls back." },
  ],
  explain: "Explain SQL injection to a teammate, and how parameters and transactions each protect your data.",
  practice: [
    { ask: "What placeholder does Python's sqlite3 use?", options: ["?", "%s", "{}"], right: 0, why: "psycopg uses %s; SQLAlchemy text() uses :name." },
    { ask: "What does a rollback do?", options: ["Undoes every change in the transaction", "Undoes the last change only", "Deletes the table"], right: 0, why: "All or nothing." },
    { ask: "How do you pass one value as parameters?", options: ["(doc_id,)", "(doc_id)", "doc_id"], right: 0, why: "A tuple of one needs the comma." },
  ],
};
