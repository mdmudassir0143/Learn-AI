import type { Lesson } from "@/lib/types";
import { SETUP_FILES } from "../sql";

const files = SETUP_FILES;

export const lesson: Lesson = {
  n: 30,
  title: "Tables, keys and relationships",
  skill: "Data modelling",
  topics: [
    {
      short: "Primary and foreign keys",
      head: "A primary key names one row; a foreign key points at a row in another table",
      concept: [
        "Every table needs a primary key: a column whose value is different for every row and never changes, usually id. In PostgreSQL you write id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, or SERIAL in older code, and the database numbers the rows. In SQLite it's id INTEGER PRIMARY KEY.",
        "A foreign key is a column that holds another table's primary key: documents.vendor_id REFERENCES vendors(id). The database then refuses a vendor_id that doesn't exist. SQLite only checks this after PRAGMA foreign_keys = ON; PostgreSQL always does.",
      ],
      why: "Keys are how rows find each other. A foreign key also stops your data pointing at things that aren't there, which no amount of Python code can fully guarantee.",
      whyCode: `vendor_id INTEGER REFERENCES vendors(id)`,
      example: `from setup import db

print(db.execute("SELECT id, name FROM vendors WHERE id = 2").fetchone())
db.execute("INSERT INTO documents (title, kind, amount_paise, issued_on, vendor_id) VALUES ('Fuel', 'receipt', 400000, '2026-03-01', 4)")
print(db.execute("SELECT v.name FROM documents d JOIN vendors v ON d.vendor_id = v.id WHERE d.title = 'Fuel'").fetchone())`,
      walk: [
        [[2], "id is the primary key: 2 names exactly one vendor."],
        [[3], "vendor_id = 4 points at Delta Couriers."],
        [[4], "The join follows the key back to the vendor's name."],
      ],
      realTitle: "keys in a SQLAlchemy model",
      real: "In your API, ForeignKey on a column adds the same rule, and the database creates it with the table.",
      realCode: `from sqlalchemy import create_engine, ForeignKey, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.schema import CreateTable

class Base(DeclarativeBase):
    pass

class Vendor(Base):
    __tablename__ = "vendors"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    vendor_id: Mapped[int] = mapped_column(ForeignKey("vendors.id"))

print(CreateTable(Document.__table__).compile(create_engine("sqlite://")))`,
      realNote: "CreateTable shows the SQL SQLAlchemy would run.",
      uses: ["Documents belong to a vendor", "Documents belong to a user", "Pages belong to a document"],
      slip: "You point at a row that doesn't exist.",
      slipCode: `from setup import db

db.execute("INSERT INTO documents (title, kind, amount_paise, issued_on, vendor_id) VALUES ('Fuel', 'receipt', 400000, '2026-03-01', 42)")`,
      slipSee: "FOREIGN KEY constraint failed",
      slipFix: "there is no vendor 42, and the foreign key refuses it. Create the vendor first, or use an id that exists. PostgreSQL says: violates foreign key constraint.",
      q: { ask: "What does a foreign key stop?", options: ["A value that points at a row that doesn't exist", "Two rows with the same title", "Empty values"], right: 0, why: "It must match a key in the other table." },
      remember: "Primary key: one row, never changes. Foreign key: points at another table's primary key, and must exist.",
      link: { name: "PostgreSQL docs: constraints, primary and foreign keys", url: "https://www.postgresql.org/docs/current/ddl-constraints.html", time: "10 min: read 5.5.4 Primary Keys and 5.5.5 Foreign Keys" },
      checks: {
        example: { files, prints: "(2, 'Bright Power')\n('Delta Couriers',)" },
        real: { prints: "CREATE TABLE documents (\n\tid INTEGER NOT NULL, \n\tvendor_id INTEGER NOT NULL, \n\tPRIMARY KEY (id), \n\tFOREIGN KEY(vendor_id) REFERENCES vendors (id)\n)" },
        slip: { files, error: "FOREIGN KEY constraint failed" },
      },
    },
    {
      short: "One-to-many and many-to-many",
      head: "One-to-many uses a foreign key; many-to-many needs a table in between",
      concept: [
        "One vendor has many documents, and each document has one vendor. That's one-to-many: the foreign key goes on the many side, documents.vendor_id.",
        "A document can have many tags, and a tag is on many documents. That's many-to-many, and neither table can hold the link. A third table, document_tags (document_id, tag_id), holds one row per link, with both columns as foreign keys and the pair as its primary key, so the same link can't be added twice.",
      ],
      why: "Getting the shape right decides whether a question is one simple join or impossible. Tags in a comma-separated text column can't be joined, counted or checked.",
      whyCode: `tags TEXT   -- 'tax,urgent' : can't join, can't check, typos everywhere`,
      example: `from setup import db

db.executescript("""
CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE document_tags (
    document_id INTEGER NOT NULL REFERENCES documents(id),
    tag_id INTEGER NOT NULL REFERENCES tags(id),
    PRIMARY KEY (document_id, tag_id)
);
INSERT INTO tags (id, name) VALUES (1, 'tax'), (2, 'urgent');
INSERT INTO document_tags VALUES (5, 1), (5, 2), (7, 1);
""")
rows = db.execute("""
    SELECT d.title FROM documents d
    JOIN document_tags dt ON dt.document_id = d.id
    JOIN tags t ON t.id = dt.tag_id
    WHERE t.name = 'tax' ORDER BY d.id
""").fetchall()
print(rows)`,
      walk: [
        [[3], "Each tag once."],
        [[4, 5, 6, 7, 8], "The table in between: one row per link, and the pair can't repeat."],
        [[10], "Document 5 has both tags; document 7 has tax."],
        [[12, 13, 14, 15, 16], "Two joins: documents to links, links to tags."],
      ],
      realTitle: "who can see a document",
      real: "Sharing works the same way. A document can be shared with many users and a user can see many documents, so a document_shares table links them, and every query for a user's documents joins through it.",
      realCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT);
CREATE TABLE docs (id INTEGER PRIMARY KEY, title TEXT);
CREATE TABLE shares (doc_id INTEGER REFERENCES docs(id), user_id INTEGER REFERENCES users(id), PRIMARY KEY (doc_id, user_id));
INSERT INTO users VALUES (1, 'asha@example.com'), (2, 'ravi@example.com');
INSERT INTO docs VALUES (1, 'Rent'), (2, 'Payslip');
INSERT INTO shares VALUES (1, 1), (1, 2), (2, 2);
""")
print(db.execute("SELECT d.title FROM docs d JOIN shares s ON s.doc_id = d.id WHERE s.user_id = 1").fetchall())`,
      realNote: "Asha sees only Rent; Ravi sees both.",
      uses: ["Tags", "Sharing", "Users in teams"],
      slip: "You add the same link twice.",
      slipCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE document_tags (document_id INTEGER, tag_id INTEGER, PRIMARY KEY (document_id, tag_id))")
db.execute("INSERT INTO document_tags VALUES (5, 1)")
db.execute("INSERT INTO document_tags VALUES (5, 1)")`,
      slipSee: "UNIQUE constraint failed",
      slipFix: "the composite primary key refuses a repeated pair. That's what you want; check before adding, or ignore the error when tagging twice.",
      q: { ask: "Documents have many tags and tags have many documents. Where does the link go?", options: ["In a third table with both ids", "A tag_id column on documents", "A document_id column on tags"], right: 0, why: "Many-to-many needs a table in between." },
      remember: "One-to-many: foreign key on the many side. Many-to-many: a table in between, with both ids as its key.",
      checks: {
        example: { files, prints: "[('February electricity',), ('Desk lamps',)]" },
        real: { prints: "[('Rent',)]" },
        slip: { error: "UNIQUE constraint failed" },
      },
    },
    {
      short: "When to split a table",
      head: "Split when the same fact would be stored in many rows",
      concept: [
        "If a vendor's name and city were columns on documents, they'd be repeated on every invoice, and renaming a vendor would mean changing many rows and missing some. Moving them to a vendors table stores each fact once: that's the main idea behind normalisation.",
        "Don't split for the sake of it. Columns that describe one document, such as its title, amount and date, stay on documents. Split when values repeat, when a thing has its own life (a vendor exists before any invoice), or when there can be many of something (pages, tags).",
      ],
      why: "Repeated facts drift apart: one invoice says Bright Power, another Bright Power Ltd. Then totals per vendor are wrong and nobody knows which is right.",
      whyCode: `documents: title | vendor_name   | vendor_city
           Fuel  | Bright Power  | Mumbai
           Gas   | Bright Power Ltd | Mumbia`,
      example: `rows = [
    ("Jan electricity", "Bright Power", "Mumbai"),
    ("Feb electricity", "Bright Power Ltd", "Mumbai"),
    ("Mar electricity", "Bright Power", "Mumbia"),
]
names = {name for _, name, _ in rows}
cities = {city for _, _, city in rows}
print(len(names), "spellings of one vendor and", len(cities), "of one city")`,
      walk: [
        [[0, 1, 2, 3, 4], "Vendor details copied onto each document, typed by hand."],
        [[5, 6, 7], "Two spellings of the name and two of the city."],
      ],
      realTitle: "moving repeated values into their own table",
      real: "Fixing it means making a vendors table from the distinct values and replacing the text columns with vendor_id. In week 7 you do this in a migration.",
      realCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE old_docs (title TEXT, vendor_name TEXT);
INSERT INTO old_docs VALUES ('Jan', 'Bright Power'), ('Feb', 'Bright Power'), ('Mar', 'Acme');
CREATE TABLE vendors (id INTEGER PRIMARY KEY, name TEXT UNIQUE);
INSERT INTO vendors (name) SELECT DISTINCT vendor_name FROM old_docs ORDER BY vendor_name;
""")
print(db.execute("SELECT * FROM vendors").fetchall())`,
      realNote: "INSERT ... SELECT copies rows from a query into a table.",
      uses: ["Vendors and documents", "Users and their documents", "Categories"],
      slip: "You split a table that didn't need it.",
      slipCode: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE documents (id INTEGER PRIMARY KEY);
CREATE TABLE document_titles (document_id INTEGER PRIMARY KEY REFERENCES documents(id), title TEXT);
""")
print("Every read of a title now needs a join")`,
      slipSee: "Every read of a title now needs a join",
      slipFix: "a title belongs to one document and doesn't repeat, so it's a column on documents. Split repeated or many-of things, not single facts.",
      q: { ask: "Which should be its own table?", options: ["Vendors, because their details repeat on many documents", "A document's title", "A document's date"], right: 0, why: "Split repeated facts." },
      remember: "Store each fact once. Split repeated values and many-of things; keep single facts as columns.",
      checks: {
        example: { prints: "2 spellings of one vendor and 2 of one city" },
        real: { prints: "[(1, 'Acme'), (2, 'Bright Power')]" },
        slip: { prints: "Every read of a title now needs a join" },
      },
    },
  ],
  restText: "Most database problems in real apps start with the shape of the tables. Five minutes of thinking here saves weeks later.",
  later: [
    { name: "Rules on columns", why: "NOT NULL, UNIQUE and CHECK.", when: "Lesson 31" },
    { name: "Migrations", why: "Changing tables that already hold data.", when: "Lesson 32" },
    { name: "SQLAlchemy relationship()", why: "Reading doc.vendor.name in Python; useful once the tables are right.", when: "Your project" },
  ],
  skip: [
    { name: "Normal forms beyond the third", why: "On this week's skip list." },
    { name: "UUID or number ids", why: "Either works; numbers are simpler to read while learning." },
    { name: "Polymorphic tables", why: "One table pointing at several kinds of thing; avoid it for now." },
  ],
  exercise: {
    kind: "code",
    title: "Tag documents",
    text: "Write SCHEMA with two tables. tags has id and a name that must be unique and not empty. document_tags links documents and tags many-to-many: both columns are foreign keys, and the same pair can't be added twice. The code after it tags document 5 and lists its tags.",
    file: "schema.py",
    files,
    starter: `from setup import db

SCHEMA = """
CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT);
"""

db.executescript(SCHEMA)
db.execute("INSERT INTO tags (id, name) VALUES (1, 'tax'), (2, 'urgent')")
db.execute("INSERT INTO document_tags VALUES (5, 1), (5, 2)")
print(db.execute("SELECT t.name FROM document_tags dt JOIN tags t ON t.id = dt.tag_id WHERE dt.document_id = 5 ORDER BY t.id").fetchall())
`,
    answer: `from setup import db

SCHEMA = """
CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE document_tags (
    document_id INTEGER NOT NULL REFERENCES documents(id),
    tag_id INTEGER NOT NULL REFERENCES tags(id),
    PRIMARY KEY (document_id, tag_id)
);
"""

db.executescript(SCHEMA)
db.execute("INSERT INTO tags (id, name) VALUES (1, 'tax'), (2, 'urgent')")
db.execute("INSERT INTO document_tags VALUES (5, 1), (5, 2)")
print(db.execute("SELECT t.name FROM document_tags dt JOIN tags t ON t.id = dt.tag_id WHERE dt.document_id = 5 ORDER BY t.id").fetchall())
`,
    hints: ["Give tags.name NOT NULL UNIQUE.", "document_tags has document_id REFERENCES documents(id) and tag_id REFERENCES tags(id).", "End document_tags with PRIMARY KEY (document_id, tag_id)."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Create document_tags and print document 5's tags: [('tax',), ('urgent',)].", test: "out.strip() == \"[('tax',), ('urgent',)]\"" },
      { say: "Two tags can't have the same name.", test: "raises(db.execute, \"INSERT INTO tags (name) VALUES ('tax')\") is not None" },
      { say: "A tag must have a name.", test: "raises(db.execute, 'INSERT INTO tags (name) VALUES (NULL)') is not None" },
      { say: "The same document and tag can't be linked twice.", test: "raises(db.execute, 'INSERT INTO document_tags VALUES (5, 1)') is not None" },
      { say: "A link to a document that doesn't exist should be refused.", test: "raises(db.execute, 'INSERT INTO document_tags VALUES (99, 1)') is not None" },
      { say: "A link to a tag that doesn't exist should be refused.", test: "raises(db.execute, 'INSERT INTO document_tags VALUES (5, 99)') is not None" },
    ] }],
  },
  build: {
    title: "Draw your document API's tables",
    text: "Before writing migrations, sketch the tables your document API needs and how they connect. You'll turn this into the real schema in lesson 34.",
    needsComputer: true,
    tasks: [
      "List the things you store: users, documents, vendors, and anything else",
      "For each pair, decide: one-to-many, many-to-many, or not related",
      "Draw the tables with their keys, on paper or in a tool such as dbdiagram.io",
      "Save the drawing as docs/schema.png in doc-api",
      "Commit and push",
    ],
    proof: { label: "Paste your list of tables and their relationships", help: "One line per relationship, such as: users 1 → many documents." },
  },
  check: [
    { ask: "A document can have many pages; a page is in one document. Where does the foreign key go?", options: ["pages.document_id", "documents.page_id", "In a table in between"], right: 0, why: "One-to-many: on the many side." },
    { ask: "Why not store tags as 'tax,urgent' in one column?", options: ["You can't join, check or count them properly", "Text columns are slow", "SQL can't store commas"], right: 0, why: "Use a table in between." },
  ],
  explain: "Describe the tables for documents, vendors and tags, and say which relationship each pair has and why.",
  practice: [
    { ask: "What must be true of a primary key?", options: ["Different for every row and never changes", "It's always text", "It's the first column"], right: 0, why: "It names exactly one row." },
    { ask: "What does SQLite need before it checks foreign keys?", options: ["PRAGMA foreign_keys = ON", "Nothing", "An index"], right: 0, why: "PostgreSQL always checks." },
    { ask: "What's the primary key of a table in between, like document_tags?", options: ["Both ids together", "Only document_id", "A text column"], right: 0, why: "So a pair can't repeat." },
  ],
};
