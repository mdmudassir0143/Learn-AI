/**
 * The practice database for weeks 6 and 7: vendors and the documents they sent.
 * It runs on SQLite in the browser; the SQL in the lessons is written so it also runs on PostgreSQL.
 */
export const SETUP = `import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE vendors (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL
);
CREATE TABLE documents (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    kind TEXT NOT NULL,
    amount_paise INTEGER NOT NULL,
    issued_on TEXT NOT NULL,
    vendor_id INTEGER REFERENCES vendors(id),
    paid INTEGER NOT NULL DEFAULT 0
);
INSERT INTO vendors (id, name, city) VALUES
    (1, 'Acme Supplies', 'Pune'),
    (2, 'Bright Power', 'Mumbai'),
    (3, 'City Telecom', 'Pune'),
    (4, 'Delta Couriers', 'Delhi');
INSERT INTO documents (id, title, kind, amount_paise, issued_on, vendor_id, paid) VALUES
    (1, 'Office chairs', 'invoice', 1250000, '2026-01-05', 1, 1),
    (2, 'January electricity', 'invoice', 480000, '2026-01-10', 2, 1),
    (3, 'Internet, January', 'invoice', 149900, '2026-01-12', 3, 0),
    (4, 'Printer paper', 'receipt', 35000, '2026-01-15', 1, 1),
    (5, 'February electricity', 'invoice', 512000, '2026-02-10', 2, 0),
    (6, 'Bank statement, January', 'statement', 0, '2026-02-01', NULL, 0),
    (7, 'Desk lamps', 'invoice', 260000, '2026-02-14', 1, 0),
    (8, 'Internet, February', 'invoice', 149900, '2026-02-12', 3, 0);
""")


def show(rows):
    for row in rows:
        print(*row, sep=" | ")
`;

/** The setup as a file next to the learner's code, so examples can start with: from setup import db, show */
export const SETUP_FILES = { "setup.py": SETUP };
