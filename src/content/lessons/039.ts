import type { Lesson } from "@/lib/types";
import { AUTH_FILES, JWT_FILES } from "../jwt";

const files = AUTH_FILES;

export const lesson: Lesson = {
  n: 39,
  title: "Reviewing the API against the OWASP list",
  skill: "Authorization",
  topics: [
    {
      short: "Broken object access",
      head: "Number one on the OWASP API list: reaching objects that aren't yours by changing an id",
      concept: [
        "OWASP, a non-profit security project, publishes the API Security Top 10: the most common ways real APIs are broken. Number one is Broken Object Level Authorization: a route takes an id and doesn't check the object belongs to the caller. Lessons 37 and 38 fixed and tested this for reads, lists and deletes.",
        "Review it route by route, because it hides in the routes added later: PATCH, export, download, /documents/{id}/share. Number five on the list is the same mistake for whole functions: an admin route that only checks you're signed in.",
      ],
      why: "Ids are easy to guess: if yours is document 41, try 40. Attackers run scripts that walk through every id, so one unchecked route exposes every user's data.",
      whyCode: `for doc_id in range(1, 10000): client.get(f"/documents/{doc_id}/download")`,
      example: `ROUTES = {
    "GET /documents/{id}": "checks owner",
    "PATCH /documents/{id}": "checks owner",
    "DELETE /documents/{id}": "checks owner",
    "GET /documents/{id}/download": "no check",
    "GET /admin/users": "signed in only",
}
for route, status in ROUTES.items():
    if status != "checks owner" and "admin" not in route:
        print("Object access:", route)
    if "admin" in route and status != "checks admin":
        print("Function access:", route)`,
      walk: [
        [[0, 1, 2, 3, 4, 5, 6], "A review table: each route and what it checks."],
        [[7, 8, 9], "A route with an id and no owner check."],
        [[10, 11], "An admin route that any signed-in user can call."],
      ],
      realTitle: "random ids don't fix it",
      real: "Long random ids make guessing harder, but ids leak: in shared links, logs and screenshots. The owner check is still needed; random ids are an extra layer.",
      realCode: `import uuid

doc_id = uuid.uuid4()
print(len(str(doc_id)), "characters, hard to guess")
print("still needs: WHERE id = ? AND user_id = ?")`,
      realNote: "uuid4 gives 122 random bits.",
      uses: ["Reviewing a new route", "Reviewing a teammate's pull request", "Before a launch"],
      slip: "You check the owner on reads but not on updates.",
      slipCode: `DOCUMENTS = {3: {"owner": 2, "title": "Ravi: loan"}}

def update_title(user_id, doc_id, title):
    DOCUMENTS[doc_id]["title"] = title

update_title(user_id=1, doc_id=3, title="hacked")
print(DOCUMENTS[3])`,
      slipSee: "'title': 'hacked'",
      slipFix: "Asha changed Ravi's document. Every route that takes an id needs the owner check, not just GET.",
      q: { ask: "What is Broken Object Level Authorization?", options: ["A route that returns or changes an object without checking it's the caller's", "A broken login form", "A slow database"], right: 0, why: "Number one on the OWASP API list." },
      remember: "Review every route with an id: does it check the owner? Every admin route: does it check the role?",
      link: { name: "OWASP API Security Top 10 (2023)", url: "https://owasp.org/API-Security/editions/2023/en/0x11-t10/", time: "20 min: read API1, API2, API3 and API5" },
      checks: {
        example: { prints: "Object access: GET /documents/{id}/download\nFunction access: GET /admin/users" },
        real: { prints: "36 characters, hard to guess\nstill needs: WHERE id = ? AND user_id = ?" },
        slip: { prints: "{'owner': 2, 'title': 'hacked'}" },
      },
    },
    {
      short: "Broken login",
      head: "Number two: logins that allow endless guesses, weak secrets or tokens that never expire",
      concept: [
        "Broken Authentication covers the ways sign-in can be beaten. The common ones: no limit on login attempts, so passwords can be guessed by the thousand; a weak token secret, so tokens can be forged; tokens without expiry; and different error messages that reveal which emails exist.",
        "Limit attempts: after, say, 5 failures for one email, answer 429 Too Many Requests for a while. In production this is often done in front of the API too, by a gateway or a library such as slowapi, but the idea is the same.",
      ],
      why: "Login is the one endpoint every attacker can reach without an account. Each weakness here gives access to accounts, not just data.",
      whyCode: `for guess in common_passwords: client.post("/login", json={"email": email, "password": guess})`,
      example: `FAILED = {}
LIMIT = 5

def login(email, password_ok):
    if FAILED.get(email, 0) >= LIMIT:
        return 429
    if not password_ok:
        FAILED[email] = FAILED.get(email, 0) + 1
        return 401
    FAILED.pop(email, None)
    return 200

print([login("asha@example.com", False) for _ in range(6)])
print(login("asha@example.com", True))`,
      walk: [
        [[0, 1], "Failures counted per email, and a limit."],
        [[4, 5], "Over the limit: 429, even with the right password."],
        [[6, 7, 8], "A wrong password adds one."],
        [[9], "A success clears the count."],
        [[12, 13], "Five 401s, then 429; even the right password waits now."],
      ],
      realTitle: "a lock that ends",
      real: "A permanent lock lets anyone lock any user out by guessing badly. Store when the failures started, and let the count expire after 15 minutes.",
      realCode: `import time

FAILED = {}
WINDOW = 15 * 60

def blocked(email, now):
    count, since = FAILED.get(email, (0, now))
    if now - since > WINDOW:
        FAILED.pop(email, None)
        return False
    return count >= 5

FAILED["asha@example.com"] = (5, 1000)
print(blocked("asha@example.com", now=1000 + 60))
print(blocked("asha@example.com", now=1000 + WINDOW + 1))`,
      realNote: "In a real app this lives in the database or Redis, so every copy of the API shares it.",
      uses: ["Login", "Password reset", "Any endpoint that checks a secret"],
      slip: "Your token secret is easy to guess.",
      slipCode: `import jwt

SECRET = "secret"
forged = jwt.encode({"sub": "9"}, "secret", algorithm="HS256")
print(jwt.decode(forged, SECRET, algorithms=["HS256"]))`,
      slipSee: "{'sub': '9'}",
      slipFix: "attackers try common secrets first, and can then sign tokens as anyone, including admin user 9. Use a long random secret, such as secrets.token_urlsafe(32), from an environment variable.",
      q: { ask: "What should login answer after too many failed attempts?", options: ["429 Too Many Requests", "500", "200"], right: 0, why: "Slow guessing down." },
      remember: "Limit attempts, use a long random secret, expire tokens, and one error message.",
      checks: {
        example: { prints: "[401, 401, 401, 401, 401, 429]\n429" },
        real: { prints: "True\nFalse" },
        slip: { files: JWT_FILES, prints: "{'sub': '9'}" },
      },
    },
    {
      short: "Returning too much data",
      head: "Number three: sending fields the client shouldn't see, or accepting fields it shouldn't set",
      concept: [
        "Broken Object Property Level Authorization has two halves. Reading: returning whole database rows, with fields such as password_hash or another user's email, and trusting the app not to show them. Writing: accepting any field the client sends, so it can set owner, is_admin or paid.",
        "Both are fixed with Pydantic models. A response_model lists exactly what goes out. A separate input model, such as DocumentUpdate with only title, lists exactly what may come in; Pydantic ignores any other field the client sends.",
      ],
      why: "The app may hide a field, but anyone can read the raw response. And a client that can set its own owner or role has bypassed every check you wrote.",
      whyCode: `return user_row   # includes password_hash`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

USER = {"id": 1, "email": "asha@example.com", "password_hash": "$2b$12$...", "is_admin": False}

class UserOut(BaseModel):
    id: int
    email: str

app = FastAPI()

@app.get("/me", response_model=UserOut)
def me():
    return USER

print(TestClient(app).get("/me").json())`,
      walk: [
        [[4], "The full row, with fields that must never leave the server."],
        [[6, 7, 8], "Only these go out."],
        [[12], "response_model filters the row."],
        [[16], "No hash, no is_admin."],
      ],
      realTitle: "an update model that can't change the owner",
      real: "PATCH /documents/{id} uses a model with only the fields a user may edit. An owner field in the request is simply ignored.",
      realCode: `from pydantic import BaseModel

class DocumentUpdate(BaseModel):
    title: str

doc = {"id": 3, "owner": 2, "title": "Loan"}
sent = {"title": "Loan, signed", "owner": 1}
doc.update(DocumentUpdate(**sent).model_dump())
print(doc)`,
      realNote: "owner stays 2, because DocumentUpdate has no owner field.",
      uses: ["Every response", "Every create and update", "Admin-only fields"],
      slip: "You copy the request body into the record.",
      slipCode: `doc = {"id": 3, "owner": 2, "title": "Loan"}
sent = {"title": "Loan, signed", "owner": 1}
doc.update(sent)
print(doc)`,
      slipSee: "'owner': 1",
      slipFix: "the client just took Ravi's document. Validate the body with a model that has only the editable fields.",
      q: { ask: "How do you stop a client setting is_admin through PATCH /me?", options: ["An input model without is_admin", "Hide the field in the app", "Check it's False after saving"], right: 0, why: "Only listed fields come in." },
      remember: "response_model for what goes out. A narrow input model for what comes in.",
      checks: {
        example: { prints: "{'id': 1, 'email': 'asha@example.com'}" },
        real: { prints: "{'id': 3, 'owner': 2, 'title': 'Loan, signed'}" },
        slip: { prints: "{'id': 3, 'owner': 1, 'title': 'Loan, signed'}" },
      },
    },
  ],
  restText: "This completes week 8: an authenticated API with per-user access, tested and reviewed against the most common attacks.",
  later: [
    { name: "Secrets out of code", why: "Where SECRET really lives.", when: "Lesson 44" },
    { name: "Logs", why: "Seeing failed logins and 429s on the live API.", when: "Lesson 49" },
  ],
  skip: [
    { name: "The rest of the OWASP list", why: "Read the titles; the three here cause most real breaches." },
    { name: "Penetration testing tools", why: "Useful later; reviewing your own routes comes first." },
    { name: "CAPTCHAs", why: "Attempt limits are enough for this project." },
  ],
  exercise: {
    kind: "code",
    title: "Fix three OWASP problems",
    text: "This API has three problems. GET /me returns the password hash: return only id and email. PATCH /documents/{doc_id} lets the client change owner: accept only title. Login allows endless guesses: after 5 failures for an email, answer 429 with \"Too many attempts\", and clear the count when a login works.",
    file: "main.py",
    files,
    packages: ["fastapi"],
    starter: `from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel
from auth import current_user, make_token

USERS = {"asha@example.com": {"id": 1, "email": "asha@example.com", "password": "correct horse", "password_hash": "$2b$12$..."}}
DOCUMENTS = {1: {"id": 1, "owner": 1, "title": "Payslip"}}
FAILED = {}

class Login(BaseModel):
    email: str
    password: str

app = FastAPI()

@app.post("/login")
def login(body: Login):
    user = USERS.get(body.email)
    if user is None or user["password"] != body.password:
        raise HTTPException(401, "Wrong email or password")
    return {"access_token": make_token(user["id"])}

@app.get("/me")
def me(user_id: int = Depends(current_user)):
    return next(u for u in USERS.values() if u["id"] == user_id)

@app.patch("/documents/{doc_id}")
def update_document(doc_id: int, body: dict, user_id: int = Depends(current_user)):
    doc = DOCUMENTS.get(doc_id)
    if doc is None or doc["owner"] != user_id:
        raise HTTPException(404, "Document not found")
    doc.update(body)
    return doc
`,
    answer: `from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel
from auth import current_user, make_token

USERS = {"asha@example.com": {"id": 1, "email": "asha@example.com", "password": "correct horse", "password_hash": "$2b$12$..."}}
DOCUMENTS = {1: {"id": 1, "owner": 1, "title": "Payslip"}}
FAILED = {}

class Login(BaseModel):
    email: str
    password: str

class UserOut(BaseModel):
    id: int
    email: str

class DocumentUpdate(BaseModel):
    title: str

app = FastAPI()

@app.post("/login")
def login(body: Login):
    if FAILED.get(body.email, 0) >= 5:
        raise HTTPException(429, "Too many attempts")
    user = USERS.get(body.email)
    if user is None or user["password"] != body.password:
        FAILED[body.email] = FAILED.get(body.email, 0) + 1
        raise HTTPException(401, "Wrong email or password")
    FAILED.pop(body.email, None)
    return {"access_token": make_token(user["id"])}

@app.get("/me", response_model=UserOut)
def me(user_id: int = Depends(current_user)):
    return next(u for u in USERS.values() if u["id"] == user_id)

@app.patch("/documents/{doc_id}")
def update_document(doc_id: int, body: DocumentUpdate, user_id: int = Depends(current_user)):
    doc = DOCUMENTS.get(doc_id)
    if doc is None or doc["owner"] != user_id:
        raise HTTPException(404, "Document not found")
    doc.update(body.model_dump())
    return doc
`,
    hints: [
      "Add class UserOut(BaseModel) with id and email, and response_model=UserOut on GET /me.",
      "Add class DocumentUpdate(BaseModel) with only title, and use body: DocumentUpdate with body.model_dump().",
      "In login: if FAILED.get(body.email, 0) >= 5, raise 429 first; add 1 on each failure; FAILED.pop(body.email, None) on success.",
    ],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "GET /me should return only id and email.", test: "client.get('/me', headers={'Authorization': 'Bearer ' + make_token(1)}).json() == {'id': 1, 'email': 'asha@example.com'}" },
      { say: "PATCH should still change the title.", test: "client.patch('/documents/1', json={'title': 'Payslip, March'}, headers={'Authorization': 'Bearer ' + make_token(1)}).json()['title'] == 'Payslip, March'" },
      { say: "PATCH must not let the client change owner.", test: "client.patch('/documents/1', json={'title': 'Payslip', 'owner': 2}, headers={'Authorization': 'Bearer ' + make_token(1)}) is not None and DOCUMENTS[1]['owner'] == 1" },
      { say: "A right login should still work and return a token.", test: "'access_token' in client.post('/login', json={'email': 'asha@example.com', 'password': 'correct horse'}).json()" },
      { say: "After 5 wrong passwords, the 6th attempt should get 429 \"Too many attempts\".", test: "[client.post('/login', json={'email': 'asha@example.com', 'password': 'guess'}).status_code for _ in range(6)] == [401] * 5 + [429] and client.post('/login', json={'email': 'asha@example.com', 'password': 'guess'}).json()['detail'] == 'Too many attempts'" },
      { say: "Over the limit, even the right password should get 429.", test: "client.post('/login', json={'email': 'asha@example.com', 'password': 'correct horse'}).status_code == 429" },
      { say: "A working login should clear the count: clear FAILED with FAILED.pop(body.email, None).", test: "(FAILED.update({'asha@example.com': 4}) or True) and client.post('/login', json={'email': 'asha@example.com', 'password': 'correct horse'}).status_code == 200 and FAILED.get('asha@example.com', 0) == 0" },
    ] }],
  },
  build: {
    title: "Finish week 8: review your API",
    text: "Go through your document API route by route against API1, API2, API3 and API5, fix what you find, and write it down. That completes week 8.",
    needsComputer: true,
    tasks: [
      "Make a table of every route: does it check the owner, the role, and what does it return?",
      "Add response models to every route that returns users or documents",
      "Give every create and update its own narrow input model",
      "Add a login attempt limit, and make sure SECRET is long, random and from the environment",
      "Save the table as SECURITY.md, then commit and push",
    ],
    proof: { label: "Paste your SECURITY.md table", help: "One row per route." },
  },
  check: [
    { ask: "A route returns whole user rows and the app hides password_hash. Is that safe?", options: ["No, anyone can read the raw response", "Yes", "Only on HTTPS"], right: 0, why: "Use a response_model." },
    { ask: "Why not lock an account forever after 5 failures?", options: ["Anyone could lock any user out", "It's too slow", "429 isn't allowed"], right: 0, why: "Let the lock expire." },
  ],
  explain: "Pick the three OWASP problems from this lesson and explain how each would be attacked in your API and how you fixed it.",
  practice: [
    { ask: "What's number one on the OWASP API list?", options: ["Broken object level authorization", "SQL injection", "Slow responses"], right: 0, why: "Reaching objects by changing ids." },
    { ask: "Which status means too many attempts?", options: ["429", "403", "503"], right: 0, why: "Too Many Requests." },
    { ask: "What stops a client setting fields it shouldn't?", options: ["An input model with only the allowed fields", "response_model", "A longer token"], right: 0, why: "Pydantic ignores the rest." },
  ],
};
