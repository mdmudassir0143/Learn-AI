import type { Lesson } from "@/lib/types";

const big = `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE documents (id INTEGER PRIMARY KEY, user_id INTEGER, vendor_id INTEGER, paid INTEGER, issued_on TEXT, title TEXT)")
db.executemany(
    "INSERT INTO documents (user_id, vendor_id, paid, issued_on, title) VALUES (?, ?, ?, ?, ?)",
    [(n % 500, n % 40, n % 3 == 0, f"2026-{n % 12 + 1:02}-{n % 28 + 1:02}", f"Doc {n}") for n in range(20000)],
)

def plan(sql):
    for row in db.execute("EXPLAIN QUERY PLAN " + sql):
        print(row[3])
`;

export const lesson: Lesson = {
  n: 33,
  title: "Indexes and reading a query plan",
  skill: "SQL",
  topics: [
    {
      short: "What an index speeds up",
      head: "An index lets the database jump to matching rows instead of reading them all",
      concept: [
        "Without an index, WHERE user_id = 7 makes the database read every row and keep the matches: a full scan. With 20 rows that's nothing; with 20 million it's seconds per request.",
        "CREATE INDEX documents_user_id ON documents (user_id) builds a sorted list of user_id values, each pointing at its row, like the index at the back of a book. WHERE, JOIN ... ON and ORDER BY on that column can then find rows directly. Primary keys and UNIQUE columns get one automatically.",
      ],
      why: "Every request in your API filters by the signed-in user. Without an index on user_id, each one reads the whole table, and the API gets slower with every document anyone uploads.",
      whyCode: `SELECT * FROM documents WHERE user_id = 7;   -- reads every row`,
      example: `${big}
sql = "SELECT title FROM documents WHERE user_id = 7"
plan(sql)
db.execute("CREATE INDEX documents_user_id ON documents (user_id)")
plan(sql)`,
      walk: [
        [[2, 3, 4, 5, 6, 7], "20,000 documents for 500 users."],
        [[9, 10, 11], "plan() asks SQLite how it would run a query, without running it."],
        [[14], "Before: SCAN, which reads every row."],
        [[15, 16], "After the index: SEARCH, which jumps to user 7's rows."],
      ],
      realTitle: "indexing foreign keys",
      real: "PostgreSQL doesn't index foreign key columns for you. Columns you join on or filter by, such as documents.user_id and documents.vendor_id, usually need one.",
      realCode: `${big}
db.execute("CREATE INDEX documents_vendor_id ON documents (vendor_id)")
plan("SELECT COUNT(*) FROM documents WHERE vendor_id = 3")`,
      realNote: "COVERING INDEX means the answer comes from the index alone, without reading the rows.",
      uses: ["Each user's documents", "Joins on foreign keys", "Sorting by date"],
      slip: "You wrap the column in a function.",
      slipCode: `${big}
db.execute("CREATE INDEX documents_title ON documents (title)")
plan("SELECT user_id FROM documents WHERE lower(title) = 'doc 7'")`,
      slipSee: "SCAN documents",
      slipFix: "the index holds title, not lower(title), so it can't be used. Compare the column as it is, or create an index on the expression: CREATE INDEX ... ON documents (lower(title)).",
      q: { ask: "What does SCAN in a query plan mean?", options: ["Every row is read", "An index is used", "The query failed"], right: 0, why: "SEARCH means an index is used." },
      remember: "Index the columns you filter, join and sort by. SCAN reads everything; SEARCH uses an index.",
      link: { name: "Use The Index, Luke: anatomy of an index", url: "https://use-the-index-luke.com/sql/anatomy", time: "15 min: read the chapter's three pages" },
      checks: {
        example: { prints: "SCAN documents\nSEARCH documents USING INDEX documents_user_id (user_id=?)" },
        real: { prints: "SEARCH documents USING COVERING INDEX documents_vendor_id (vendor_id=?)" },
        slip: { prints: "SCAN documents" },
      },
    },
    {
      short: "What it costs",
      head: "Indexes take space and slow down every write",
      concept: [
        "An index is a second copy of some columns, kept sorted. It uses disk space, and every INSERT, UPDATE or DELETE has to update every index on the table too.",
        "An index on several columns, (vendor_id, issued_on), is sorted by the first, then the second. It helps WHERE vendor_id = ?, and WHERE vendor_id = ? ORDER BY issued_on, but not WHERE issued_on = ? alone, just as a phone book sorted by surname, then first name, can't find everyone called Ravi.",
      ],
      why: "Adding an index to every column makes writes slow and wastes space. Add the ones your real queries need, and check that they're used.",
      whyCode: `-- one index per column, \"just in case\": every insert updates all of them`,
      example: `${big}
before = db.execute("PRAGMA page_count").fetchone()[0]
for column in ["user_id", "vendor_id", "paid", "issued_on", "title"]:
    db.execute(f"CREATE INDEX documents_{column} ON documents ({column})")
after = db.execute("PRAGMA page_count").fetchone()[0]
print(f"{after / before:.1f} times the space")`,
      walk: [
        [[13], "How many pages of storage the table uses."],
        [[14, 15], "An index on every column."],
        [[16, 17], "The database is now almost three times as big, and every write updates five indexes."],
      ],
      realTitle: "one index for a filter and a sort",
      real: "The vendor screen shows a vendor's documents, newest first. An index on (vendor_id, issued_on) finds the vendor's rows already in date order, so no sorting is needed.",
      realCode: `${big}
db.execute("CREATE INDEX documents_vendor_date ON documents (vendor_id, issued_on)")
plan("SELECT title FROM documents WHERE vendor_id = 3 ORDER BY issued_on DESC LIMIT 10")`,
      realNote: "No USE TEMP B-TREE FOR ORDER BY line: the index already gives the order.",
      uses: ["Filter then sort", "Deciding which indexes to drop", "Busy tables with many writes"],
      slip: "You filter on the second column of an index alone.",
      slipCode: `${big}
db.execute("CREATE INDEX documents_vendor_date ON documents (vendor_id, issued_on)")
plan("SELECT title FROM documents WHERE issued_on = '2026-03-04'")`,
      slipSee: "SCAN documents",
      slipFix: "the index is sorted by vendor_id first, so it can't find a date on its own. Put the column you filter on alone first, or add a separate index on issued_on if this query matters.",
      q: { ask: "An index on (vendor_id, issued_on). Which query can use it?", options: ["WHERE vendor_id = 3 ORDER BY issued_on", "WHERE issued_on = '2026-03-04'", "WHERE title = 'Rent'"], right: 0, why: "It must start with the first column." },
      remember: "Each index costs space and write time. Multi-column indexes work from the first column.",
      checks: {
        example: { prints: "2.8 times the space" },
        real: { prints: "SEARCH documents USING INDEX documents_vendor_date (vendor_id=?)" },
        slip: { prints: "SCAN documents" },
      },
    },
    {
      short: "Read EXPLAIN ANALYZE",
      head: "EXPLAIN ANALYZE runs a query and shows how PostgreSQL did it, and how long each step took",
      concept: [
        "In psql, EXPLAIN ANALYZE SELECT ... runs the query and prints its plan as a tree. Look for three things: Seq Scan, which reads every row, versus Index Scan or Bitmap Index Scan; rows=, how many rows each step produced; and the actual time, in milliseconds, with the total Execution Time at the bottom.",
        "A Seq Scan with a Filter line that removes most rows is the classic sign of a missing index. On a tiny table PostgreSQL may choose a Seq Scan even when an index exists, because reading a few rows is quicker; test with realistic amounts of data.",
      ],
      why: "\"The API is slow\" becomes \"this query reads 2 million rows to return 12\" in one command, and you can see whether your fix worked.",
      whyCode: `EXPLAIN ANALYZE SELECT title FROM documents WHERE user_id = 7;`,
      example: `docs=# EXPLAIN ANALYZE SELECT title FROM documents WHERE user_id = 7;
 Seq Scan on documents  (cost=0.00..4334.00 rows=40 width=12) (actual time=0.031..21.4 rows=40 loops=1)
   Filter: (user_id = 7)
   Rows Removed by Filter: 199960
 Execution Time: 21.5 ms

docs=# CREATE INDEX documents_user_id ON documents (user_id);
docs=# EXPLAIN ANALYZE SELECT title FROM documents WHERE user_id = 7;
 Index Scan using documents_user_id on documents  (cost=0.42..8.6 rows=40 width=12) (actual time=0.02..0.06 rows=40 loops=1)
   Index Cond: (user_id = 7)
 Execution Time: 0.08 ms`,
      walk: [
        [[1], "Seq Scan: every row is read."],
        [[2, 3], "To keep 40 rows, almost 200,000 were thrown away. That's the sign."],
        [[4], "21.5 milliseconds."],
        [[8, 9], "With the index: Index Scan, and the condition is answered by the index."],
        [[10], "0.08 milliseconds, over 200 times faster."],
      ],
      realTitle: "checking a query from your Python code",
      real: "When one route is slow, copy its SQL, put EXPLAIN in front, and run it. SQLAlchemy can print the SQL a query will run.",
      realCode: `from sqlalchemy import Integer, String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(200))

query = select(Document.title).where(Document.user_id == 7)
print(query.compile(compile_kwargs={"literal_binds": True}))`,
      realNote: "Paste what it prints after EXPLAIN ANALYZE in psql.",
      uses: ["A slow route", "Checking a new index is used", "Before and after a change"],
      slip: "You run EXPLAIN ANALYZE on a DELETE.",
      slipCode: `docs=# EXPLAIN ANALYZE DELETE FROM documents WHERE paid = 1;
 Delete on documents ...
docs=# SELECT COUNT(*) FROM documents WHERE paid = 1;
 0`,
      slipSee: " 0",
      slipFix: "ANALYZE really runs the statement, so the rows are gone. For changes, wrap it: BEGIN; EXPLAIN ANALYZE DELETE ...; ROLLBACK;",
      q: { ask: "A plan shows Seq Scan and Rows Removed by Filter: 199960. What's likely missing?", options: ["An index on the filtered column", "A primary key", "A LIMIT"], right: 0, why: "Almost every row was read and thrown away." },
      remember: "EXPLAIN ANALYZE: look for Seq Scan, rows removed by filter, and Execution Time.",
      link: { name: "PostgreSQL docs: using EXPLAIN", url: "https://www.postgresql.org/docs/current/using-explain.html", time: "15 min: read 14.1.1 and 14.1.2" },
      checks: {
        real: { prints: "SELECT documents.title \nFROM documents \nWHERE documents.user_id = 7" },
      },
    },
  ],
  restText: "Most slow APIs are slow because of one or two missing indexes. You now know how to find them.",
  later: [
    { name: "Indexes in your schema", why: "The document API's first migration.", when: "Lesson 34" },
    { name: "Logs that show slow requests", why: "Finding which route to EXPLAIN.", when: "Lesson 49" },
  ],
  skip: [
    { name: "Index types (GIN, GiST, BRIN)", why: "The default B-tree covers equality, ranges and sorting." },
    { name: "Partial indexes", why: "Indexes on some rows; handy later." },
    { name: "Database tuning", why: "On week 6's skip list." },
  ],
  exercise: {
    kind: "code",
    title: "Make the unpaid list fast",
    text: "The home screen runs QUERY for every user. Add one index so its plan has no SCAN of documents and no TEMP B-TREE for sorting. Don't change QUERY.",
    file: "indexes.py",
    starter: `${big}
QUERY = "SELECT title FROM documents WHERE user_id = 7 AND paid = 0 ORDER BY issued_on DESC LIMIT 20"

# Add your CREATE INDEX here

plan(QUERY)
`,
    answer: `${big}
QUERY = "SELECT title FROM documents WHERE user_id = 7 AND paid = 0 ORDER BY issued_on DESC LIMIT 20"

db.execute("CREATE INDEX documents_user_unpaid ON documents (user_id, paid, issued_on)")

plan(QUERY)
`,
    hints: ["The query filters on user_id and paid, then sorts by issued_on.", "An index can cover all three, in the order: filters first, then the sort.", "CREATE INDEX documents_user_unpaid ON documents (user_id, paid, issued_on)"],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Use QUERY as it was given.", test: "QUERY == 'SELECT title FROM documents WHERE user_id = 7 AND paid = 0 ORDER BY issued_on DESC LIMIT 20'" },
      { say: "Add an index: the plan still has SCAN documents.", test: "'SCAN documents' not in out" },
      { say: "The plan still sorts with a TEMP B-TREE. Put issued_on in the index too, after the columns you filter on.", test: "'TEMP B-TREE' not in out" },
      { say: "Add just one index.", test: "db.execute(\"SELECT COUNT(*) FROM sqlite_master WHERE type = 'index'\").fetchone()[0] == 1" },
    ] }],
  },
  build: {
    title: "Find and fix a slow query",
    text: "Fill your PostgreSQL database with enough documents to see the difference, then index the queries your API runs.",
    needsComputer: true,
    steps: "psql docs\nINSERT INTO documents (title, kind, amount_paise, issued_on)\n  SELECT 'Doc ' || n, 'invoice', n * 100, DATE '2026-01-01' + (n % 365)\n  FROM generate_series(1, 200000) AS n;\nEXPLAIN ANALYZE SELECT title FROM documents WHERE issued_on = DATE '2026-03-04';",
    tasks: [
      "Load 200,000 test documents with generate_series",
      "Run EXPLAIN ANALYZE on the query behind your list route and note the Execution Time",
      "Add an index in a new Alembic migration with op.create_index",
      "Run EXPLAIN ANALYZE again and compare",
      "Commit the migration and push",
    ],
    proof: { label: "Paste both Execution Time lines, before and after", help: "From EXPLAIN ANALYZE in psql." },
  },
  check: [
    { ask: "Why not index every column?", options: ["Each index takes space and slows every write", "PostgreSQL allows only one", "Indexes make reads slower"], right: 0, why: "Index what your queries need." },
    { ask: "What does Index Scan in EXPLAIN ANALYZE mean?", options: ["The index was used to find rows", "Every row was read", "The index was rebuilt"], right: 0, why: "Seq Scan reads everything." },
  ],
  explain: "Your list route got slow after a month of uploads. Explain how you'd find the cause and check your fix.",
  practice: [
    { ask: "Which columns usually need an index?", options: ["Ones you filter, join or sort by", "Every text column", "Only the primary key"], right: 0, why: "Primary keys already have one." },
    { ask: "An index on (a, b). Can it help WHERE b = 1 alone?", options: ["No", "Yes", "Only with LIMIT"], right: 0, why: "It's sorted by a first." },
    { ask: "Why wrap EXPLAIN ANALYZE DELETE in BEGIN and ROLLBACK?", options: ["ANALYZE really runs the delete", "It's faster", "It's required syntax"], right: 0, why: "Roll it back to keep the rows." },
  ],
};
