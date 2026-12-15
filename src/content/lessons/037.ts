import type { Lesson } from "@/lib/types";
import { AUTH_FILES } from "../jwt";

const files = AUTH_FILES;

const owned = `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE documents (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, title TEXT NOT NULL);
INSERT INTO documents VALUES (1, 1, 'Asha: payslip'), (2, 1, 'Asha: rent'), (3, 2, 'Ravi: loan');
""")
`;

export const lesson: Lesson = {
  n: 37,
  title: "Per-user access rules",
  skill: "Authorization",
  topics: [
    {
      short: "Who you are or what you can do",
      head: "Authentication finds out who's asking; authorization decides what they may do",
      concept: [
        "Authentication answers \"who are you?\": the token from lesson 36 proves the request comes from user 1. Authorization answers \"may user 1 do this?\": read this document, delete that one, open the admin page. Signing in only does the first.",
        "Authorization rules are usually one of two kinds. Ownership: you can see and change your own documents. Roles: admins can see everyone's. Both are checked on the server, for every request; hiding a button in the app protects nothing, because anyone can call the API directly.",
      ],
      why: "Most data leaks in APIs aren't broken logins. They're signed-in users asking for an id that isn't theirs, and the API handing it over.",
      whyCode: `GET /documents/3   # signed in as Asha, document 3 is Ravi's`,
      example: `ROLES = {1: "member", 2: "member", 9: "admin"}
DOCUMENTS = {1: {"owner": 1}, 3: {"owner": 2}}

def can_read(user_id, doc_id):
    return DOCUMENTS[doc_id]["owner"] == user_id or ROLES[user_id] == "admin"

print(can_read(1, 1), can_read(1, 3), can_read(9, 3))`,
      walk: [
        [[0, 1], "Who has which role, and who owns which document."],
        [[3, 4], "Allowed if you own it, or you're an admin."],
        [[6], "Asha can read her own, not Ravi's; the admin can read both."],
      ],
      realTitle: "an admin-only route",
      real: "A small dependency checks the role, built on current_user. Any route that needs an admin adds it.",
      realCode: `from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
from auth import current_user, make_token

ADMINS = {9}

def admin_user(user_id: int = Depends(current_user)) -> int:
    if user_id not in ADMINS:
        raise HTTPException(403, "Admins only")
    return user_id

app = FastAPI()

@app.get("/admin/stats")
def stats(user_id: int = Depends(admin_user)):
    return {"documents": 3}

client = TestClient(app)
print(client.get("/admin/stats", headers={"Authorization": "Bearer " + make_token(1)}).status_code)
print(client.get("/admin/stats", headers={"Authorization": "Bearer " + make_token(9)}).json())`,
      realNote: "auth.py holds lesson 36's make_token and current_user.",
      uses: ["Your own documents", "Admin pages", "Shared documents"],
      slip: "You trust the app to hide what users can't do.",
      slipCode: `def show_delete_button(user_is_owner):
    return user_is_owner

# the button is hidden, but the API never checks:
def delete_document(user_id, doc_id):
    return f"deleted {doc_id}"

print(delete_document(user_id=1, doc_id=3))`,
      slipSee: "deleted 3",
      slipFix: "anyone can call the API without your app, using curl or a script. Check the rule in the API itself.",
      q: { ask: "A user is signed in. Can they read any document?", options: ["No, the API must still check they're allowed", "Yes, signing in is enough", "Only if the app shows it"], right: 0, why: "Authentication isn't authorization." },
      remember: "Authentication: who you are. Authorization: what you may do, checked on the server for every request.",
      link: { name: "OWASP API Security: broken object level authorization", url: "https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/", time: "10 min" },
      checks: {
        example: { prints: "True False True" },
        real: { files, prints: "403\n{'documents': 3}" },
        slip: { prints: "deleted 3" },
      },
    },
    {
      short: "Check ownership on every query",
      head: "Put the owner in the WHERE of every query, not in an if afterwards",
      concept: [
        "The safest pattern is to make the owner part of the query: WHERE id = ? AND user_id = ?. A document that isn't yours then simply isn't found. Lists use WHERE user_id = ?, updates and deletes use both. With SQLAlchemy: select(Document).where(Document.id == doc_id, Document.user_id == user_id).",
        "When someone asks for a document that exists but isn't theirs, answer 404, the same as for one that doesn't exist. A 403 would confirm that document 3 exists, which is already a small leak.",
      ],
      why: "Checking ownership in an if after loading is easy to forget on one route out of twenty. Putting it in every query makes the safe way the normal way.",
      whyCode: `SELECT * FROM documents WHERE id = ? AND user_id = ?`,
      example: `${owned}
def my_document(user_id, doc_id):
    return db.execute("SELECT title FROM documents WHERE id = ? AND user_id = ?", (doc_id, user_id)).fetchone()

def my_documents(user_id):
    return db.execute("SELECT title FROM documents WHERE user_id = ? ORDER BY id", (user_id,)).fetchall()

print(my_document(1, 2))
print(my_document(1, 3))
print(my_documents(2))`,
      walk: [
        [[8, 9], "One document: its id and its owner must both match."],
        [[11, 12], "A list: only the owner's rows."],
        [[14], "Asha's own document is found."],
        [[15], "Ravi's isn't, so the API answers 404."],
        [[16], "Ravi's list has only his document."],
      ],
      realTitle: "the same rule with SQLAlchemy",
      real: "In your API, a helper does the owner-filtered lookup and raises 404, so every route that reads, changes or deletes one document uses it.",
      realCode: `from fastapi import HTTPException
from sqlalchemy import ForeignKey, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

class Base(DeclarativeBase):
    pass

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int]
    title: Mapped[str]

engine = create_engine("sqlite://")
Base.metadata.create_all(engine)

def get_owned(session, user_id, doc_id):
    doc = session.scalar(select(Document).where(Document.id == doc_id, Document.user_id == user_id))
    if doc is None:
        raise HTTPException(404, "Document not found")
    return doc

with Session(engine) as session:
    session.add_all([Document(id=1, user_id=1, title="Payslip"), Document(id=3, user_id=2, title="Loan")])
    print(get_owned(session, 1, 1).title)
    try:
        get_owned(session, 1, 3)
    except HTTPException as error:
        print(error.status_code, error.detail)`,
      realNote: "session.scalar returns one object, or None.",
      uses: ["Reading one document", "Lists and searches", "Updates and deletes"],
      slip: "You look the document up by id alone.",
      slipCode: `${owned}
def read_document(user_id, doc_id):
    return db.execute("SELECT title FROM documents WHERE id = ?", (doc_id,)).fetchone()

print(read_document(user_id=1, doc_id=3))`,
      slipSee: "('Ravi: loan',)",
      slipFix: "Asha just read Ravi's loan document. Add AND user_id = ? with her id to the query.",
      q: { ask: "Asha asks for Ravi's document 3. What should the API answer?", options: ["404 Not Found", "403 Forbidden", "200 with the document"], right: 0, why: "Don't confirm it exists." },
      remember: "WHERE id = ? AND user_id = ? on every query. Someone else's document is 404.",
      checks: {
        example: { prints: "('Asha: rent',)\nNone\n[('Ravi: loan',)]" },
        real: { prints: "Payslip\n404 Document not found" },
        slip: { prints: "('Ravi: loan',)" },
      },
    },
    {
      short: "401 or 403",
      head: "401 means \"sign in\"; 403 means \"you're signed in, but you may not\"",
      concept: [
        "401 Unauthorized, despite its name, means not authenticated: no token, a broken one, or an expired one. The client should sign in again.",
        "403 Forbidden means the API knows who you are, and the answer is no: a member opening an admin route. Signing in again won't help. For a single object that belongs to someone else, use 404 as in the last topic; keep 403 for whole routes or actions you're not allowed.",
      ],
      why: "Clients act on the status: a 401 sends the user to the login screen, a 403 shows \"you don't have access\". Mixing them up loops users through login for nothing.",
      whyCode: `401 → sign in again     403 → ask for access`,
      example: `def status(token_ok, is_admin, route_needs_admin):
    if not token_ok:
        return 401
    if route_needs_admin and not is_admin:
        return 403
    return 200

print(status(False, False, False), status(True, False, True), status(True, True, True))`,
      walk: [
        [[1, 2], "No valid token: 401."],
        [[3, 4], "Valid token, but not allowed: 403."],
        [[7], "Prints 401 403 200."],
      ],
      realTitle: "how a front end handles each",
      real: "A web app or phone app usually handles these in one place: 401 clears the token and opens the login screen; 403 shows a message and stays put.",
      realCode: `def handle(status):
    if status == 401:
        return "open the login screen"
    if status == 403:
        return "show: You don't have access to this"
    if status == 404:
        return "show: Not found"
    return "show the data"

for status in (401, 403, 404, 200):
    print(status, handle(status))`,
      realNote: "That's why the API must pick the right one.",
      uses: ["Expired tokens: 401", "Admin routes: 403", "Someone else's document: 404"],
      slip: "You answer 401 to a signed-in user who isn't allowed.",
      slipCode: `def admin_route(user_is_admin):
    if not user_is_admin:
        return 401, "Unauthorized"
    return 200, "stats"

print(admin_route(False))`,
      slipSee: "(401, 'Unauthorized')",
      slipFix: "the app will send them to sign in, they'll sign in, and get 401 again, in a loop. A signed-in user who may not do something gets 403.",
      q: { ask: "A signed-in member opens an admin-only route. Which status?", options: ["403", "401", "404"], right: 0, why: "Known user, not allowed." },
      remember: "401: not signed in. 403: signed in, not allowed. 404: someone else's object.",
      checks: {
        example: { prints: "401 403 200" },
        real: { prints: "401 open the login screen\n403 show: You don't have access to this\n404 show: Not found\n200 show the data" },
        slip: { prints: "(401, 'Unauthorized')" },
      },
    },
  ],
  restText: "With owner checks in every query, the most common API security hole is closed in your project.",
  later: [
    { name: "Testing that it really holds", why: "Trying every route as the wrong user.", when: "Lesson 38" },
    { name: "The OWASP list", why: "This is number one on it.", when: "Lesson 39" },
  ],
  skip: [
    { name: "Permission frameworks and policy engines", why: "Owner checks and one admin role cover this project." },
    { name: "Row-level security in PostgreSQL", why: "The database enforcing owners itself; powerful, but learn the API way first." },
    { name: "SAML and enterprise sign-in", why: "On this week's skip list." },
  ],
  exercise: {
    kind: "code",
    title: "Only your own documents",
    text: "Every route currently ignores who's asking. Make GET /documents list only the user's own documents, GET and DELETE /documents/{doc_id} answer 404 for documents that aren't theirs, and GET /admin/documents answer 403 unless the user is in ADMINS.",
    file: "main.py",
    files,
    packages: ["fastapi"],
    starter: `from fastapi import Depends, FastAPI, HTTPException
from auth import current_user, make_token

ADMINS = {9}
DOCUMENTS = {
    1: {"id": 1, "owner": 1, "title": "Asha: payslip"},
    2: {"id": 2, "owner": 1, "title": "Asha: rent"},
    3: {"id": 3, "owner": 2, "title": "Ravi: loan"},
}

app = FastAPI()

@app.get("/documents")
def list_documents(user_id: int = Depends(current_user)):
    return list(DOCUMENTS.values())

@app.get("/documents/{doc_id}")
def read_document(doc_id: int, user_id: int = Depends(current_user)):
    if doc_id not in DOCUMENTS:
        raise HTTPException(404, "Document not found")
    return DOCUMENTS[doc_id]

@app.delete("/documents/{doc_id}", status_code=204)
def delete_document(doc_id: int, user_id: int = Depends(current_user)):
    if doc_id not in DOCUMENTS:
        raise HTTPException(404, "Document not found")
    del DOCUMENTS[doc_id]

@app.get("/admin/documents")
def all_documents(user_id: int = Depends(current_user)):
    return list(DOCUMENTS.values())
`,
    answer: `from fastapi import Depends, FastAPI, HTTPException
from auth import current_user, make_token

ADMINS = {9}
DOCUMENTS = {
    1: {"id": 1, "owner": 1, "title": "Asha: payslip"},
    2: {"id": 2, "owner": 1, "title": "Asha: rent"},
    3: {"id": 3, "owner": 2, "title": "Ravi: loan"},
}

app = FastAPI()

def owned(doc_id: int, user_id: int) -> dict:
    doc = DOCUMENTS.get(doc_id)
    if doc is None or doc["owner"] != user_id:
        raise HTTPException(404, "Document not found")
    return doc

def admin_user(user_id: int = Depends(current_user)) -> int:
    if user_id not in ADMINS:
        raise HTTPException(403, "Admins only")
    return user_id

@app.get("/documents")
def list_documents(user_id: int = Depends(current_user)):
    return [d for d in DOCUMENTS.values() if d["owner"] == user_id]

@app.get("/documents/{doc_id}")
def read_document(doc_id: int, user_id: int = Depends(current_user)):
    return owned(doc_id, user_id)

@app.delete("/documents/{doc_id}", status_code=204)
def delete_document(doc_id: int, user_id: int = Depends(current_user)):
    owned(doc_id, user_id)
    del DOCUMENTS[doc_id]

@app.get("/admin/documents")
def all_documents(user_id: int = Depends(admin_user)):
    return list(DOCUMENTS.values())
`,
    hints: [
      "Write owned(doc_id, user_id) that raises 404 when the document is missing or doc[\"owner\"] != user_id, and use it in GET and DELETE.",
      "In list_documents, keep only documents whose owner is user_id.",
      "Add an admin_user dependency that raises HTTPException(403, ...) when user_id not in ADMINS, and use it on /admin/documents.",
    ],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "Asha (user 1) should see only her two documents in GET /documents.", test: "[d['id'] for d in client.get('/documents', headers={'Authorization': 'Bearer ' + make_token(1)}).json()] == [1, 2]" },
      { say: "Asha should still read her own document 1.", test: "client.get('/documents/1', headers={'Authorization': 'Bearer ' + make_token(1)}).status_code == 200" },
      { say: "Asha reading Ravi's document 3 should get 404, the same as a missing one.", test: "(lambda r: r.status_code == 404 and r.json()['detail'] == 'Document not found')(client.get('/documents/3', headers={'Authorization': 'Bearer ' + make_token(1)}))" },
      { say: "Asha deleting Ravi's document 3 should get 404, and it must still exist.", test: "client.delete('/documents/3', headers={'Authorization': 'Bearer ' + make_token(1)}).status_code == 404 and 3 in DOCUMENTS" },
      { say: "A member opening /admin/documents should get 403.", test: "client.get('/admin/documents', headers={'Authorization': 'Bearer ' + make_token(1)}).status_code == 403" },
      { say: "The admin (user 9) should see every document.", test: "len(client.get('/admin/documents', headers={'Authorization': 'Bearer ' + make_token(9)}).json()) == len(DOCUMENTS)" },
      { say: "No token should still get 401.", test: "client.get('/documents').status_code == 401" },
    ] }],
  },
  build: {
    title: "Finish week 8: per-user access in your API",
    text: "Make every document route in your API filter by the signed-in user. That's week 8's goal: an authenticated API with per-user access.",
    needsComputer: true,
    tasks: [
      "Add a get_owned(session, user_id, doc_id) helper that filters by owner and raises 404",
      "Use it in every route that reads, changes or deletes one document",
      "Filter every list and search by user_id",
      "Set user_id from the token when creating a document, never from the request body",
      "Sign up two users in /docs and check neither can see the other's documents, then commit and push",
    ],
    proof: { label: "Paste what user B gets when reading user A's document", help: "From /docs: the status and body." },
  },
  check: [
    { ask: "Where should the owner check go?", options: ["In the query's WHERE, on every route", "In the app's buttons", "Only on delete"], right: 0, why: "So it can't be forgotten." },
    { ask: "When creating a document, where does its user_id come from?", options: ["The token", "The request body", "A query parameter"], right: 0, why: "Clients could send anyone's id." },
  ],
  explain: "Explain the difference between 401, 403 and 404 in your API, with one example request for each.",
  practice: [
    { ask: "What does authorization decide?", options: ["What a known user may do", "Who the user is", "How passwords are stored"], right: 0, why: "Authentication finds out who." },
    { ask: "Why answer 404 for someone else's document?", options: ["403 would confirm it exists", "404 is faster", "403 is only for admins"], right: 0, why: "Reveal nothing." },
    { ask: "Does hiding a button in the app protect an action?", options: ["No", "Yes", "Only on phones"], right: 0, why: "The API can be called directly." },
  ],
};
