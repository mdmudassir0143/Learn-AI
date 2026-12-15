import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 32,
  title: "Schema migrations",
  skill: "Data modelling",
  topics: [
    {
      short: "Create and apply a migration",
      head: "A migration is a small script that changes the tables, kept in Git with your code",
      concept: [
        "create_all only creates tables that don't exist; it never changes one that does. Once a table holds real data, you change it with migrations: numbered scripts with an upgrade() that makes the change and a downgrade() that undoes it. Alembic is the migration tool for SQLAlchemy.",
        "Alembic records which migration the database is at in a table called alembic_version. alembic upgrade head runs every migration the database hasn't had yet, in order. Every database, your laptop's, the test one and the live one, gets the same changes by running the same command.",
      ],
      why: "Without migrations, you change the live database by hand, and your laptop, your tests and the server slowly drift apart until something breaks only in production.",
      whyCode: `Base.metadata.create_all(engine)   # adds new tables, ignores new columns`,
      example: `pip install alembic
alembic init migrations
# in migrations/env.py:
#   from main import Base
#   target_metadata = Base.metadata
#   and read the URL: config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"])

# add  due_on: Mapped[date | None]  to Document in main.py, then:
alembic revision --autogenerate -m "add due_on to documents"
alembic upgrade head
alembic current`,
      walk: [
        [[0, 1], "Install Alembic and create the migrations folder."],
        [[2, 3, 4, 5], "Tell Alembic where your models are and which database to use."],
        [[8], "Compare the models with the database and write a migration for the difference."],
        [[9], "Run every migration this database hasn't had."],
        [[10], "Prints the revision the database is at now."],
      ],
      realTitle: "the migration file Alembic writes",
      real: "Each migration is a Python file in migrations/versions. down_revision links it to the one before, which is how Alembic knows the order.",
      realCode: `"""add due_on to documents"""
from alembic import op
import sqlalchemy as sa

revision = "3f2a9c1b7d10"
down_revision = "8e1d0c4a2b55"

def upgrade() -> None:
    op.add_column("documents", sa.Column("due_on", sa.Date(), nullable=True))

def downgrade() -> None:
    op.drop_column("documents", "due_on")`,
      realNote: "Commit migration files with the model change they belong to.",
      uses: ["Adding a column", "Adding a table or constraint", "Every deploy"],
      slip: "Alembic can't see your models.",
      slipCode: `alembic revision --autogenerate -m "add due_on"
# the new file contains:
def upgrade() -> None:
    pass`,
      slipSee: "def upgrade() -> None:\n    pass",
      slipFix: "an empty migration means target_metadata in env.py isn't set to your Base.metadata, or the model isn't imported. Fix env.py, delete the empty file, and generate again.",
      q: { ask: "What does alembic upgrade head do?", options: ["Runs every migration this database hasn't had yet", "Creates all tables from scratch", "Writes a new migration"], right: 0, why: "head is the newest migration." },
      remember: "Change the model, alembic revision --autogenerate -m \"...\", read it, alembic upgrade head.",
      link: { name: "Alembic tutorial", url: "https://alembic.sqlalchemy.org/en/latest/tutorial.html", time: "20 min: read up to Running our Second Migration, then Auto Generating Migrations" },
    },
    {
      short: "Read it before running",
      head: "Autogenerate makes a draft; read it, because it can be wrong",
      concept: [
        "Autogenerate compares models and tables and guesses. It's often right, but it can't see a rename: renaming title to name looks like \"drop title, add name\", which deletes every title.",
        "It also can't know your data. Adding a NOT NULL column to a table that has rows fails, because the existing rows have no value. Give it a server_default, or add it nullable, fill it in, then make it NOT NULL in a second step.",
      ],
      why: "A migration runs against your real data. A wrong one can delete a column of financial records in a second, so a person reads every one before it runs.",
      whyCode: `op.drop_column("documents", "title")   # this deletes data
op.add_column("documents", sa.Column("name", ...))`,
      example: `def upgrade() -> None:
    op.alter_column("documents", "title", new_column_name="name")

def downgrade() -> None:
    op.alter_column("documents", "name", new_column_name="title")`,
      walk: [
        [[1], "After reading the draft, you replace drop and add with a rename, which keeps the data."],
        [[4], "And the reverse, so it can be undone."],
      ],
      realTitle: "adding a required column to a table with rows",
      real: "Every document needs a currency now. server_default fills in INR for the rows already there, so NOT NULL can be added in one step.",
      realCode: `def upgrade() -> None:
    op.add_column(
        "documents",
        sa.Column("currency", sa.String(3), nullable=False, server_default="INR"),
    )

def downgrade() -> None:
    op.drop_column("documents", "currency")`,
      realNote: "server_default is set by the database, so it also fills the existing rows.",
      uses: ["Renames", "New required columns", "Changing a column's type"],
      slip: "You add a NOT NULL column with no default to a table that has rows.",
      slipCode: `op.add_column("documents", sa.Column("currency", sa.String(3), nullable=False))
# alembic upgrade head:
# ERROR:  column "currency" of relation "documents" contains null values`,
      slipSee: "contains null values",
      slipFix: "the existing rows would have no currency. Add server_default=\"INR\", or add the column as nullable, fill it with an UPDATE, then make it NOT NULL.",
      q: { ask: "You renamed a column in the model. What does autogenerate usually write?", options: ["Drop the old column and add a new one", "A rename", "Nothing"], right: 0, why: "Fix it by hand to a rename." },
      remember: "Read every migration. Watch for drops, renames and new NOT NULL columns.",
    },
    {
      short: "Roll one back",
      head: "downgrade undoes a migration; a new migration fixes one that's already shared",
      concept: [
        "alembic downgrade -1 runs the newest migration's downgrade(), moving the database back one step. Use it on your laptop when a migration you just wrote turns out wrong: downgrade, fix the file, upgrade again.",
        "Once a migration has run anywhere else, on a teammate's machine or the live server, don't edit it. Those databases already think they've had it. Write a new migration that makes the correction instead. And a downgrade that drops a column loses that column's data, so on live data, fixing forward is usually safer.",
      ],
      why: "You'll write a wrong migration sooner or later. Knowing how to undo one calmly, and when not to, is what makes migrations safe.",
      whyCode: `alembic downgrade -1`,
      example: `alembic history
alembic current
alembic downgrade -1
# fix the migration file, then
alembic upgrade head`,
      walk: [
        [[0], "Lists every migration, newest first."],
        [[1], "Which one this database is at."],
        [[2], "Undo the newest."],
        [[4], "Run the fixed version."],
      ],
      realTitle: "migrations on every deploy",
      real: "Apps run alembic upgrade head just before the new version starts, so the tables always match the code. You'll set this up in week 10.",
      realCode: `# start.sh, run by the container
alembic upgrade head
fastapi run main.py --port 8000`,
      realNote: "If the migration fails, the new version doesn't start.",
      uses: ["Fixing a migration on your laptop", "Deploys", "Testing that downgrade works"],
      slip: "You edit a migration that has already run on another database.",
      slipCode: `# edited 3f2a9c1b7d10 after it ran on the server, then:
alembic upgrade head
# nothing happens: the server is already at 3f2a9c1b7d10`,
      slipSee: "nothing happens",
      slipFix: "the server skips it because it's already recorded as done. Put the edit back, and write a new migration with the correction.",
      q: { ask: "A migration already ran on the live server and has a mistake. What do you do?", options: ["Write a new migration that fixes it", "Edit the old migration", "Delete the migrations folder"], right: 0, why: "Fix forward; shared history doesn't change." },
      remember: "downgrade -1 on your laptop. Once shared, fix forward with a new migration.",
    },
  ],
  restText: "Migrations feel like extra work for one person on a laptop, and save you the first time your API has real users.",
  later: [
    { name: "Indexes in migrations", why: "op.create_index, next lesson.", when: "Lesson 33" },
    { name: "Your first full migration", why: "The whole document schema.", when: "Lesson 34" },
    { name: "Running migrations on deploy", why: "Before the new version starts.", when: "Week 10" },
  ],
  skip: [
    { name: "Branching and merging migrations", why: "Needed when several people add migrations at once." },
    { name: "Data migrations at scale", why: "Batching updates over millions of rows." },
    { name: "Zero-downtime migrations", why: "Changes that never lock a busy table; a later concern." },
  ],
  exercise: {
    kind: "order",
    title: "Add a due date to documents safely",
    text: "Put the steps for adding a due_on column in a safe order.",
    items: [
      { code: "due_on: Mapped[date | None]   # in the Document model", does: "Change the model" },
      { code: "alembic revision --autogenerate -m \"add due_on to documents\"", does: "Generate a draft migration" },
      { code: "# open migrations/versions/..._add_due_on.py", does: "Read the draft: one add_column, and a drop_column in downgrade" },
      { code: "alembic upgrade head", does: "Apply it to your laptop's database" },
      { code: "alembic downgrade -1 && alembic upgrade head", does: "Check it can be undone and redone" },
      { code: "git add main.py migrations/ && git commit -m \"Add due_on\"", does: "Commit the model and migration together" },
    ],
    shown: [2, 5, 0, 3, 1, 4],
    hints: ["Autogenerate compares the model with the database, so change the model first.", "Read the draft before running it.", "Commit last, once it upgrades and downgrades cleanly."],
  },
  build: {
    title: "Move your API to Alembic",
    text: "Replace create_all with migrations, so every change to your tables from now on is a reviewed file in Git.",
    needsComputer: true,
    steps: "pip install alembic && pip freeze > requirements.txt\nalembic init migrations\n# edit migrations/env.py\nalembic revision --autogenerate -m \"initial tables\"\nalembic upgrade head",
    tasks: [
      "Set up Alembic and point env.py at your models and DATABASE_URL",
      "Remove create_all from main.py",
      "Make a migration that adds due_on to documents, read it, and apply it",
      "Downgrade and upgrade once to check it works both ways",
      "Commit the migrations folder and push",
    ],
    proof: { label: "Paste the output of alembic history", help: "Your migrations, newest first." },
  },
  check: [
    { ask: "Why use migrations instead of create_all once there's real data?", options: ["create_all never changes existing tables", "create_all deletes data", "Migrations are faster"], right: 0, why: "It only creates missing tables." },
    { ask: "Adding a NOT NULL column fails with \"contains null values\". Why?", options: ["Existing rows have no value for it", "The column name is taken", "Alembic isn't installed"], right: 0, why: "Add a server_default or fill it first." },
  ],
  explain: "Walk through how a new column gets from your model into the live database, and the two points where you'd stop and read.",
  practice: [
    { ask: "Which command writes a draft migration from your models?", options: ["alembic revision --autogenerate -m \"...\"", "alembic upgrade head", "alembic current"], right: 0, why: "Then read it." },
    { ask: "What does alembic downgrade -1 do?", options: ["Undoes the newest migration", "Deletes all migrations", "Lists migrations"], right: 0, why: "Runs its downgrade()." },
    { ask: "Where does Alembic record which migration a database is at?", options: ["The alembic_version table", "A file on your laptop", "Git"], right: 0, why: "Each database knows its own." },
  ],
};
