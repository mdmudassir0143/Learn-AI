import type { Lesson } from "@/lib/types";

const app = `import os
from fastapi import Depends, FastAPI
from pydantic import BaseModel
from sqlalchemy import String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

engine = create_engine(os.environ.get("DATABASE_URL", "sqlite:///docs.db"))

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))

def get_session():
    with Session(engine) as session:
        yield session

class DocumentIn(BaseModel):
    title: str

app = FastAPI()

@app.post("/documents", status_code=201)
def create(body: DocumentIn, session: Session = Depends(get_session)):
    doc = Document(title=body.title)
    session.add(doc)
    session.commit()
    return {"id": doc.id, "title": doc.title}

@app.get("/documents")
def list_documents(session: Session = Depends(get_session)):
    return [{"id": d.id, "title": d.title} for d in session.scalars(select(Document))]
`;

/** The real database already has a customer's document in it, so tests that use it see one too many. */
const main = `${app}
Base.metadata.create_all(engine)
with Session(engine) as session:
    session.add(Document(title="A real customer's tax return"))
    session.commit()
`;

const fixtures = `import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
from main import Base, app, get_session

@pytest.fixture
def client():
    engine = create_engine("sqlite://", poolclass=StaticPool)
    Base.metadata.create_all(engine)

    def test_session():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = test_session
    yield TestClient(app)
    app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)
`;

