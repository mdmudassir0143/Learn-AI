import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 35,
  title: "Password hashing and login",
  skill: "Authentication",
  topics: [
    {
      short: "Never store plain passwords",
      head: "Store a slow, salted hash of each password, never the password itself",
      concept: [
        "A hash is a one-way function: the same password always gives the same hash, but the hash can't be turned back into the password. At login you hash what was typed and compare. If your database leaks, attackers get hashes, not passwords.",
        "But fast hashes such as SHA-256 aren't enough. An attacker can try billions of common passwords a second, and identical passwords give identical hashes. Password hashing libraries are slow on purpose and add a salt, random bytes mixed in per user, so the same password gives a different hash every time.",
      ],
      why: "Databases leak, and people reuse passwords. A plain or fast-hashed password table exposes your users' email, bank and every other account that shares the password.",
      whyCode: `password TEXT   -- one leak and every account is exposed`,
      example: `import hashlib

leaked = {
    "asha@example.com": hashlib.sha256(b"password123").hexdigest(),
    "ravi@example.com": hashlib.sha256(b"password123").hexdigest(),
    "meera@example.com": hashlib.sha256(b"sunshine").hexdigest(),
}
common = ["123456", "password123", "qwerty", "sunshine"]
guesses = {hashlib.sha256(word.encode()).hexdigest(): word for word in common}
for email, digest in leaked.items():
    print(email, "->", guesses.get(digest))`,
      walk: [
        [[2, 3, 4, 5, 6], "A leaked table of SHA-256 hashes. Asha and Ravi's are identical, so they share a password."],
        [[7, 8], "The attacker hashes a list of common passwords once."],
        [[9, 10], "Every match is a cracked password. Real lists have billions of entries."],
      ],
      realTitle: "keeping passwords out of logs",
      real: "Hashing is pointless if the password is written somewhere else. Log who tried to sign in, never the request body.",
      realCode: `import logging, sys

logging.basicConfig(stream=sys.stdout, format="%(message)s", level=logging.INFO)
body = {"email": "asha@example.com", "password": "correct horse battery"}
logging.info("Login attempt for %s", body["email"])`,
      realNote: "Only the email reaches the log.",
      uses: ["Every sign-up and login", "Admin accounts", "API keys, which are stored hashed too"],
      slip: "You log the whole request.",
      slipCode: `body = {"email": "asha@example.com", "password": "correct horse battery"}
print("Login attempt:", body)`,
      slipSee: "correct horse battery",
      slipFix: "the password is now in your logs, which more people and tools can read than your database. Log only the email.",
      q: { ask: "Why isn't SHA-256 good enough for passwords?", options: ["It's fast, so guesses are cheap, and has no salt", "It can be reversed", "It's too long"], right: 0, why: "Use a slow, salted password hash." },
      remember: "Never store, log or return a password. Store a slow, salted hash.",
      link: { name: "OWASP: password storage cheat sheet", url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html", time: "10 min: read Background and Password Hashing Algorithms" },
      checks: {
        example: { prints: "asha@example.com -> password123\nravi@example.com -> password123\nmeera@example.com -> sunshine" },
        real: { prints: "Login attempt for asha@example.com" },
        slip: { prints: "Login attempt: {'email': 'asha@example.com', 'password': 'correct horse battery'}" },
      },
    },
    {
      short: "Hash with a trusted library",
      head: "bcrypt.hashpw makes the hash; bcrypt.checkpw checks a password against it",
      concept: [
        "bcrypt.hashpw(password.encode(), bcrypt.gensalt()) returns a 60-character hash that holds everything needed to check it later: the algorithm ($2b$), the cost (12, meaning 2^12 rounds) and the salt. Store it as text with .decode().",
        "bcrypt.checkpw(typed.encode(), stored.encode()) returns True or False. bcrypt only uses the first 72 bytes of a password, and version 5 refuses longer ones with an error, so limit password length when people sign up. FastAPI's own tutorial uses the pwdlib library with Argon2, which works the same way: hash, then verify.",
      ],
      why: "Password hashing is easy to get subtly wrong. A trusted library handles salts, cost and safe comparison, and you never write cryptography yourself.",
      whyCode: `hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt())`,
      example: `import bcrypt

stored = bcrypt.hashpw("correct horse".encode(), bcrypt.gensalt()).decode()
print(stored[:7], len(stored))
print(bcrypt.checkpw("correct horse".encode(), stored.encode()))
print(bcrypt.checkpw("Correct horse".encode(), stored.encode()))
again = bcrypt.hashpw("correct horse".encode(), bcrypt.gensalt()).decode()
print(again == stored)`,
      walk: [
        [[2], "Hash the password; .decode() turns the bytes into text to store."],
        [[3], "$2b$12$ is the algorithm and cost; the whole hash is 60 characters."],
        [[4, 5], "The right password matches; a different capital letter doesn't."],
        [[6, 7], "The same password hashed again gives a different hash, because of the salt."],
      ],
      realTitle: "two small functions your API uses",
      real: "Keep hashing in two functions in one module, so the rest of the app never touches bcrypt directly, and you can change the algorithm in one place.",
      realCode: `import bcrypt

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, stored: str) -> bool:
    return bcrypt.checkpw(password.encode(), stored.encode())

stored = hash_password("s3cret passphrase")
print(verify_password("s3cret passphrase", stored), verify_password("guess", stored))`,
      realNote: "These two functions are all the rest of your code needs.",
      uses: ["Sign-up", "Login", "Changing a password"],
      slip: "You pass text instead of bytes.",
      slipCode: `import bcrypt

bcrypt.hashpw("correct horse", bcrypt.gensalt())`,
      slipSee: "cannot be converted to 'PyBytes'",
      slipFix: "bcrypt works on bytes. Call .encode() on the password, and .decode() on the hash to store it as text.",
      q: { ask: "Why does the same password give a different bcrypt hash each time?", options: ["A random salt is mixed in", "bcrypt is broken", "The cost changes"], right: 0, why: "checkpw reads the salt back out of the hash." },
      remember: "hashpw(pw.encode(), gensalt()).decode() to store; checkpw(pw.encode(), stored.encode()) to check.",
      link: { name: "FastAPI tutorial: OAuth2 with password hashing", url: "https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/", time: "10 min: read up to Handle JWT tokens" },
      checks: {
        example: { prints: "$2b$12$ 60\nTrue\nFalse\nFalse" },
        real: { prints: "True False" },
        slip: { error: "cannot be converted to 'PyBytes'" },
      },
    },
    {
      short: "Build the login endpoint",
      head: "Look the user up, check the password, and give the same answer for every failure",
      concept: [
        "POST /login receives an email and password. Find the user by email; if there is one, check the password against their stored hash. If either step fails, answer 401 with one message: \"Wrong email or password\".",
        "Use the same message for both, so the login form can't be used to find out which emails have accounts. If it works, the route returns a token, which lesson 36 covers; for now it returns the user's id.",
      ],
      why: "Login is the most attacked endpoint in any app. Small differences, such as a different message for unknown emails, give attackers information for free.",
      whyCode: `404 "No such user"   vs   401 "Wrong password"   # tells attackers who has an account`,
      example: `import bcrypt
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel

USERS = {"asha@example.com": {"id": 1, "password_hash": bcrypt.hashpw(b"correct horse", bcrypt.gensalt()).decode()}}

class Login(BaseModel):
    email: str
    password: str

app = FastAPI()

@app.post("/login")
def login(body: Login):
    user = USERS.get(body.email)
    if user is None or not bcrypt.checkpw(body.password.encode(), user["password_hash"].encode()):
        raise HTTPException(401, "Wrong email or password")
    return {"user_id": user["id"]}

client = TestClient(app)
print(client.post("/login", json={"email": "asha@example.com", "password": "correct horse"}).json())
print(client.post("/login", json={"email": "asha@example.com", "password": "guess"}).json())
print(client.post("/login", json={"email": "nobody@example.com", "password": "guess"}).json())`,
      walk: [
        [[5], "One stored user, with only a hash."],
        [[15], "Look the user up by email."],
        [[16, 17], "Missing user or wrong password: the same 401 and the same message."],
        [[20, 21, 22], "Right password, wrong password, unknown email."],
      ],
      realTitle: "sign-up that never returns the hash",
      real: "Sign-up hashes the password before storing it, refuses taken emails with 409, and uses a response model so the hash can never be sent back.",
      realCode: `import bcrypt
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

USERS = {}

class SignUp(BaseModel):
    email: str
    password: str = Field(min_length=10, max_length=64)

class UserOut(BaseModel):
    id: int
    email: str

app = FastAPI()

@app.post("/signup", status_code=201, response_model=UserOut)
def signup(body: SignUp):
    if body.email in USERS:
        raise HTTPException(409, "That email already has an account")
    USERS[body.email] = {"id": len(USERS) + 1, "email": body.email,
                         "password_hash": bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()}
    return USERS[body.email]

print(TestClient(app).post("/signup", json={"email": "ravi@example.com", "password": "long enough pw"}).json())`,
      realNote: "response_model=UserOut drops password_hash from the reply.",
      uses: ["Your document API", "Admin panels", "Any app with accounts"],
      slip: "You give different answers for unknown emails and wrong passwords.",
      slipCode: `USERS = {"asha@example.com": "hash"}

def login(email, password_ok):
    if email not in USERS:
        return 404, "No account with that email"
    if not password_ok:
        return 401, "Wrong password"
    return 200, "ok"

print(login("nobody@example.com", False))
print(login("asha@example.com", False))`,
      slipSee: "No account with that email",
      slipFix: "an attacker can now test a list of emails to see who has an account. Answer 401 \"Wrong email or password\" for both.",
      q: { ask: "Login fails for an unknown email. What should the API answer?", options: ["401 \"Wrong email or password\"", "404 \"No such user\"", "200 with an empty body"], right: 0, why: "The same as a wrong password." },
      remember: "Login: find by email, checkpw, and one 401 message for every failure. Never return the hash.",
      checks: {
        example: { prints: "{'user_id': 1}\n{'detail': 'Wrong email or password'}\n{'detail': 'Wrong email or password'}" },
        real: { prints: "{'id': 1, 'email': 'ravi@example.com'}" },
        slip: { prints: "(404, 'No account with that email')\n(401, 'Wrong password')" },
      },
    },
  ],
  restText: "You've now got the part of sign-in that never changes, whatever login screens and providers you use later.",
  later: [
    { name: "Tokens", why: "What login returns, so later requests know who's asking.", when: "Lesson 36" },
    { name: "Limiting login attempts", why: "Slowing down password guessing.", when: "Lesson 39" },
  ],
  skip: [
    { name: "Writing your own hashing or encryption", why: "On this week's skip list. Always use a library." },
    { name: "Sign in with Google and others", why: "OAuth providers; your own login comes first." },
    { name: "Two-factor login", why: "Worth adding to a real product; not needed to learn the basics." },
  ],
  exercise: {
    kind: "code",
    title: "Safe sign-up and login",
    text: "The API stores passwords as they are typed. Change signup to store only a bcrypt hash, in password_hash, and change login to check it with bcrypt. Login should answer 401 with \"Wrong email or password\" for a wrong password and for an unknown email.",
    file: "main.py",
    packages: ["fastapi", "bcrypt"],
    starter: `import bcrypt
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

USERS = {}

class Credentials(BaseModel):
    email: str
    password: str

app = FastAPI()

@app.post("/signup", status_code=201)
def signup(body: Credentials):
    USERS[body.email] = {"id": len(USERS) + 1, "password": body.password}
    return {"id": USERS[body.email]["id"]}

@app.post("/login")
def login(body: Credentials):
    user = USERS.get(body.email)
    if user is None:
        raise HTTPException(404, "No account with that email")
    if user["password"] != body.password:
        raise HTTPException(401, "Wrong password")
    return {"user_id": user["id"]}
`,
    answer: `import bcrypt
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

USERS = {}

class Credentials(BaseModel):
    email: str
    password: str

app = FastAPI()

@app.post("/signup", status_code=201)
def signup(body: Credentials):
    hashed = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()
    USERS[body.email] = {"id": len(USERS) + 1, "password_hash": hashed}
    return {"id": USERS[body.email]["id"]}

@app.post("/login")
def login(body: Credentials):
    user = USERS.get(body.email)
    if user is None or not bcrypt.checkpw(body.password.encode(), user["password_hash"].encode()):
        raise HTTPException(401, "Wrong email or password")
    return {"user_id": user["id"]}
`,
    hints: [
      "In signup: hashed = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode(), and store it as password_hash.",
      "In login: bcrypt.checkpw(body.password.encode(), user[\"password_hash\"].encode())",
      "Combine both failures: if user is None or not bcrypt.checkpw(...): raise HTTPException(401, \"Wrong email or password\")",
    ],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "Sign-up should answer 201 with the new id.", test: "client.post('/signup', json={'email': 'asha@example.com', 'password': 'correct horse'}).json() == {'id': 1}" },
      { say: "Store a bcrypt hash in password_hash, not the password.", test: "'password' not in USERS['asha@example.com'] and USERS['asha@example.com']['password_hash'].startswith('$2b$')" },
      { say: "Logging in with the right password should return the user_id.", test: "client.post('/login', json={'email': 'asha@example.com', 'password': 'correct horse'}).json() == {'user_id': 1}" },
      { say: "A wrong password should get 401 \"Wrong email or password\".", test: "(lambda r: r.status_code == 401 and r.json()['detail'] == 'Wrong email or password')(client.post('/login', json={'email': 'asha@example.com', 'password': 'guess'}))" },
      { say: "An unknown email should get exactly the same 401 answer.", test: "(lambda r: r.status_code == 401 and r.json()['detail'] == 'Wrong email or password')(client.post('/login', json={'email': 'nobody@example.com', 'password': 'guess'}))" },
    ] }],
  },
  build: {
    title: "Add sign-up and login to your document API",
    text: "Add users to your API, with passwords stored as bcrypt hashes in the users table you designed in lesson 34.",
    needsComputer: true,
    steps: "pip install bcrypt && pip freeze > requirements.txt",
    tasks: [
      "Add hash_password and verify_password to a security.py module",
      "Add POST /signup: hash the password, answer 409 for a taken email, and never return the hash",
      "Add POST /login: one 401 message for every failure",
      "Sign up in /docs, then check in psql that password_hash starts with $2b$",
      "Commit and push",
    ],
    proof: { label: "Paste a row from SELECT id, email, password_hash FROM users", help: "Use a test account, never a real password." },
  },
  check: [
    { ask: "Two users have the same password. With bcrypt, are their hashes the same?", options: ["No, each has its own salt", "Yes", "Only with the same email"], right: 0, why: "Salts make every hash different." },
    { ask: "What should sign-up's response include?", options: ["The new user's id and email only", "The password hash", "The password"], right: 0, why: "Never send passwords or hashes back." },
  ],
  explain: "Explain to a teammate why you store bcrypt hashes and not passwords or SHA-256 hashes, and how login checks a password.",
  practice: [
    { ask: "Which function checks a password against a stored bcrypt hash?", options: ["bcrypt.checkpw", "bcrypt.hashpw again and compare", "hashlib.sha256"], right: 0, why: "It reads the salt from the hash." },
    { ask: "What does .encode() do before hashing?", options: ["Turns text into bytes", "Hashes the password", "Adds a salt"], right: 0, why: "bcrypt works on bytes." },
    { ask: "Should login say whether the email exists?", options: ["No", "Yes", "Only for admins"], right: 0, why: "One message for every failure." },
  ],
};
