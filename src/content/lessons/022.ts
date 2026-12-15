import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 22,
  title: "FastAPI routes, path and query parameters",
  skill: "FastAPI",
  topics: [
    {
      short: "Define a route",
      head: "A route connects a method and a path to a Python function",
      concept: [
        "app = FastAPI() creates your API. A decorator such as @app.get(\"/health\") above a function says: when a GET request arrives for /health, run this function. Whatever the function returns, a dictionary or a list, FastAPI sends back as JSON with status 200.",
        "To try an API in code, TestClient(app) sends requests straight to it without starting a server. You'll use it in tests from now on.",
      ],
      why: "Routes are the whole surface of an API. Every endpoint you build in the next six weeks starts as one decorated function.",
      whyCode: `pip install "fastapi[standard]"`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/health")
def health():
    return {"status": "ok"}

client = TestClient(app)
response = client.get("/health")
print(response.status_code, response.json())`,
      walk: [
        [[3], "Creates the API."],
        [[5, 6, 7], "GET /health runs health(). The dictionary it returns becomes the JSON body."],
        [[9, 10], "TestClient sends a GET to /health without a server."],
        [[11], "It prints 200 {'status': 'ok'}."],
      ],
      realTitle: "a health check for your hosting",
      real: "Hosting services such as AWS call a health route every few seconds. If it stops answering 200, they restart your app. You'll add this to the document API in week 10.",
      realCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/health")
def health():
    return {"status": "ok", "version": "0.1.0"}

@app.get("/documents")
def list_documents():
    return [{"id": 1, "title": "March invoice"}, {"id": 2, "title": "April receipt"}]

client = TestClient(app)
print(client.get("/health").json()["version"])
print(len(client.get("/documents").json()))`,
      realNote: "A list return value becomes a JSON array.",
      uses: ["Health checks", "Listing records", "Any read-only endpoint"],
      slip: "You call a path that has no route.",
      slipCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/documents")
def list_documents():
    return []

print(TestClient(app).get("/document").status_code)`,
      slipSee: "404",
      slipFix: "/document and /documents are different paths. FastAPI answers 404 for any path it has no route for. Check the spelling against your routes.",
      q: { ask: "What does FastAPI send back when your function returns a dictionary?", options: ["JSON with status 200", "An HTML page", "Nothing until you call send()"], right: 0, why: "It converts the return value to JSON." },
      remember: "@app.get(\"/path\") above a function. Return a dict or list; it becomes JSON.",
      link: { name: "FastAPI tutorial: first steps", url: "https://fastapi.tiangolo.com/tutorial/first-steps/", time: "10 min" },
      checks: { example: { prints: "200 {'status': 'ok'}" }, real: { prints: "0.1.0\n2" }, slip: { prints: "404" } },
    },
    {
      short: "Path and query parameters",
      head: "Path parameters name one thing; query parameters filter or adjust",
      concept: [
        "Write {doc_id} in the path and add doc_id: int to the function. FastAPI takes the value from the URL, turns it into an int, and answers 422 if it can't, before your code runs.",
        "Any function argument that isn't in the path is a query parameter, read from after the ?. Give it a default, such as limit: int = 10, to make it optional. str | None = None means it may be left out.",
      ],
      why: "The type hints do the checking and converting for you. Without them, every route would start with lines of int() and error handling.",
      whyCode: `/documents/7              path parameter: which document
/documents?kind=invoice   query parameter: which ones in the list`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
DOCUMENTS = {1: {"title": "March invoice", "kind": "invoice"}, 2: {"title": "April receipt", "kind": "receipt"}}

@app.get("/documents/{doc_id}")
def read_document(doc_id: int):
    return DOCUMENTS[doc_id]

@app.get("/documents")
def list_documents(kind: str | None = None, limit: int = 10):
    found = [d for d in DOCUMENTS.values() if kind is None or d["kind"] == kind]
    return found[:limit]

client = TestClient(app)
print(client.get("/documents/2").json()["title"])
print(client.get("/documents?kind=invoice").json())
print(client.get("/documents/abc").status_code)`,
      walk: [
        [[6, 7], "{doc_id} in the path matches doc_id: int, so /documents/2 gives the number 2."],
        [[11], "kind and limit aren't in the path, so they come from the query. Both are optional."],
        [[12, 13], "Keep the documents of that kind, if one was given, and at most limit of them."],
        [[17], "?kind=invoice returns only the March invoice."],
        [[18], "abc isn't a number, so FastAPI answers 422 without running read_document."],
      ],
      realTitle: "paging through a long list",
      real: "Lists in real APIs are never returned all at once. skip and limit query parameters let a phone app load 20 at a time as the user scrolls.",
      realCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
DOCUMENTS = [{"id": n, "title": f"Receipt {n}"} for n in range(1, 101)]

@app.get("/documents")
def list_documents(skip: int = 0, limit: int = 20):
    return DOCUMENTS[skip : skip + limit]

client = TestClient(app)
page = client.get("/documents", params={"skip": 40, "limit": 3}).json()
print([d["id"] for d in page])`,
      realNote: "params= builds the ?skip=40&limit=3 part for you.",
      uses: ["Opening one record by id", "Filtering a list", "Paging through results"],
      slip: "The name in the path doesn't match the function argument.",
      slipCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/documents/{doc_id}")
def read_document(id: int):
    return {"id": id}

print(TestClient(app).get("/documents/7").status_code)`,
      slipSee: "422",
      slipFix: "the path says doc_id but the function asks for id, so FastAPI looks for ?id= in the query, doesn't find it, and answers 422. Use the same name in both places.",
      q: { ask: "In def list_documents(kind: str | None = None), where does kind come from?", options: ["The query string, after ?", "The path", "The request body"], right: 0, why: "It isn't in the path, so it's a query parameter." },
      remember: "{name} in the path plus name: type in the function. Everything else is the query; give it a default.",
      checks: {
        example: { prints: "April receipt\n[{'title': 'March invoice', 'kind': 'invoice'}]\n422" },
        real: { prints: "[41, 42, 43]" },
        slip: { prints: "422" },
      },
    },
    {
      short: "Run it and use /docs",
      head: "Run the server and try every route in the /docs page",
      concept: [
        "fastapi dev main.py starts a server on your computer at http://127.0.0.1:8000 and restarts it each time you save. Open that address with /docs on the end, and FastAPI shows a page listing every route, where you can fill in parameters and press Execute.",
        "That page is built from your code: the paths, the parameter names and their types. /openapi.json is the same information as JSON, which other tools use to call your API.",
      ],
      why: "You can try your API in seconds without writing a client, and anyone using your API gets accurate documentation for free.",
      whyCode: `fastapi dev main.py
# Serving at: http://127.0.0.1:8000
# API docs:   http://127.0.0.1:8000/docs`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI(title="Document API")

@app.get("/documents/{doc_id}")
def read_document(doc_id: int):
    return {"id": doc_id}

spec = TestClient(app).get("/openapi.json").json()
print(spec["info"]["title"])
print(list(spec["paths"]))`,
      walk: [
        [[3], "title= is shown at the top of the /docs page."],
        [[9], "/openapi.json is the description /docs is drawn from."],
        [[10, 11], "It prints the title and the one path: ['/documents/{doc_id}']."],
      ],
      realTitle: "sharing your API with a front-end developer",
      real: "Instead of writing a document about each endpoint, you send the /docs link. Front-end tools can also read /openapi.json and generate code that calls your API.",
      realCode: `fastapi dev main.py
# then open http://127.0.0.1:8000/docs
# press GET /documents/{doc_id}, Try it out, type 1, Execute`,
      realNote: "These are terminal and browser steps, so they run on your computer.",
      uses: ["Trying a route while you build it", "Showing a teammate your API", "Generating client code"],
      slip: "You start the server from the wrong folder.",
      slipCode: `cd ~
fastapi dev main.py
# Path does not exist main.py`,
      slipSee: "Path does not exist",
      slipFix: "run it from the folder that holds main.py, with your virtual environment active.",
      q: { ask: "Where does the /docs page get its list of routes?", options: ["From your code", "From a file you write by hand", "From GitHub"], right: 0, why: "FastAPI builds it from your routes and types." },
      remember: "fastapi dev main.py, then open /docs to try every route.",
      checks: { example: { prints: "Document API\n['/documents/{doc_id}']" } },
    },
  ],
  restText: "These three ideas, routes, parameters and /docs, are most of what you need to read any FastAPI project.",
  later: [
    { name: "Request bodies with Pydantic", why: "Sending a whole document in a POST.", when: "Lesson 23" },
    { name: "404 for a missing document", why: "DOCUMENTS[doc_id] crashes for an unknown id today.", when: "Lesson 24" },
  ],
  skip: [
    { name: "async def routes", why: "Plain def works the same until you call slow services many times at once." },
    { name: "APIRouter", why: "Splitting routes into files; your API is small enough for one file." },
    { name: "Middleware", why: "Code that runs around every request; not needed yet." },
  ],
  exercise: {
    kind: "code",
    title: "Two routes for documents",
    text: "Add two routes. GET /documents returns all documents, or only those of one kind when ?kind= is given. GET /documents/{doc_id} returns one document.",
    file: "main.py",
    packages: ["fastapi"],
    starter: `from fastapi import FastAPI

app = FastAPI()

DOCUMENTS = {
    1: {"id": 1, "title": "March invoice", "kind": "invoice"},
    2: {"id": 2, "title": "April receipt", "kind": "receipt"},
    3: {"id": 3, "title": "May invoice", "kind": "invoice"},
}

# Add GET /documents and GET /documents/{doc_id} here
`,
    answer: `from fastapi import FastAPI

app = FastAPI()

DOCUMENTS = {
    1: {"id": 1, "title": "March invoice", "kind": "invoice"},
    2: {"id": 2, "title": "April receipt", "kind": "receipt"},
    3: {"id": 3, "title": "May invoice", "kind": "invoice"},
}

@app.get("/documents")
def list_documents(kind: str | None = None):
    return [d for d in DOCUMENTS.values() if kind is None or d["kind"] == kind]

@app.get("/documents/{doc_id}")
def read_document(doc_id: int):
    return DOCUMENTS[doc_id]
`,
    hints: ["@app.get(\"/documents\") above def list_documents(kind: str | None = None):", "Keep a document when kind is None or its kind matches.", "@app.get(\"/documents/{doc_id}\") above def read_document(doc_id: int): return DOCUMENTS[doc_id]"],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "GET /documents should return all three documents.", test: "len(client.get('/documents').json()) == 3" },
      { say: "GET /documents?kind=invoice should return only the two invoices.", test: "[d['id'] for d in client.get('/documents?kind=invoice').json()] == [1, 3]" },
      { say: "GET /documents/2 should return the April receipt.", test: "client.get('/documents/2').json()['title'] == 'April receipt'" },
      { say: "doc_id should be an int, so /documents/abc gets 422.", test: "client.get('/documents/abc').status_code == 422" },
    ] }],
  },
  build: {
    title: "The first two routes of your document API",
    text: "Your API starts with a health check and a list, kept in memory for now. PostgreSQL replaces the dictionary in week 6.",
    needsComputer: true,
    steps: "source .venv/bin/activate\nfastapi dev main.py\n# open http://127.0.0.1:8000/docs",
    tasks: [
      "Create main.py with GET /health and GET /documents, with a few made-up documents",
      "Add GET /documents/{doc_id}",
      "Add ?kind= and ?limit= to the list",
      "Try each route in /docs, including /documents/abc",
      "Commit and push",
    ],
    proof: { label: "Paste the JSON from GET /documents?kind=invoice", help: "Copy it from the /docs page." },
  },
  check: [
    { ask: "For @app.get(\"/documents/{doc_id}\"), what must the function have?", options: ["An argument named doc_id", "An argument named id", "No arguments"], right: 0, why: "The names must match." },
    { ask: "What does /documents/abc return when doc_id: int?", options: ["422", "404", "500"], right: 0, why: "FastAPI checks the type before your code runs." },
  ],
  explain: "Follow GET /documents/2 from the moment it arrives to the JSON that comes back. Which parts did you write, and which did FastAPI do?",
  practice: [
    { ask: "Which line makes GET /health run a function?", options: ["@app.get(\"/health\")", "app.health()", "def get_health():"], right: 0, why: "The decorator connects the path to the function." },
    { ask: "How do you make a query parameter optional?", options: ["Give it a default", "Put it in the path", "Leave out its type"], right: 0, why: "limit: int = 10 is optional." },
    { ask: "Which command runs your API while you work on it?", options: ["fastapi dev main.py", "python -m pytest", "pip install main"], right: 0, why: "It restarts the server each time you save." },
  ],
};
