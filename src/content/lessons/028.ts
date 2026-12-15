import type { Lesson } from "@/lib/types";

const model = `from sqlalchemy import create_engine, String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session

engine = create_engine("sqlite:///docs.db")

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    amount_paise: Mapped[int]

Base.metadata.create_all(engine)`;

export const lesson: Lesson = {
  n: 28,
  title: "Connecting FastAPI to PostgreSQL",
  skill: "SQL",
  topics: [
    {
      short: "Connection string in a setting",
      head: "The database's address comes from a setting, not from your code",
      concept: [
        "A connection string names the database: postgresql+psycopg://user:password@host:port/database. SQLAlchemy, the library most Python apps use to talk to databases, turns it into an engine with create_engine(url). The engine opens connections when you need them.",
        "Read the string from an environment variable with os.environ.get(\"DATABASE_URL\", default). Your laptop, the test run and the live server each set their own value, and the password never goes into Git. These examples use SQLite, whose string is sqlite:///docs.db; the same code works with PostgreSQL by changing only the setting.",
      ],
      why: "A password in your code ends up on GitHub, and an address in your code means you can't point tests at a test database.",
      whyCode: `engine = create_engine("postgresql+psycopg://app:secret@localhost:5432/docs")   # password now in Git`,
      example: `import os
from sqlalchemy import create_engine

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///docs.db")
engine = create_engine(DATABASE_URL)
print(engine.url.drivername, engine.url.database)`,
      walk: [
        [[3], "Use DATABASE_URL if it's set, otherwise a local SQLite file."],
        [[4], "The engine. Nothing connects yet."],
        [[5], "Prints sqlite docs.db. Set DATABASE_URL to a PostgreSQL string and the same line prints postgresql+psycopg docs."],
      ],
      realTitle: "logging which database you're using",
      real: "Apps log the database they connected to when they start, so you can tell a test run from the live one. render_as_string(hide_password=True) keeps the password out of the logs.",
      realCode: `from sqlalchemy import make_url

url = make_url("postgresql+psycopg://app:secret@localhost:5432/docs")
print(url.host, url.port, url.database)
print(url.render_as_string(hide_password=True))`,
      realNote: "make_url reads a string without connecting, so this runs anywhere.",
      uses: ["Your laptop's database", "A separate test database", "The live database on AWS"],
      slip: "Your password has an @ in it.",
      slipCode: `from sqlalchemy import make_url

url = make_url("postgresql+psycopg://app:p@ss@localhost:5432/docs")
print(url.password, url.host)`,
      slipSee: "p ss@localhost",
      slipFix: "@ separates the password from the host, so the address is read wrongly and the connection fails. Encode special characters: urllib.parse.quote_plus(\"p@ss\") gives p%40ss.",
      q: { ask: "Where should DATABASE_URL come from?", options: ["An environment variable", "A line in main.py", "The README"], right: 0, why: "Each place sets its own, and secrets stay out of Git." },
      remember: "create_engine(os.environ.get(\"DATABASE_URL\", ...)). One setting, different per place.",
      link: { name: "SQLAlchemy: establishing connectivity", url: "https://docs.sqlalchemy.org/en/20/tutorial/engine.html", time: "5 min" },
      checks: {
        example: { prints: "sqlite docs.db" },
        real: { prints: "localhost 5432 docs\npostgresql+psycopg://app:***@localhost:5432/docs" },
        slip: { prints: "p ss@localhost" },
      },
    },
    {
      short: "Open and close sessions",
      head: "A model class describes a table; a session reads and writes it",
      concept: [
        "With SQLAlchemy's ORM, a class describes a table: class Document(Base) with __tablename__ and one Mapped line per column. Base.metadata.create_all(engine) creates the tables that don't exist yet; in week 7 migrations take over that job.",
        "A Session is one unit of work. Open it with with Session(engine) as session:, then session.add(obj) to insert, session.get(Document, 7) to read by id, session.scalars(select(Document)) for queries, and session.commit() to save. The with block closes it, giving the connection back.",
      ],
      why: "Sessions that aren't closed keep connections open. A database allows only so many, and once they're used up every request waits.",
      whyCode: `session = Session(engine)
...   # never closed: one connection lost per request`,
      example: `${model}

with Session(engine) as session:
    session.add(Document(title="March invoice", amount_paise=1250000))
    session.commit()

with Session(engine) as session:
    for doc in session.scalars(select(Document)):
        print(doc.id, doc.title)`,
      walk: [
        [[8, 9, 10, 11, 12], "The documents table as a class. Mapped[int] is a whole-number column; String(200) limits the title's length."],
        [[14], "Creates the table if it isn't there."],
        [[16, 17, 18], "One session: add a document and commit to save it. The session closes at the end of the with block."],
        [[20, 21, 22], "A new session reads every document back. Prints 1 March invoice."],
      ],
      realTitle: "one session per request",
      real: "In FastAPI, a dependency opens a session for each request and closes it afterwards, even if the route raises an error. yield hands the session to the route, and the code after yield runs when the route is done.",
      realCode: `${model}
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

def get_session():
    with Session(engine) as session:
        yield session

app = FastAPI()

@app.get("/documents/count")
def count(session: Session = Depends(get_session)):
    return {"documents": len(session.scalars(select(Document)).all())}

print(TestClient(app).get("/documents/count").json())`,
      realNote: "Depends(get_session) gives each request its own session.",
      uses: ["Every route that touches the database", "Scripts that load data", "Tests"],
      slip: "You add but don't commit.",
      slipCode: `${model}

with Session(engine) as session:
    session.add(Document(title="April receipt", amount_paise=35000))

with Session(engine) as session:
    print(len(session.scalars(select(Document)).all()))`,
      slipSee: "0",
      slipFix: "closing a session without commit() throws its changes away. Call session.commit() before the block ends.",
      q: { ask: "What saves the changes made in a session?", options: ["session.commit()", "session.add()", "Closing the session"], right: 0, why: "Without commit, changes are thrown away." },
      remember: "A class per table. with Session(engine) as session: add, get, scalars, then commit.",
      checks: {
        example: { prints: "1 March invoice" },
        real: { prints: "{'documents': 0}" },
        slip: { prints: "0" },
      },
    },
    {
      short: "Create, read, update, delete endpoints",
      head: "Each route takes a session and does one database job",
      concept: [
        "POST creates a Document from the request model, adds it, commits, and calls session.refresh(doc) to load the id the database gave it. GET by id uses session.get, and answers 404 when it returns None. PUT changes attributes and commits. DELETE calls session.delete(doc) and commits.",
        "For response_model to read a SQLAlchemy object, add model_config = ConfigDict(from_attributes=True) to the Pydantic Out model. It then reads doc.id and doc.title as if they were dictionary keys.",
      ],
      why: "These four routes are most of any data API. After this lesson, your documents survive a restart.",
      whyCode: `DOCUMENTS = {}   # in memory: empty again every time the server restarts`,
      example: `${model}
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict

class DocumentIn(BaseModel):
    title: str
    amount_paise: int

class DocumentOut(DocumentIn):
    model_config = ConfigDict(from_attributes=True)
    id: int

def get_session():
    with Session(engine) as session:
        yield session

app = FastAPI()

@app.post("/documents", status_code=201, response_model=DocumentOut)
def create(doc: DocumentIn, session: Session = Depends(get_session)):
    row = Document(**doc.model_dump())
    session.add(row)
    session.commit()
    session.refresh(row)
    return row

@app.get("/documents/{doc_id}", response_model=DocumentOut)
def read(doc_id: int, session: Session = Depends(get_session)):
    row = session.get(Document, doc_id)
    if row is None:
        raise HTTPException(404, "Document not found")
    return row

client = TestClient(app)
print(client.post("/documents", json={"title": "March invoice", "amount_paise": 1250000}).json())
print(client.get("/documents/1").json()["title"], client.get("/documents/9").status_code)`,
      walk: [
        [[24], "from_attributes lets the response model read a Document object."],
        [[33, 34, 35, 36, 37, 38, 39], "Create: build the row from the request, add, commit, refresh to get the new id, return it."],
        [[41, 42, 43, 44, 45, 46], "Read: session.get returns None for a missing id, which becomes a 404."],
        [[48, 49, 50], "Creates document 1, reads it back, and a missing one gets 404."],
      ],
      realTitle: "update and delete",
      real: "PUT and DELETE first load the row, answer 404 if it's missing, then change or delete it and commit. DELETE answers 204 No Content, with no body.",
      realCode: `${model}
from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient

def get_session():
    with Session(engine) as session:
        yield session

app = FastAPI()

@app.delete("/documents/{doc_id}", status_code=204)
def delete(doc_id: int, session: Session = Depends(get_session)):
    row = session.get(Document, doc_id)
    if row is None:
        raise HTTPException(404, "Document not found")
    session.delete(row)
    session.commit()

with Session(engine) as session:
    session.add(Document(title="Old receipt", amount_paise=100))
    session.commit()

client = TestClient(app)
print(client.delete("/documents/1").status_code, client.delete("/documents/1").status_code)`,
      realNote: "The second delete finds nothing, so it's 404.",
      uses: ["Your document API", "Any admin screen", "Most internal tools"],
      slip: "You forget from_attributes.",
      slipCode: `${model}
from pydantic import BaseModel

class DocumentOut(BaseModel):
    id: int
    title: str

DocumentOut.model_validate(Document(id=1, title="March invoice", amount_paise=5))`,
      slipSee: "ValidationError",
      slipFix: "without from_attributes, Pydantic expects a dictionary and refuses the object. Add model_config = ConfigDict(from_attributes=True) to DocumentOut.",
      q: { ask: "session.get(Document, 9) finds nothing. What does it return?", options: ["None", "An empty Document", "It raises 404 itself"], right: 0, why: "Check for None and raise 404 yourself." },
      remember: "Each route: Depends(get_session), then get or add, commit, and 404 when get returns None.",
      checks: {
        example: { prints: "{'title': 'March invoice', 'amount_paise': 1250000, 'id': 1}\nMarch invoice 404" },
        real: { prints: "204 404" },
        slip: { error: "ValidationError" },
      },
    },
  ],
  restText: "This is the pattern you'll see in most FastAPI codebases: models, a session per request, and short routes.",
  later: [
    { name: "Parameters and transactions", why: "Raw SQL done safely, and undoing half-done work.", when: "Lesson 29" },
    { name: "Migrations instead of create_all", why: "Changing tables that already hold data.", when: "Lesson 32" },
    { name: "A separate test database", why: "Tests that can't touch your real data.", when: "Lesson 40" },
  ],
  skip: [
    { name: "Async SQLAlchemy", why: "Plain sessions are simpler and fast enough for this project." },
    { name: "SQLModel", why: "A layer on top of SQLAlchemy and Pydantic; learn the two underneath first." },
    { name: "Relationship loading options", why: "Matters when lists get slow; not yet." },
  ],
  exercise: {
    kind: "code",
    title: "Finish the database routes",
    text: "The model, session and POST route are done. Add GET /documents/{doc_id}, which answers 404 when it's missing, and DELETE /documents/{doc_id}, which answers 204, or 404 when it's missing.",
    file: "main.py",
    packages: ["fastapi", "sqlalchemy"],
    starter: `from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session

engine = create_engine("sqlite:///docs.db")

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))

Base.metadata.create_all(engine)

class DocumentIn(BaseModel):
    title: str

class DocumentOut(DocumentIn):
    model_config = ConfigDict(from_attributes=True)
    id: int

def get_session():
    with Session(engine) as session:
        yield session

app = FastAPI()

@app.post("/documents", status_code=201, response_model=DocumentOut)
def create(doc: DocumentIn, session: Session = Depends(get_session)):
    row = Document(**doc.model_dump())
    session.add(row)
    session.commit()
    session.refresh(row)
    return row

# Add GET /documents/{doc_id} and DELETE /documents/{doc_id} here
`,
    answer: `from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import create_engine, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session

engine = create_engine("sqlite:///docs.db")

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))

Base.metadata.create_all(engine)

class DocumentIn(BaseModel):
    title: str

class DocumentOut(DocumentIn):
    model_config = ConfigDict(from_attributes=True)
    id: int

def get_session():
    with Session(engine) as session:
        yield session

app = FastAPI()

@app.post("/documents", status_code=201, response_model=DocumentOut)
def create(doc: DocumentIn, session: Session = Depends(get_session)):
    row = Document(**doc.model_dump())
    session.add(row)
    session.commit()
    session.refresh(row)
    return row

@app.get("/documents/{doc_id}", response_model=DocumentOut)
def read(doc_id: int, session: Session = Depends(get_session)):
    row = session.get(Document, doc_id)
    if row is None:
        raise HTTPException(404, "Document not found")
    return row

@app.delete("/documents/{doc_id}", status_code=204)
def delete(doc_id: int, session: Session = Depends(get_session)):
    row = session.get(Document, doc_id)
    if row is None:
        raise HTTPException(404, "Document not found")
    session.delete(row)
    session.commit()
`,
    hints: ["Both routes take doc_id: int and session: Session = Depends(get_session).", "row = session.get(Document, doc_id), and if row is None: raise HTTPException(404, ...).", "DELETE has status_code=204 on the decorator, and calls session.delete(row) then session.commit()."],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "GET /documents/{doc_id} should return a document you created.", test: "(lambda new: client.get(f\"/documents/{new['id']}\").json() == new)(client.post('/documents', json={'title': 'March invoice'}).json())" },
      { say: "GET for a missing id should answer 404.", test: "client.get('/documents/999').status_code == 404" },
      { say: "DELETE should answer 204, and the document should be gone afterwards.", test: "(lambda new: client.delete(f\"/documents/{new['id']}\").status_code == 204 and client.get(f\"/documents/{new['id']}\").status_code == 404)(client.post('/documents', json={'title': 'Old receipt'}).json())" },
      { say: "DELETE for a missing id should answer 404.", test: "client.delete('/documents/999').status_code == 404" },
    ] }],
  },
  build: {
    title: "Store your API's documents in PostgreSQL",
    text: "Replace the in-memory dictionary with your PostgreSQL database. Documents now survive a restart.",
    needsComputer: true,
    steps: "pip install sqlalchemy \"psycopg[binary]\"\npip freeze > requirements.txt\nexport DATABASE_URL=\"postgresql+psycopg://$(whoami)@localhost:5432/docs\"\nfastapi dev main.py",
    tasks: [
      "Install SQLAlchemy and psycopg, and read DATABASE_URL from the environment",
      "Add a Document model and a get_session dependency",
      "Make all five routes read and write the database, with 404 for missing ids",
      "Create a document in /docs, restart the server, and check it's still there",
      "Commit and push, making sure no password is in the code",
    ],
    proof: { label: "Paste GET /documents after restarting the server", help: "From /docs." },
  },
  check: [
    { ask: "Why read DATABASE_URL from the environment?", options: ["Each place sets its own, and the password stays out of Git", "It's faster", "SQLAlchemy requires it"], right: 0, why: "Laptop, tests and server all differ." },
    { ask: "What does session.refresh(row) do after a commit?", options: ["Loads values the database set, such as the new id", "Deletes the row", "Closes the session"], right: 0, why: "The id is made by the database." },
  ],
  explain: "Follow a POST /documents request from FastAPI, through the session, to a row in PostgreSQL and back as JSON.",
  practice: [
    { ask: "What gives each request its own session?", options: ["Depends(get_session)", "A global session", "create_all"], right: 0, why: "The dependency opens and closes it." },
    { ask: "What does closing a session without commit do?", options: ["Throws its changes away", "Saves them", "Raises an error"], right: 0, why: "Commit to save." },
    { ask: "What lets response_model read a SQLAlchemy object?", options: ["ConfigDict(from_attributes=True)", "session.refresh()", "Base.metadata"], right: 0, why: "It reads attributes instead of keys." },
  ],
};
