import type { Lesson } from "@/lib/types";

const models = `from datetime import date
from sqlalchemy import CheckConstraint, ForeignKey, Index, String, UniqueConstraint, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(String(200))

class Vendor(Base):
    __tablename__ = "vendors"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(100))
`;

const starter = `${models}
class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    # add the other columns and rules here

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
print("Tables:", ", ".join(Base.metadata.tables))
`;

const answer = `${models}
class Document(Base):
    __tablename__ = "documents"
    __table_args__ = (
        CheckConstraint("amount_paise >= 0", name="amount_not_negative"),
        UniqueConstraint("user_id", "invoice_number"),
        Index("documents_user_issued", "user_id", "issued_on"),
    )
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    vendor_id: Mapped[int | None] = mapped_column(ForeignKey("vendors.id", ondelete="SET NULL"))
    title: Mapped[str] = mapped_column(String(200))
    invoice_number: Mapped[str | None] = mapped_column(String(40))
    amount_paise: Mapped[int]
    issued_on: Mapped[date]

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)
print("Tables:", ", ".join(Base.metadata.tables))
`;

export const lesson: Lesson = {
  n: 34,
  title: "Designing the document management schema",
  skill: "Data modelling",
  topics: [
    {
      short: "List the things you store",
      head: "Start from what the app does; the nouns become tables and their details become columns",
      concept: [
        "Write down what a user can do: sign up, upload a document, say which vendor sent it, tag it, mark it paid, search by date. Underline the nouns: user, document, vendor, tag, payment. Each noun that has its own details, or can exist many times, is a table.",
        "Then list each table's columns and decide for each: its type, whether it can be empty, and whether it must be unique. Store money as whole paise in an integer, never as a float, and dates as DATE, not text.",
      ],
      why: "Starting from features stops you from designing tables nobody needs, and from missing the one every query depends on, such as who owns a document.",
      whyCode: `price FLOAT   -- 0.1 + 0.2 is 0.30000000000000004 rupees`,
      example: `Features                               Tables     Columns
A user signs up with email and password  users      id, email (unique), password_hash
A user uploads a document                documents  id, user_id, title, amount_paise, issued_on
It came from a vendor                    vendors    id, user_id, name
A document can have tags                 tags       id, user_id, name
                                         + document_tags (document_id, tag_id)`,
      walk: [
        [[1], "Users: email must be unique; the password is stored only as a hash, in week 8."],
        [[2], "Every document has an owner, user_id. Every private query will filter by it."],
        [[3], "Vendors belong to a user too, so one user can't see another's vendor list."],
        [[4, 5], "Tags are many-to-many, so they need a table in between."],
      ],
      realTitle: "why money is stored in paise",
      real: "Floats can't hold most decimal fractions exactly, so totals drift. Whole paise in an integer add up exactly; turn them into rupees only to display them.",
      realCode: `print(0.1 + 0.2)
print(10 + 20)
print(f"{(10 + 20) / 100:.2f} rupees")`,
      realNote: "PostgreSQL also has NUMERIC for exact decimals; integers in paise are simpler.",
      uses: ["Starting any new app", "Adding a big feature", "Explaining your design in an interview"],
      slip: "You forget who owns each row.",
      slipCode: `tags: id, name
# every user sees every other user's tags, and you can't tell which are whose`,
      slipSee: "every user sees every other user's tags",
      slipFix: "any table holding a user's own data needs user_id, or a path to it through a parent, so every query can filter by owner.",
      q: { ask: "How should the documents table store amounts?", options: ["Whole paise in an integer column", "Rupees in a float column", "Text like '₹1,250.00'"], right: 0, why: "Integers add up exactly." },
      remember: "Features → nouns → tables → columns. Every private table needs an owner. Money in paise.",
      checks: {
        real: { prints: "0.30000000000000004\n30\n0.30 rupees" },
      },
    },
    {
      short: "Draw the relationships",
      head: "Draw boxes for tables and lines for keys before you write any code",
      concept: [
        "Draw each table as a box with its columns, and a line from each foreign key to the table it points at, marked 1 and many. Seeing it drawn makes gaps obvious: a table nothing points to, or a many-to-many with no table in between.",
        "For each line, decide ON DELETE now, using lesson 31: a user's documents go with the user (CASCADE); a document keeps its data if its vendor is removed (SET NULL); links in document_tags go with either side (CASCADE).",
      ],
      why: "A drawing takes ten minutes and can be fixed with an eraser. The same mistake found after launch needs a migration on live data.",
      whyCode: `users 1 ──< many documents`,
      example: `users ─1──<─ documents          ON DELETE CASCADE
users ─1──<─ vendors            ON DELETE CASCADE
vendors ─1──<─ documents        ON DELETE SET NULL (a document may have no vendor)
users ─1──<─ tags               ON DELETE CASCADE
documents >── document_tags ──< tags   both ON DELETE CASCADE`,
      walk: [
        [[0], "One user, many documents. Deleting a user deletes their documents."],
        [[2], "A vendor's documents stay when it's removed, without a vendor."],
        [[4], "Many-to-many through document_tags."],
      ],
      realTitle: "the same drawing as text",
      real: "Tools such as dbdiagram.io draw a diagram from a short text format, which you can commit to Git with your code.",
      realCode: `Table users {
  id integer [pk]
  email varchar [unique, not null]
}
Table documents {
  id integer [pk]
  user_id integer [not null, ref: > users.id]
  vendor_id integer [ref: > vendors.id]
  amount_paise integer [not null]
}`,
      realNote: "ref: > means many-to-one.",
      uses: ["Planning a schema", "Reviewing with a teammate", "Your project's README"],
      slip: "You draw a many-to-many as a single foreign key.",
      slipCode: `documents
  tag_id integer [ref: > tags.id]
# now each document can have only one tag`,
      slipSee: "each document can have only one tag",
      slipFix: "a document with two tags needs two links. Use a document_tags table in between.",
      q: { ask: "When a user is deleted, what should happen to their documents?", options: ["Deleted too: ON DELETE CASCADE", "Kept with user_id empty", "The delete is refused forever"], right: 0, why: "They're the user's own data." },
      remember: "Boxes and lines first. Mark 1 and many, and decide ON DELETE for every line.",
    },
    {
      short: "Write the first migration",
      head: "Turn the drawing into models, then let Alembic write the first migration",
      concept: [
        "Each box becomes a model class. Required columns are Mapped[str]; optional ones are Mapped[str | None], which makes them nullable. ForeignKey(\"users.id\", ondelete=\"CASCADE\") draws a line. Rules for the whole table go in __table_args__: CheckConstraint, UniqueConstraint and Index.",
        "Then alembic revision --autogenerate -m \"initial schema\" writes a migration that creates everything. Read it, as in lesson 32, and run alembic upgrade head.",
      ],
      why: "With the schema in models and migrations, every database you'll ever create, for tests, Docker or AWS, gets exactly the same tables from one command.",
      whyCode: `alembic upgrade head   # same tables everywhere`,
      example: `from sqlalchemy import CheckConstraint, ForeignKey, String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.schema import CreateTable

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)

class Document(Base):
    __tablename__ = "documents"
    __table_args__ = (CheckConstraint("amount_paise >= 0", name="amount_not_negative"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    note: Mapped[str | None]
    amount_paise: Mapped[int]

print(CreateTable(Document.__table__).compile(create_engine("sqlite://")))`,
      walk: [
        [[13], "A rule for the table, with a name so errors say which rule failed."],
        [[15], "The owner: required, deleted with the user, and indexed because every query filters by it."],
        [[17], "str | None makes the column nullable; plain str makes it NOT NULL."],
        [[20], "Prints the CREATE TABLE that the migration will contain."],
      ],
      realTitle: "the generated migration",
      real: "Autogenerate writes op.create_table calls in dependency order: users before documents, because documents points at users.",
      realCode: `def upgrade() -> None:
    op.create_table("users",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_table("documents",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )

def downgrade() -> None:
    op.drop_table("documents")
    op.drop_table("users")`,
      realNote: "downgrade drops them in the reverse order.",
      uses: ["Starting the database for a new app", "Test databases", "The live database"],
      slip: "You ask for SET NULL on a column that can't be empty.",
      slipCode: `from sqlalchemy import ForeignKey, create_engine, event, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Vendor(Base):
    __tablename__ = "vendors"
    id: Mapped[int] = mapped_column(primary_key=True)

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    vendor_id: Mapped[int] = mapped_column(ForeignKey("vendors.id", ondelete="SET NULL"))

engine = create_engine("sqlite://")
event.listen(engine, "connect", lambda conn, _: conn.execute("PRAGMA foreign_keys = ON"))
Base.metadata.create_all(engine)
with engine.begin() as conn:
    conn.execute(text("INSERT INTO vendors VALUES (1)"))
    conn.execute(text("INSERT INTO documents VALUES (1, 1)"))
    conn.execute(text("DELETE FROM vendors WHERE id = 1"))`,
      slipSee: "NOT NULL constraint failed: documents.vendor_id",
      slipFix: "Mapped[int] made vendor_id NOT NULL, so it can't be set to NULL. Write Mapped[int | None] for a foreign key that uses SET NULL.",
      q: { ask: "How do you make a column nullable in a SQLAlchemy model?", options: ["Mapped[str | None]", "Mapped[str]", "String(None)"], right: 0, why: "| None means it can be empty." },
      remember: "Models: Mapped[x] required, Mapped[x | None] optional, rules in __table_args__. Then autogenerate, read, upgrade.",
      checks: {
        example: { prints: "CREATE TABLE documents (\n\tid INTEGER NOT NULL, \n\tuser_id INTEGER NOT NULL, \n\ttitle VARCHAR(200) NOT NULL, \n\tnote VARCHAR, \n\tamount_paise INTEGER NOT NULL, \n\tPRIMARY KEY (id), \n\tCONSTRAINT amount_not_negative CHECK (amount_paise >= 0), \n\tFOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE\n)" },
        slip: { error: "NOT NULL constraint failed: documents.vendor_id" },
      },
    },
  ],
  restText: "This completes week 7: a documented schema with migrations and rules the database enforces.",
  later: [
    { name: "Password hashes", why: "Filling in users.password_hash safely.", when: "Lesson 35" },
    { name: "Filtering every query by owner", why: "What user_id is for.", when: "Lesson 37" },
  ],
  skip: [
    { name: "Partitioning and replication", why: "On this week's skip list." },
    { name: "Storing files in the database", why: "Files go in S3 in week 10; the database keeps their details." },
    { name: "Soft deletes and history tables", why: "Useful for audits; add them when you need them." },
  ],
  exercise: {
    kind: "code",
    title: "The Document model",
    text: "Users and Vendor are done. Finish Document: an owner user_id (required, deleted with the user), an optional vendor_id (emptied when the vendor is deleted), title, an optional invoice_number, amount_paise (never negative) and issued_on (a date). One user can't use the same invoice_number twice, and add an index on (user_id, issued_on) for the list screen.",
    file: "models.py",
    packages: ["sqlalchemy"],
    starter,
    answer,
    hints: [
      "user_id: Mapped[int] = mapped_column(ForeignKey(\"users.id\", ondelete=\"CASCADE\")), and vendor_id: Mapped[int | None] with ondelete=\"SET NULL\".",
      "invoice_number: Mapped[str | None], amount_paise: Mapped[int], issued_on: Mapped[date].",
      "__table_args__ = (CheckConstraint(\"amount_paise >= 0\"), UniqueConstraint(\"user_id\", \"invoice_number\"), Index(\"documents_user_issued\", \"user_id\", \"issued_on\"))",
    ],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Document needs the columns user_id, vendor_id, title, invoice_number, amount_paise and issued_on.", test: "{'user_id', 'vendor_id', 'title', 'invoice_number', 'amount_paise', 'issued_on'} <= set(Document.__table__.c.keys())" },
      { say: "user_id is required and points at users.id, deleting documents with their user.", test: "(lambda c: not c.nullable and [(f.target_fullname, f.ondelete) for f in c.foreign_keys] == [('users.id', 'CASCADE')])(Document.__table__.c.user_id)" },
      { say: "vendor_id is optional and points at vendors.id, emptied when the vendor is deleted.", test: "(lambda c: c.nullable and [(f.target_fullname, f.ondelete) for f in c.foreign_keys] == [('vendors.id', 'SET NULL')])(Document.__table__.c.vendor_id)" },
      { say: "invoice_number is optional; title, amount_paise and issued_on are required.", test: "(lambda c: c.invoice_number.nullable and not c.title.nullable and not c.amount_paise.nullable and not c.issued_on.nullable)(Document.__table__.c)" },
      { say: "issued_on should be a date.", test: "type(Document.__table__.c.issued_on.type).__name__ == 'Date'" },
      { say: "A negative amount should be refused.", test: "raises(lambda: engine.begin().__enter__().exec_driver_sql(\"INSERT INTO documents (user_id, title, amount_paise, issued_on) VALUES (1, 'x', -1, '2026-03-01')\"))" },
      { say: "One user can't use the same invoice_number twice.", test: "any({c.name for c in u.columns} == {'user_id', 'invoice_number'} for u in Document.__table__.constraints if type(u).__name__ == 'UniqueConstraint')" },
      { say: "Add an index on (user_id, issued_on).", test: "any([c.name for c in i.columns] == ['user_id', 'issued_on'] for i in Document.__table__.indexes)" },
    ] }],
  },
  build: {
    title: "Finish week 7: your API's schema with migrations",
    text: "Put the whole design into your document API: models, an initial migration, and the diagram in the README. That's week 7's goal.",
    needsComputer: true,
    steps: "dropdb docs && createdb docs\nalembic revision --autogenerate -m \"initial schema\"\nalembic upgrade head\npsql docs -c '\\dt'",
    tasks: [
      "Write models for users, vendors, documents, tags and document_tags",
      "Replace your earlier migrations with one initial migration, read it, and apply it to a fresh database",
      "Add your diagram and a short description of each table to the README",
      "Check every rule from lesson 31 is in the models",
      "Commit and push",
    ],
    proof: { label: "Paste the output of \\dt and \\d documents", help: "From psql." },
  },
  check: [
    { ask: "Which tables need a user_id?", options: ["Every table holding a user's own data", "Only users", "None; use the session"], right: 0, why: "So every query can filter by owner." },
    { ask: "vendor_id uses ON DELETE SET NULL. What type should it be?", options: ["Mapped[int | None]", "Mapped[int]", "Mapped[str]"], right: 0, why: "It must be allowed to be empty." },
  ],
  explain: "Present your schema as if to a teammate: each table, how they connect, and one rule the database enforces and why.",
  practice: [
    { ask: "Where do table-wide rules go in a SQLAlchemy model?", options: ["__table_args__", "__tablename__", "The docstring"], right: 0, why: "CheckConstraint, UniqueConstraint, Index." },
    { ask: "Why store amounts in paise?", options: ["Integers add up exactly", "Floats take more space", "PostgreSQL has no decimals"], right: 0, why: "Floats drift." },
    { ask: "What's the first step in designing a schema?", options: ["List what the app does and its nouns", "Write CREATE TABLE", "Add indexes"], right: 0, why: "Tables come from features." },
  ],
};
