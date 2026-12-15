import type { Lesson } from "@/lib/types";
import { SETUP_FILES } from "../sql";

const files = SETUP_FILES;

export const lesson: Lesson = {
  n: 27,
  title: "Inserting, updating and deleting safely",
  skill: "SQL",
  topics: [
    {
      short: "INSERT, UPDATE and DELETE",
      head: "INSERT adds rows, UPDATE changes them, DELETE removes them",
      concept: [
        "INSERT INTO documents (title, kind, ...) VALUES ('...', '...', ...) adds a row. Columns you leave out get their default, such as paid = 0, or NULL. The id is filled in for you.",
        "UPDATE documents SET paid = 1 WHERE id = 5 changes the rows that match the WHERE. DELETE FROM documents WHERE id = 6 removes them. Both change every row the WHERE matches, which is why the next topic matters.",
      ],
      why: "Every create, edit and delete button in your app ends as one of these three statements.",
      whyCode: `INSERT INTO documents (title, kind, amount_paise, issued_on) VALUES ('Rent', 'invoice', 2500000, '2026-03-01');
UPDATE documents SET paid = 1 WHERE id = 5;
DELETE FROM documents WHERE id = 6;`,
      example: `from setup import db

db.execute("""
    INSERT INTO documents (title, kind, amount_paise, issued_on, vendor_id)
    VALUES ('March electricity', 'invoice', 530000, '2026-03-10', 2)
""")
db.execute("UPDATE documents SET paid = 1 WHERE id = 5")
db.execute("DELETE FROM documents WHERE id = 6")
print(db.execute("SELECT COUNT(*), SUM(paid) FROM documents").fetchone())`,
      walk: [
        [[2, 3, 4, 5], "Adds a ninth document. paid is left out, so it gets its default, 0."],
        [[6], "Marks document 5 as paid."],
        [[7], "Removes document 6."],
        [[8], "8 documents again, and 4 of them paid."],
      ],
      realTitle: "an edit form",
      real: "When a user edits a document's title, the API runs an UPDATE with SET for the changed field and WHERE for that one document. The value goes in with ?, never pasted into the SQL; lesson 29 shows why.",
      realCode: `from setup import db

new_title = "Office chairs (6)"
db.execute("UPDATE documents SET title = ? WHERE id = ?", (new_title, 1))
print(db.execute("SELECT title FROM documents WHERE id = 1").fetchone()[0])`,
      realNote: "Each ? is filled in, in order, from the tuple after the SQL.",
      uses: ["Upload a document", "Mark a bill paid", "Delete a document"],
      slip: "You leave out a column that can't be empty.",
      slipCode: `from setup import db

db.execute("INSERT INTO documents (title, kind, amount_paise) VALUES ('Rent', 'invoice', 2500000)")`,
      slipSee: "NOT NULL constraint failed: documents.issued_on",
      slipFix: "issued_on is NOT NULL and has no default, so the database refuses the row. Give it a value. PostgreSQL says: null value in column \"issued_on\" violates not-null constraint.",
      q: { ask: "What happens to a column you leave out of an INSERT?", options: ["It gets its default, or NULL", "The insert fails every time", "It copies the last row"], right: 0, why: "Unless it's NOT NULL with no default." },
      remember: "INSERT INTO ... VALUES, UPDATE ... SET ... WHERE, DELETE FROM ... WHERE.",
      link: { name: "PostgreSQL tutorial: updates and deletions", url: "https://www.postgresql.org/docs/current/tutorial-update.html", time: "5 min: read this page and the next one" },
      checks: {
        example: { files, prints: "(8, 4)" },
        real: { files, prints: "Office chairs (6)" },
        slip: { files, error: "NOT NULL constraint failed: documents.issued_on" },
      },
    },
    {
      short: "Check the WHERE first",
      head: "Run the WHERE as a SELECT before you UPDATE or DELETE",
      concept: [
        "UPDATE and DELETE change every row the WHERE matches, and an UPDATE with no WHERE changes the whole table. There's no undo once it's saved.",
        "So first run SELECT with exactly the same WHERE and look at what comes back. If those are the rows you mean, run the change. In code, cursor.rowcount tells you how many rows a change touched: 0 means nothing matched, which an API turns into 404.",
      ],
      why: "One missing WHERE has wiped real companies' data. The habit costs seconds.",
      whyCode: `UPDATE documents SET paid = 1;   -- every bill is now paid`,
      example: `from setup import db

print(db.execute("SELECT id, title FROM documents WHERE kind = 'invoice' AND vendor_id = 3").fetchall())
cursor = db.execute("UPDATE documents SET paid = 1 WHERE kind = 'invoice' AND vendor_id = 3")
print(cursor.rowcount, "rows changed")`,
      walk: [
        [[2], "First look: these are the two internet bills you mean."],
        [[3], "The same WHERE, now in the UPDATE."],
        [[4], "rowcount confirms it changed exactly 2 rows."],
      ],
      realTitle: "404 when nothing matched",
      real: "In your API, an update for an id that doesn't exist changes 0 rows. Checking rowcount lets the route answer 404 instead of a cheerful 200.",
      realCode: `from setup import db

def mark_paid(doc_id):
    cursor = db.execute("UPDATE documents SET paid = 1 WHERE id = ?", (doc_id,))
    return "200 OK" if cursor.rowcount == 1 else "404 Not Found"

print(mark_paid(3))
print(mark_paid(99))`,
      realNote: "(doc_id,) with a comma is a tuple of one value.",
      uses: ["Bulk changes in psql", "Delete buttons", "Fixing data by hand"],
      slip: "You forget the WHERE.",
      slipCode: `from setup import db

cursor = db.execute("UPDATE documents SET paid = 1")
print(cursor.rowcount, "rows changed")`,
      slipSee: "8 rows changed",
      slipFix: "every document is now marked paid. Always write the WHERE first, and check it with a SELECT.",
      q: { ask: "What does UPDATE documents SET paid = 1 change?", options: ["Every row", "Only the first row", "Nothing without WHERE"], right: 0, why: "No WHERE means all rows." },
      remember: "SELECT with the WHERE first; then UPDATE or DELETE with the same WHERE; then check rowcount.",
      checks: {
        example: { files, prints: "[(3, 'Internet, January'), (8, 'Internet, February')]\n2 rows changed" },
        real: { files, prints: "200 OK\n404 Not Found" },
        slip: { files, prints: "8 rows changed" },
      },
    },
    {
      short: "RETURNING",
      head: "RETURNING gives you back the rows you just changed",
      concept: [
        "Add RETURNING id, title to the end of an INSERT, UPDATE or DELETE, and it returns those columns of each changed row, like a SELECT. After an INSERT, that's how you learn the new id.",
        "It saves a second query, and it's exact: you get the rows this statement changed, not whatever a later SELECT happens to find. PostgreSQL and SQLite both support it.",
      ],
      why: "An API that creates something must answer with its id. Guessing it with SELECT MAX(id) breaks as soon as two people upload at the same moment.",
      whyCode: `INSERT INTO documents (...) VALUES (...) RETURNING id;`,
      example: `from setup import db

row = db.execute("""
    INSERT INTO documents (title, kind, amount_paise, issued_on)
    VALUES ('Courier receipt', 'receipt', 12000, '2026-03-02')
    RETURNING id, title
""").fetchone()
print(row)`,
      walk: [
        [[3, 4], "Adds a document."],
        [[5], "RETURNING asks for its id and title back."],
        [[6, 7], "fetchone() reads the one returned row: (9, 'Courier receipt')."],
      ],
      realTitle: "keeping a record of what was deleted",
      real: "Clean-up jobs delete in bulk. RETURNING lists exactly what went, so the job can write it to a log for anyone who asks later.",
      realCode: `from setup import db

deleted = db.execute("""
    DELETE FROM documents
    WHERE kind = 'receipt' AND paid = 1
    RETURNING id, title
""").fetchall()
for doc_id, title in deleted:
    print("deleted", doc_id, title)`,
      realNote: "fetchall() because a DELETE can return many rows.",
      uses: ["The id of a new upload", "The new values after an edit", "A log of deletions"],
      slip: "You print the cursor instead of the row.",
      slipCode: `from setup import db

print(db.execute("UPDATE documents SET paid = 1 WHERE id = 3 RETURNING title"))`,
      slipSee: "<sqlite3.Cursor object",
      slipFix: "execute returns a cursor. Call .fetchone() or .fetchall() on it to get the rows.",
      q: { ask: "How do you get the id of the row you just inserted?", options: ["INSERT ... RETURNING id", "SELECT MAX(id) afterwards", "Count the rows"], right: 0, why: "It returns exactly the row you inserted." },
      remember: "End a change with RETURNING columns, then fetchone() or fetchall().",
      checks: {
        example: { files, prints: "(9, 'Courier receipt')" },
        real: { files, prints: "deleted 4 Printer paper" },
        slip: { files },
      },
    },
  ],
  restText: "Changing data is where mistakes cost the most. A SELECT first and a check of rowcount afterwards catch nearly all of them.",
  later: [
    { name: "Values with ? and transactions", why: "Why values never go into the SQL text, and how to undo half-done changes.", when: "Lesson 29" },
    { name: "What happens to documents when a vendor is deleted", why: "ON DELETE rules.", when: "Lesson 31" },
  ],
  skip: [
    { name: "UPSERT with ON CONFLICT", why: "Insert-or-update in one statement; handy later." },
    { name: "TRUNCATE", why: "Empties a whole table; you shouldn't need it in an app." },
    { name: "Soft deletes", why: "Hiding instead of deleting; a design choice for later." },
  ],
  exercise: {
    kind: "code",
    title: "Mark one bill as paid",
    text: "Finish mark_paid(doc_id). It should mark only that document as paid, and only if it isn't paid yet, then return its title. If nothing changed, because the id doesn't exist or it was already paid, return None. Use RETURNING.",
    file: "bills.py",
    files,
    starter: `from setup import db

def mark_paid(doc_id):
    db.execute("UPDATE documents SET paid = 1")
    return None

print(mark_paid(3))
`,
    answer: `from setup import db

def mark_paid(doc_id):
    row = db.execute(
        "UPDATE documents SET paid = 1 WHERE id = ? AND paid = 0 RETURNING title",
        (doc_id,),
    ).fetchone()
    return row[0] if row else None

print(mark_paid(3))
`,
    hints: ["Add WHERE id = ? AND paid = 0, and pass (doc_id,) after the SQL.", "End the SQL with RETURNING title and call .fetchone().", "fetchone() gives None when no row changed. Otherwise return row[0]."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Only document 3 should change. Right now more rows are marked paid.", test: "db.execute('SELECT COUNT(*) FROM documents WHERE paid = 1').fetchone() == (4,)" },
      { say: "mark_paid(3) should mark document 3 paid and print its title, Internet, January.", test: "db.execute('SELECT paid FROM documents WHERE id = 3').fetchone() == (1,) and out.strip() == 'Internet, January'" },
      { say: "Calling it again for an already-paid bill should return None.", test: "mark_paid(3) is None" },
      { say: "A missing id should return None.", test: "mark_paid(99) is None" },
      { say: "Use RETURNING to get the title back.", test: "'RETURNING' in code.upper()" },
    ] }],
  },
  build: {
    title: "Change data in your database safely",
    text: "Practise the safe habit on your own PostgreSQL database before your API does it automatically.",
    needsComputer: true,
    steps: "psql docs\nSELECT id, title FROM documents WHERE id = 5;\nUPDATE documents SET paid = 1 WHERE id = 5 RETURNING id, title, paid;",
    tasks: [
      "Insert two documents with RETURNING id",
      "Mark one paid: SELECT with the WHERE first, then UPDATE with RETURNING",
      "Delete one with RETURNING, after checking the WHERE",
      "Add these statements, with comments, to queries.sql",
      "Commit and push",
    ],
    proof: { label: "Paste what your UPDATE ... RETURNING printed", help: "From psql." },
  },
  check: [
    { ask: "Before running DELETE FROM documents WHERE vendor_id = 3, what should you run?", options: ["SELECT * FROM documents WHERE vendor_id = 3", "DELETE FROM documents", "DROP TABLE documents"], right: 0, why: "Check what the WHERE matches first." },
    { ask: "An UPDATE's rowcount is 0. What should an API answer?", options: ["404", "200", "500"], right: 0, why: "Nothing matched that id." },
  ],
  explain: "Walk through how you'd safely mark every unpaid internet bill as paid, step by step.",
  practice: [
    { ask: "Which statement removes rows?", options: ["DELETE FROM", "DROP", "REMOVE"], right: 0, why: "DROP removes the whole table." },
    { ask: "What does RETURNING id do after an INSERT?", options: ["Gives back the new row's id", "Cancels the insert", "Counts the rows"], right: 0, why: "No second query needed." },
    { ask: "What does an UPDATE with no WHERE change?", options: ["Every row in the table", "Nothing", "The newest row"], right: 0, why: "Always write the WHERE first." },
  ],
};