export const lesson: Lesson = {
  n: 40,
  title: "API tests with a test database",
  skill: "Testing APIs",
  topics: [
    {
      short: "Use a separate test database",
      head: "Tests get their own empty database, never the one with real data",
      concept: [
        "Tests create, change and delete data. Pointed at your real database, they'd mix test documents in with real ones, or delete real ones, and their results would depend on whatever happened to be there.",
        "FastAPI lets a test swap any dependency: app.dependency_overrides[get_session] = test_session. Every route that asks for get_session then gets a session on the test database instead. For quick tests, an in-memory SQLite database works; for tests that need PostgreSQL's exact behaviour, point a second DATABASE_URL at a separate test database.",
      ],
      why: "A test suite that touches real data is dangerous to run, so nobody runs it. One that starts empty every time can run on every push.",
      whyCode: `pytest   # deleted 40 real documents`,
      example: `from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

def get_session():
    return "the real database"

app = FastAPI()

@app.get("/where")
def where(session=Depends(get_session)):
    return {"using": session}

client = TestClient(app)
print(client.get("/where").json())
app.dependency_overrides[get_session] = lambda: "the test database"
print(client.get("/where").json())
app.dependency_overrides.clear()`,
      walk: [
        [[3, 4], "Stands in for the real session."],
        [[13], "Normally, routes get the real one."],
        [[14, 15], "With an override, the same route gets the test one."],
        [[16], "Remove overrides afterwards, so later tests start clean."],
      ],
      realTitle: "a test database for SQLAlchemy",
      real: "sqlite:// with StaticPool is one database in memory that every session shares: created in milliseconds, and gone when the test ends.",
      realCode: `from sqlalchemy import String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column
from sqlalchemy.pool import StaticPool

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))

engine = create_engine("sqlite://", poolclass=StaticPool)
Base.metadata.create_all(engine)
with Session(engine) as session:
    session.add(Document(title="Test invoice"))
    session.commit()
with Session(engine) as session:
    print(session.scalars(select(Document.title)).all())`,
      realNote: "Without StaticPool, each new connection to sqlite:// would get its own empty database.",
      uses: ["Every API test", "Testing against PostgreSQL in CI", "Trying risky changes safely"],
      slip: "Your tests use the app's real database.",
      slipCode: `real = ["A real customer's tax return"]

def test_create_and_list():
    real.append("Test invoice")
    assert len(real) == 1

try:
    test_create_and_list()
except AssertionError:
    print("failed, and a test document is now in the real data:", real)`,
      slipSee: "a test document is now in the real data",
      slipFix: "override get_session with a session on a test database, in a fixture, so every test starts empty.",
      q: { ask: "How does a FastAPI test swap the database session?", options: ["app.dependency_overrides[get_session] = test_session", "By editing main.py", "By setting a global variable"], right: 0, why: "Every route then gets the test session." },
      remember: "Tests use their own database: override get_session, and clear the overrides afterwards.",
      link: { name: "FastAPI: testing dependencies with overrides", url: "https://fastapi.tiangolo.com/advanced/testing-dependencies/", time: "10 min" },
      checks: {
        example: { prints: "{'using': 'the real database'}\n{'using': 'the test database'}" },
        real: { prints: "['Test invoice']" },
        slip: { prints: "failed, and a test document is now in the real data: [\"A real customer's tax return\", 'Test invoice']" },
      },
    },
    {
      short: "Clean up with yield fixtures",
      head: "A fixture that yields sets up before the test and cleans up after it",
      concept: [
        "Code before yield runs before the test, the yielded value is what the test receives, and code after yield runs when the test ends, even if it failed. That's where cleanup goes: clear the overrides, drop the tables, close connections.",
        "This client fixture does all of it: makes an empty database, creates the tables, overrides get_session, yields a TestClient, then clears the overrides and drops the tables. Each test that asks for client gets a fresh, empty API.",
      ],
      why: "Without cleanup, one test's data leaks into the next, and tests pass or fail depending on their order. Those failures are the hardest to understand.",
      whyCode: `@pytest.fixture
def client():
    ...setup...
    yield TestClient(app)
    ...cleanup...`,
      example: fixtures,
      walk: [
        [[9, 10], "A new in-memory database, with the tables."],
        [[12, 13, 14], "Sessions on that database."],
        [[16], "Every route now uses it."],
        [[17], "The test runs here, with a client."],
        [[18, 19], "After the test, even a failed one: undo the override and drop the tables."],
      ],
      realTitle: "the order things happen",
      real: "pytest runs a yield fixture like this generator: up to yield, then the test, then the rest.",
      realCode: `def fixture():
    print("set up")
    yield "client"
    print("clean up")

steps = fixture()
value = next(steps)
print("test runs with", value)
next(steps, None)`,
      realNote: "next() runs up to the yield; the second next() runs the rest.",
      uses: ["Test databases", "Temporary files", "Overrides and settings"],
      slip: "You return instead of yield, so cleanup never runs.",
      slipCode: `overrides = {}

def client():
    overrides["get_session"] = "test session"
    return "client"
    overrides.clear()

client()
print(overrides)`,
      slipSee: "{'get_session': 'test session'}",
      slipFix: "return ends the function, so the line after it never runs and the override stays for every later test. Use yield.",
      q: { ask: "When does the code after yield in a fixture run?", options: ["After the test, even if it failed", "Before the test", "Only if the test passed"], right: 0, why: "Cleanup always happens." },
      remember: "Set up, yield the value, clean up. Every test gets a fresh database.",
      checks: {
        real: { prints: "set up\ntest runs with client\nclean up" },
        slip: { prints: "{'get_session': 'test session'}" },
      },
    },
    {
      short: "Share fixtures with conftest.py and scope",
      head: "conftest.py shares fixtures across files; scope says how often a fixture runs",
      concept: [
        "Fixtures in tests/conftest.py are available to every test file in that folder, with no import. That's where client, the users' headers and sample documents go, so test files contain only tests.",
        "scope sets how often a fixture is made. The default, scope=\"function\", makes it again for every test: safe, because nothing is shared. scope=\"session\" makes it once for the whole run: good for slow, read-only things such as creating a PostgreSQL engine, but data put in it is shared by every test.",
      ],
      why: "As tests grow, shared fixtures keep them short, and the right scope keeps them fast without letting tests affect each other.",
      whyCode: `@pytest.fixture(scope="session")
def engine(): ...`,
      example: `tests/
  conftest.py          # engine (scope="session"), client, asha, ravi
  test_documents.py    # def test_create(client): ...
  test_access.py       # def test_other_user(client, asha, ravi): ...`,
      walk: [
        [[1], "One place for fixtures."],
        [[2, 3], "Test files just name the fixtures they need."],
      ],
      realTitle: "a slow fixture made once",
      real: "Connecting to PostgreSQL and creating tables takes a while. Do it once per run with scope=\"session\", and keep the fast, per-test fixtures for data.",
      realCode: `import pytest

calls = []

@pytest.fixture(scope="session")
def engine():
    calls.append("engine")
    return "postgresql engine"

@pytest.fixture
def client(engine):
    calls.append("client")
    return "client"

def test_one(client): pass
def test_two(client): pass`,
      realNote: "Run with pytest, calls ends as engine, client, client: one engine, a client per test.",
      uses: ["Shared users and clients", "Expensive setup", "Large test suites"],
      slip: "You give a fixture holding data scope=\"session\".",
      slipCode: `shared = []

def test_create():
    shared.append("Test invoice")
    assert len(shared) == 1

def test_starts_empty():
    assert shared == [], f"left over from another test: {shared}"

test_create()
try:
    test_starts_empty()
except AssertionError as error:
    print(error)`,
      slipSee: "left over from another test",
      slipFix: "a session-scoped database keeps every test's data. Keep data fixtures function-scoped, so each test starts empty.",
      q: { ask: "Which scope makes a fixture once for the whole test run?", options: ["scope=\"session\"", "scope=\"function\"", "No scope"], right: 0, why: "Function is the default: once per test." },
      remember: "Fixtures in conftest.py. Function scope for data, session scope for slow, shared setup.",
      checks: {
        slip: { prints: "left over from another test: ['Test invoice']" },
      },
    },
  ],
  restText: "With a fresh database per test, your test suite is safe to run anywhere, as often as you like.",
  later: [
    { name: "Running tests in Docker", why: "With a real PostgreSQL next to the API.", when: "Lesson 42" },
    { name: "Running them on every push", why: "GitHub Actions.", when: "Lesson 43" },
  ],
  skip: [
    { name: "Test plugins", why: "On this week's skip list." },
    { name: "Factories for test data", why: "Libraries that make sample rows; plain fixtures are enough." },
    { name: "Transactions rolled back per test", why: "A faster cleanup for big suites; drop and create is simpler." },
  ],
  exercise: {
    kind: "code",
    title: "Tests that never touch real data",
    text: "main.py's database already holds a real customer's document. Write a client fixture that gives each test a fresh in-memory database through dependency_overrides, and cleans up afterwards. Then test that the list starts empty, and that a created document is listed.",
    file: "test_documents.py",
    mode: "pytest",
    packages: ["fastapi", "sqlalchemy"],
    files: { "main.py": main },
    broken: [
      { files: { "main.py": main.replace("    session.commit()\n    return", "    session.flush()\n    return") }, say: "Your tests pass even when POST never saves the document. After creating one, check it's in the list." },
      { files: { "main.py": main.replace('return [{"id": d.id, "title": d.title} for d in session.scalars(select(Document))]', 'return [{"id": d.id, "title": d.title} for d in session.scalars(select(Document))][:0]') }, say: "Your tests pass even when the list is always empty. Check the created document's title is in it." },
    ],
    starter: `from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_list_starts_empty():
    assert client.get("/documents").json() == []

def test_create_then_list():
    client.post("/documents", json={"title": "Test invoice"})
    assert [d["title"] for d in client.get("/documents").json()] == ["Test invoice"]
`,
    answer: `${fixtures}

def test_list_starts_empty(client):
    assert client.get("/documents").json() == []

def test_create_then_list(client):
    assert client.post("/documents", json={"title": "Test invoice"}).status_code == 201
    assert [d["title"] for d in client.get("/documents").json()] == ["Test invoice"]
`,
    hints: [
      "Make a client fixture: engine = create_engine(\"sqlite://\", poolclass=StaticPool), then Base.metadata.create_all(engine).",
      "Define test_session() that opens Session(engine) and yields it, and set app.dependency_overrides[get_session] = test_session.",
      "yield TestClient(app), then clear the overrides and drop the tables. Give both tests a client parameter.",
    ],
    runLabel: "Run tests",
  },
  build: {
    title: "A test database for your document API",
    text: "Move your project's tests onto a separate database, so they can run anywhere without touching real data.",
    needsComputer: true,
    steps: "createdb docs_test\nexport TEST_DATABASE_URL=\"postgresql+psycopg://$(whoami)@localhost:5432/docs_test\"\npytest -q",
    tasks: [
      "Create a docs_test database",
      "In tests/conftest.py, make a session-scoped engine on TEST_DATABASE_URL and a client fixture that overrides get_session",
      "Create the tables before each test and drop them after",
      "Move the users' headers and sample data fixtures into conftest.py",
      "Run pytest twice in a row and check both runs pass, then commit and push",
    ],
    proof: { label: "Paste pytest's output", help: "The line with how many passed." },
  },
  check: [
    { ask: "Why does each test get a new empty database?", options: ["So tests can't affect each other or real data", "It's required by pytest", "It's faster than one database"], right: 0, why: "Order and leftovers stop mattering." },
    { ask: "Where does cleanup go in a fixture?", options: ["After yield", "Before yield", "In the test"], right: 0, why: "It runs after the test, pass or fail." },
  ],
  explain: "Explain how your tests get a fresh database for each test, from the fixture to the route's session.",
  practice: [
    { ask: "What does app.dependency_overrides do?", options: ["Replaces a dependency for every route", "Removes a route", "Speeds up tests"], right: 0, why: "Tests use it to swap the session." },
    { ask: "Where do fixtures shared by many test files go?", options: ["conftest.py", "main.py", "pytest.ini"], right: 0, why: "Found automatically." },
    { ask: "What's the default fixture scope?", options: ["function: once per test", "session", "module"], right: 0, why: "Safest: nothing shared." },
  ],
};
