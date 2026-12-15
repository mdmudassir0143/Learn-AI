import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 31,
  title: "Constraints and data integrity",
  skill: "Data modelling",
  topics: [
    {
      short: "NOT NULL, UNIQUE and CHECK",
      head: "Constraints are rules on columns that the database enforces on every write",
      concept: [
        "NOT NULL means the column must have a value. UNIQUE means no two rows can have the same value, such as an email or an invoice number. CHECK (amount_paise >= 0) refuses any row where the condition is false. UNIQUE (vendor_id, invoice_number) on the table makes the pair unique, so two vendors can use the same number.",
        "When a write breaks a rule, the database refuses the whole statement with an error, and nothing is saved. In Python, both sqlite3 and SQLAlchemy raise IntegrityError.",
      ],
      why: "Your API isn't the only thing that writes data: scripts, migrations, admin tools and future code do too. Rules in the database hold for all of them.",
      whyCode: `amount_paise INTEGER NOT NULL CHECK (amount_paise >= 0)`,
      example: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("""
    CREATE TABLE documents (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL CHECK (length(title) > 0),
        invoice_number TEXT UNIQUE,
        amount_paise INTEGER NOT NULL CHECK (amount_paise >= 0)
    )
""")
db.execute("INSERT INTO documents (title, invoice_number, amount_paise) VALUES ('Rent', 'INV-1', 2500000)")
for bad in ["('', 'INV-2', 10)", "('Fuel', 'INV-1', 10)", "('Fuel', 'INV-3', -5)"]:
    try:
        db.execute(f"INSERT INTO documents (title, invoice_number, amount_paise) VALUES {bad}")
    except sqlite3.IntegrityError as error:
        print(error)`,
      walk: [
        [[6], "A title is required and can't be empty. PostgreSQL uses length() too, or char_length()."],
        [[7], "No two documents with the same invoice number."],
        [[8], "No negative amounts."],
        [[12, 13, 14, 15, 16], "Three bad rows; each is refused with a message saying which rule."],
      ],
      realTitle: "a rule that involves two columns",
      real: "An invoice must have a due date on or after its issue date. A CHECK can compare columns in the same row.",
      realCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE invoices (issued_on TEXT NOT NULL, due_on TEXT NOT NULL, CHECK (due_on >= issued_on))")
db.execute("INSERT INTO invoices VALUES ('2026-03-01', '2026-03-31')")
try:
    db.execute("INSERT INTO invoices VALUES ('2026-03-01', '2026-02-01')")
except sqlite3.IntegrityError as error:
    print(error)`,
      realNote: "Dates written as YYYY-MM-DD compare correctly as text. In PostgreSQL use the DATE type.",
      uses: ["Unique emails", "No negative amounts", "Required fields"],
      slip: "You expect NOT NULL to stop empty text.",
      slipCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE documents (title TEXT NOT NULL)")
db.execute("INSERT INTO documents VALUES ('')")
print(db.execute("SELECT COUNT(*) FROM documents").fetchone())`,
      slipSee: "(1,)",
      slipFix: "'' is a value, not NULL, so NOT NULL allows it. Add CHECK (length(title) > 0) to refuse empty text too.",
      q: { ask: "Which stops two users signing up with the same email?", options: ["UNIQUE on email", "NOT NULL on email", "CHECK (email > '')"], right: 0, why: "UNIQUE refuses repeated values." },
      remember: "NOT NULL: must have a value. UNIQUE: no repeats. CHECK: a condition every row must meet.",
      link: { name: "PostgreSQL docs: constraints", url: "https://www.postgresql.org/docs/current/ddl-constraints.html", time: "15 min: read 5.5.1 to 5.5.3" },
      checks: {
        example: { prints: "CHECK constraint failed: length(title) > 0\nUNIQUE constraint failed: documents.invoice_number\nCHECK constraint failed: amount_paise >= 0" },
        real: { prints: "CHECK constraint failed: due_on >= issued_on" },
        slip: { prints: "(1,)" },
      },
    },
    {
      short: "What happens on delete",
      head: "ON DELETE says what happens to rows that point at a deleted row",
      concept: [
        "When a vendor is deleted, its documents still have that vendor_id. The foreign key's ON DELETE rule decides what happens. RESTRICT, or NO ACTION, the default, refuses the delete while documents point at it. CASCADE deletes those documents too. SET NULL keeps them and empties vendor_id.",
        "Choose by asking what the rows mean without their parent. Pages without their document are useless: CASCADE. Invoices are records you must keep: RESTRICT, or SET NULL if a document can exist without a vendor.",
      ],
      why: "Without a rule chosen on purpose, a delete either fails in a way users don't understand, or silently removes data you were required to keep.",
      whyCode: `document_id INTEGER REFERENCES documents(id) ON DELETE CASCADE`,
      example: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE documents (id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE pages (id INTEGER PRIMARY KEY, document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE);
INSERT INTO documents VALUES (1, 'Lease'), (2, 'Payslip');
INSERT INTO pages (document_id) VALUES (1), (1), (1), (2);
""")
db.execute("DELETE FROM documents WHERE id = 1")
print(db.execute("SELECT COUNT(*) FROM pages").fetchone())`,
      walk: [
        [[6], "Pages belong to a document and go with it: CASCADE."],
        [[10], "Deleting the lease deletes its 3 pages too."],
        [[11], "Only the payslip's page is left."],
      ],
      realTitle: "keeping invoices when a vendor goes",
      real: "Invoices are financial records. SET NULL keeps them when their vendor is removed; RESTRICT would refuse to remove the vendor at all.",
      realCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE vendors (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE invoices (id INTEGER PRIMARY KEY, vendor_id INTEGER REFERENCES vendors(id) ON DELETE SET NULL);
INSERT INTO vendors VALUES (1, 'Acme');
INSERT INTO invoices (vendor_id) VALUES (1), (1);
""")
db.execute("DELETE FROM vendors WHERE id = 1")
print(db.execute("SELECT id, vendor_id FROM invoices").fetchall())`,
      realNote: "Both invoices remain, with no vendor.",
      uses: ["Pages of a document", "Invoices of a vendor", "A user's sessions"],
      slip: "You delete a row that others still point at, with the default rule.",
      slipCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE vendors (id INTEGER PRIMARY KEY);
CREATE TABLE invoices (vendor_id INTEGER REFERENCES vendors(id));
INSERT INTO vendors VALUES (1);
INSERT INTO invoices VALUES (1);
""")
db.execute("DELETE FROM vendors WHERE id = 1")`,
      slipSee: "FOREIGN KEY constraint failed",
      slipFix: "the default refuses deletes that would leave invoices pointing nowhere. Decide what should happen and write ON DELETE CASCADE or SET NULL, or delete the invoices first.",
      q: { ask: "Pages are useless without their document. Which rule?", options: ["ON DELETE CASCADE", "ON DELETE SET NULL", "No rule"], right: 0, why: "They go with their document." },
      remember: "Choose ON DELETE on purpose: CASCADE for parts, SET NULL or RESTRICT for records you keep.",
      checks: {
        example: { prints: "(1,)" },
        real: { prints: "[(1, None), (2, None)]" },
        slip: { error: "FOREIGN KEY constraint failed" },
      },
    },
    {
      short: "Let the database reject bad data",
      head: "Keep the rules in the database, and turn its errors into clear API answers",
      concept: [
        "Checking in Python first is still good: it gives friendly messages. But two requests can both check \"is INV-42 free?\" at the same moment, both see yes, and both insert. Only a UNIQUE rule in the database stops the second one.",
        "So let the database be the final judge, and catch its IntegrityError in the route. Roll back the session, then raise HTTPException(409, ...) so the client gets a clear answer instead of a 500.",
      ],
      why: "Checks in code alone have gaps: race conditions, other scripts, future bugs. The database's rules don't.",
      whyCode: `if not exists(number):   # two requests both pass this
    insert(number)        # and both insert`,
      example: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE documents (invoice_number TEXT UNIQUE)")

def check_then_insert(number, other_request_first=False):
    free = db.execute("SELECT 1 FROM documents WHERE invoice_number = ?", (number,)).fetchone() is None
    if other_request_first:
        db.execute("INSERT INTO documents VALUES (?)", (number,))
    if free:
        db.execute("INSERT INTO documents VALUES (?)", (number,))

try:
    check_then_insert("INV-42", other_request_first=True)
except sqlite3.IntegrityError as error:
    print("The database caught it:", error)`,
      walk: [
        [[6], "The code checks: INV-42 is free."],
        [[7, 8], "Meanwhile another request inserts INV-42."],
        [[9, 10], "The check is now out of date, but the code inserts anyway."],
        [[12, 13, 14, 15], "Only UNIQUE stops the duplicate."],
      ],
      realTitle: "409 from an IntegrityError",
      real: "The route tries the insert. If the database refuses it, the route rolls back and answers 409 with a message the user can act on.",
      realCode: `from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel
from sqlalchemy import create_engine, String
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session
from sqlalchemy.pool import StaticPool

engine = create_engine("sqlite://", poolclass=StaticPool)

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    invoice_number: Mapped[str] = mapped_column(String(40), unique=True)

Base.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session

class DocumentIn(BaseModel):
    invoice_number: str

app = FastAPI()

@app.post("/documents", status_code=201)
def create(doc: DocumentIn, session: Session = Depends(get_session)):
    session.add(Document(invoice_number=doc.invoice_number))
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(409, f"{doc.invoice_number} is already uploaded")
    return {"ok": True}

client = TestClient(app)
print(client.post("/documents", json={"invoice_number": "INV-42"}).status_code)
print(client.post("/documents", json={"invoice_number": "INV-42"}).json())`,
      realNote: "StaticPool keeps one in-memory database for every session; you won't need it with PostgreSQL.",
      uses: ["Duplicate uploads", "Taken usernames", "Deleting something still in use"],
      slip: "You don't catch the IntegrityError.",
      slipCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users (email TEXT UNIQUE)")
db.execute("INSERT INTO users VALUES ('asha@example.com')")
db.execute("INSERT INTO users VALUES ('asha@example.com')")
print("never printed")`,
      slipSee: "UNIQUE constraint failed: users.email",
      slipFix: "in an API this becomes a 500. Catch IntegrityError around the commit, roll back, and raise HTTPException(409, ...).",
      q: { ask: "Why keep UNIQUE in the database if the API already checks?", options: ["Two requests at once can both pass the check", "The API's check is slower", "FastAPI requires it"], right: 0, why: "Only the database sees every write in order." },
      remember: "Rules in the database; catch IntegrityError, roll back, and answer 409.",
      checks: {
        example: { prints: "The database caught it: UNIQUE constraint failed: documents.invoice_number" },
        real: { prints: "201\n{'detail': 'INV-42 is already uploaded'}" },
        slip: { error: "UNIQUE constraint failed: users.email" },
      },
    },
  ],
  restText: "Constraints are cheap to add now and very hard to add later, once bad data is already in the table.",
  later: [
    { name: "Adding constraints with migrations", why: "Changing live tables safely.", when: "Lesson 32" },
    { name: "Indexes", why: "UNIQUE creates one for you; others you add yourself.", when: "Lesson 33" },
  ],
  skip: [
    { name: "Triggers", why: "On week 6's skip list; constraints cover what you need." },
    { name: "Exclusion constraints", why: "A PostgreSQL extra for things like overlapping bookings." },
    { name: "Deferred constraints", why: "Checking at commit instead of at each statement; rarely needed." },
  ],
  exercise: {
    kind: "code",
    title: "Rules for the documents table",
    text: "Write SCHEMA so the database refuses bad documents: title must be present and not empty, kind must be invoice, receipt or statement, amount_paise can't be negative, and the same vendor can't use the same invoice_number twice (different vendors may). When a vendor is deleted, its documents stay with vendor_id empty.",
    file: "schema.py",
    starter: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")

SCHEMA = """
CREATE TABLE vendors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    title TEXT,
    kind TEXT,
    amount_paise INTEGER,
    invoice_number TEXT,
    vendor_id INTEGER REFERENCES vendors(id)
);
"""

db.executescript(SCHEMA)
db.execute("INSERT INTO vendors VALUES (1, 'Acme'), (2, 'Bright Power')")
db.execute("INSERT INTO documents (title, kind, amount_paise, invoice_number, vendor_id) VALUES ('Chairs', 'invoice', 1250000, 'INV-1', 1)")
print("Schema ready")
`,
    answer: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")

SCHEMA = """
CREATE TABLE vendors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL CHECK (length(title) > 0),
    kind TEXT NOT NULL CHECK (kind IN ('invoice', 'receipt', 'statement')),
    amount_paise INTEGER NOT NULL CHECK (amount_paise >= 0),
    invoice_number TEXT,
    vendor_id INTEGER REFERENCES vendors(id) ON DELETE SET NULL,
    UNIQUE (vendor_id, invoice_number)
);
"""

db.executescript(SCHEMA)
db.execute("INSERT INTO vendors VALUES (1, 'Acme'), (2, 'Bright Power')")
db.execute("INSERT INTO documents (title, kind, amount_paise, invoice_number, vendor_id) VALUES ('Chairs', 'invoice', 1250000, 'INV-1', 1)")
print("Schema ready")
`,
    hints: ["title TEXT NOT NULL CHECK (length(title) > 0), and the same idea with kind IN (...) and amount_paise >= 0.", "Add UNIQUE (vendor_id, invoice_number) as the table's last line.", "vendor_id ... REFERENCES vendors(id) ON DELETE SET NULL"],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "A document with no title, or an empty title, should be refused.", test: "raises(db.execute, \"INSERT INTO documents (title, kind, amount_paise) VALUES (NULL, 'invoice', 1)\") and raises(db.execute, \"INSERT INTO documents (title, kind, amount_paise) VALUES ('', 'invoice', 1)\")" },
      { say: "kind must be invoice, receipt or statement: 'bill' should be refused.", test: "raises(db.execute, \"INSERT INTO documents (title, kind, amount_paise) VALUES ('Fuel', 'bill', 1)\") and not raises(db.execute, \"INSERT INTO documents (title, kind, amount_paise) VALUES ('Fuel', 'receipt', 1)\")" },
      { say: "A negative amount, or none, should be refused.", test: "raises(db.execute, \"INSERT INTO documents (title, kind, amount_paise) VALUES ('Fuel', 'receipt', -1)\") and raises(db.execute, \"INSERT INTO documents (title, kind) VALUES ('Fuel', 'receipt')\")" },
      { say: "Vendor 1 can't use INV-1 twice, but vendor 2 can use INV-1.", test: "raises(db.execute, \"INSERT INTO documents (title, kind, amount_paise, invoice_number, vendor_id) VALUES ('Copy', 'invoice', 1, 'INV-1', 1)\") and not raises(db.execute, \"INSERT INTO documents (title, kind, amount_paise, invoice_number, vendor_id) VALUES ('Power', 'invoice', 1, 'INV-1', 2)\")" },
      { say: "Deleting vendor 1 should keep its documents, with vendor_id empty.", test: "not raises(db.execute, 'DELETE FROM vendors WHERE id = 1') and db.execute(\"SELECT vendor_id FROM documents WHERE title = 'Chairs'\").fetchone() == (None,)" },
    ] }],
  },
  build: {
    title: "Add rules to your database",
    text: "Add constraints to your document API's tables, and make the API answer 409 when the database refuses a duplicate.",
    needsComputer: true,
    steps: "psql docs\n\\d documents   # lists the table's constraints at the bottom",
    tasks: [
      "Add NOT NULL, CHECK and UNIQUE rules to your SQLAlchemy models, matching this exercise",
      "Choose ON DELETE for every foreign key, and write down why in a comment",
      "Catch IntegrityError on commit and answer 409",
      "Try a duplicate invoice in /docs and check you get 409",
      "Commit and push",
    ],
    proof: { label: "Paste the constraints that \\d documents lists", help: "The lines under Check constraints and Indexes." },
  },
  check: [
    { ask: "Does NOT NULL refuse an empty string ''?", options: ["No; add a CHECK on its length", "Yes", "Only in PostgreSQL"], right: 0, why: "'' is a value." },
    { ask: "A vendor is deleted. Its invoices must be kept. Which rule?", options: ["ON DELETE SET NULL or RESTRICT", "ON DELETE CASCADE", "No foreign key"], right: 0, why: "CASCADE would delete the invoices." },
  ],
  explain: "Your API already checks for duplicate invoice numbers. Explain why you still need UNIQUE in the database.",
  practice: [
    { ask: "What makes a pair of columns unique together?", options: ["UNIQUE (vendor_id, invoice_number)", "UNIQUE on each column", "Two primary keys"], right: 0, why: "A table-level UNIQUE." },
    { ask: "What does ON DELETE CASCADE do?", options: ["Deletes the rows that point at the deleted row", "Refuses the delete", "Empties the foreign key"], right: 0, why: "Parts go with their parent." },
    { ask: "What should an API answer when the database refuses a duplicate?", options: ["409", "500", "200"], right: 0, why: "Conflict, with a message." },
  ],
};
