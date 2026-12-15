import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 24,
  title: "API errors and automatic documentation",
  skill: "FastAPI",
  topics: [
    {
      short: "HTTPException",
      head: "raise HTTPException to answer with an error status and a message",
      concept: [
        "raise HTTPException(status_code=404, detail=\"Document 7 not found\") stops the route and sends that status with {\"detail\": \"Document 7 not found\"} as the body. Use it whenever the request can't be done: 404 for something missing, 409 for a duplicate, 403 for not allowed.",
        "Without it, a missing key in your dictionary raises KeyError, and the client gets 500 Internal Server Error, which says your server broke when really the client asked for something that isn't there.",
      ],
      why: "A clear status and message tells the client what to fix. A 500 tells them nothing and makes your logs look like an outage.",
      whyCode: `return DOCUMENTS[doc_id]
# KeyError: 99  ->  500 Internal Server Error`,
      example: `from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()
DOCUMENTS = {1: {"id": 1, "title": "March invoice"}}

@app.get("/documents/{doc_id}")
def read_document(doc_id: int):
    if doc_id not in DOCUMENTS:
        raise HTTPException(status_code=404, detail=f"Document {doc_id} not found")
    return DOCUMENTS[doc_id]

client = TestClient(app)
response = client.get("/documents/99")
print(response.status_code, response.json())`,
      walk: [
        [[8, 9], "Check first. If the document isn't there, raise HTTPException with 404 and a message."],
        [[10], "Only reached when the document exists."],
        [[13, 14], "Prints 404 {'detail': 'Document 99 not found'}."],
      ],
      realTitle: "refusing a duplicate upload",
      real: "Users often upload the same invoice twice. The API answers 409 Conflict with a message that names the existing document, so the app can say \"You already uploaded this\".",
      realCode: `from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel

app = FastAPI()
NUMBERS = {"INV-42": 1}

class DocumentIn(BaseModel):
    invoice_number: str

@app.post("/documents", status_code=201)
def create(doc: DocumentIn):
    if doc.invoice_number in NUMBERS:
        raise HTTPException(409, f"{doc.invoice_number} is already document {NUMBERS[doc.invoice_number]}")
    NUMBERS[doc.invoice_number] = len(NUMBERS) + 1
    return {"id": NUMBERS[doc.invoice_number]}

client = TestClient(app)
print(client.post("/documents", json={"invoice_number": "INV-43"}).status_code)
print(client.post("/documents", json={"invoice_number": "INV-42"}).json()["detail"])`,
      realNote: "The first argument is the status code, the second the detail.",
      uses: ["404 for a missing record", "409 for a duplicate", "403 for someone else's data"],
      slip: "You return the error instead of raising it.",
      slipCode: `from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/documents/{doc_id}")
def read_document(doc_id: int):
    return HTTPException(404, "Document not found")

response = TestClient(app).get("/documents/99")
print(response.status_code, response.json())`,
      slipSee: "200",
      slipFix: "return sends the exception back as ordinary data, with 200, so the client thinks it worked. raise it instead.",
      q: { ask: "Which status should a missing document give?", options: ["404 via HTTPException", "500 from a KeyError", "200 with an empty body"], right: 0, why: "Not Found, with a message." },
      remember: "raise HTTPException(status, detail) whenever the request can't be done. Never let a KeyError become a 500.",
      link: { name: "FastAPI tutorial: handling errors", url: "https://fastapi.tiangolo.com/tutorial/handling-errors/", time: "5 min: read up to Add custom headers" },
      checks: {
        example: { prints: "404 {'detail': 'Document 99 not found'}" },
        real: { prints: "201\nINV-42 is already document 1" },
        slip: { prints: "200 {'status_code': 404, 'detail': 'Document not found', 'headers': None}" },
      },
    },
    {
      short: "What a 422 means",
      head: "422 means the request reached your API but its data broke the rules",
      concept: [
        "FastAPI sends 422 Unprocessable Content when a path parameter, query parameter or body doesn't match its type or Field rules. Your function never runs.",
        "The body is {\"detail\": [...]}, a list with one item per problem. Each item has loc, the place, such as [\"body\", \"title\"] or [\"path\", \"doc_id\"]; msg, what's wrong; and type, a short code. Read loc first: it tells you exactly which field to fix.",
      ],
      why: "When your front end or a teammate gets a 422, reading loc and msg finds the bug in seconds instead of guessing.",
      whyCode: `{"detail": [{"type": "missing", "loc": ["body", "kind"], "msg": "Field required", "input": {...}}]}`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()

class DocumentIn(BaseModel):
    title: str = Field(min_length=1)
    amount_paise: int

@app.post("/documents")
def create(doc: DocumentIn):
    return doc

response = TestClient(app).post("/documents", json={"title": "", "amount_paise": "lots"})
print(response.status_code)
for problem in response.json()["detail"]:
    print(problem["loc"], problem["msg"])`,
      walk: [
        [[14], "The title is empty and the amount isn't a number."],
        [[15], "Prints 422."],
        [[16, 17], "One line per problem: where it is, and what's wrong."],
      ],
      realTitle: "showing errors next to form fields",
      real: "A front end reads loc to find the input that's wrong and shows msg under it. That works for every form with no extra code on the server.",
      realCode: `detail = [
    {"loc": ["body", "title"], "msg": "String should have at least 1 character"},
    {"loc": ["body", "amount_paise"], "msg": "Input should be a valid integer"},
]
messages = {problem["loc"][-1]: problem["msg"] for problem in detail}
print(messages["title"])
print(messages["amount_paise"])`,
      realNote: "The last item of loc is the field name.",
      uses: ["Debugging a request from your front end", "Writing API tests", "Showing form errors"],
      slip: "You send a valid body to the wrong kind of parameter.",
      slipCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/documents")
def list_documents(limit: int = 10):
    return {"limit": limit}

response = TestClient(app).get("/documents?limit=ten")
print(response.status_code, response.json()["detail"][0]["loc"])`,
      slipSee: "422 ['query', 'limit']",
      slipFix: "loc says the problem is the limit query parameter. ten isn't a whole number; send ?limit=10.",
      q: { ask: "In a 422 response, what does loc [\"body\", \"title\"] mean?", options: ["The title field in the body is wrong", "The server failed at line title", "The title header is missing"], right: 0, why: "loc points at the field." },
      remember: "422: your code didn't run; the data broke a rule. Read loc, then msg.",
      checks: {
        example: { prints: "422\n['body', 'title'] String should have at least 1 character\n['body', 'amount_paise'] Input should be a valid integer, unable to parse string as an integer" },
        real: { prints: "String should have at least 1 character\nInput should be a valid integer" },
        slip: { prints: "422 ['query', 'limit']" },
      },
    },
    {
      short: "Better docs",
      head: "A few arguments turn the generated docs into documentation people can use",
      concept: [
        "summary= and tags= on a route give it a short title and a group in /docs. The function's docstring becomes its longer description. responses={404: {\"description\": \"No such document\"}} lists the errors it can return.",
        "On a model, Field(description=\"...\", examples=[...]) explains each field and fills in a working example when someone presses Try it out.",
      ],
      why: "Generated docs with no words only list names and types. A summary, examples and the possible errors let someone use your API without reading your code.",
      whyCode: `POST /documents   Create Document
  doc: DocumentIn   # what's kind? what's amount in?`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI(title="Document API")

class DocumentIn(BaseModel):
    title: str = Field(description="Shown in the document list", examples=["March invoice"])
    amount_paise: int = Field(ge=0, description="The total in paise: 100 paise is 1 rupee")

@app.post("/documents", status_code=201, tags=["documents"], summary="Add a document", responses={409: {"description": "Already uploaded"}})
def create_document(doc: DocumentIn):
    """Stores a document's details. Upload the file itself separately."""
    return doc

route = TestClient(app).get("/openapi.json").json()["paths"]["/documents"]["post"]
print(route["summary"], route["tags"])
print(route["description"])
print(list(route["responses"]))`,
      walk: [
        [[7, 8], "description and examples explain each field in /docs."],
        [[10], "tags groups routes, summary is the short title, responses lists the extra errors."],
        [[12], "The docstring becomes the description."],
        [[15, 16, 17, 18], "They all show up in /openapi.json, which /docs is drawn from."],
      ],
      realTitle: "docs a front-end developer can work from",
      real: "When another developer builds the phone app, they work from your /docs page. Examples let them try every route in one click, and the listed errors tell them which messages to handle.",
      realCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI(title="Document API", description="Store and find financial documents.", version="0.1.0")

@app.get("/documents/{doc_id}", tags=["documents"], summary="Read one document", responses={404: {"description": "No such document"}})
def read_document(doc_id: int):
    return {"id": doc_id}

spec = TestClient(app).get("/openapi.json").json()
print(spec["info"]["description"], spec["info"]["version"])`,
      realNote: "description and version on FastAPI() appear at the top of /docs.",
      uses: ["Handing your API to a front-end developer", "Your own memory in three months", "Generating client code"],
      slip: "Your docstring is above the decorator instead of inside the function.",
      slipCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

"""Stores a document's details."""
@app.post("/documents")
def create_document():
    return {}

print(TestClient(app).get("/openapi.json").json()["paths"]["/documents"]["post"].get("description"))`,
      slipSee: "None",
      slipFix: "a docstring is the first line inside the function. Move it below def create_document():.",
      q: { ask: "Where does a route's description in /docs come from?", options: ["The function's docstring", "A comment above the route", "The README"], right: 0, why: "The first string inside the function." },
      remember: "summary, tags, responses on the route; description and examples on fields; a docstring for the details.",
      checks: {
        example: { prints: "Add a document ['documents']\nStores a document's details. Upload the file itself separately.\n['201', '409', '422']" },
        real: { prints: "Store and find financial documents. 0.1.0" },
        slip: { prints: "None" },
      },
    },
  ],
  restText: "This completes week 5's goal: an API with documented endpoints and validation. Next week it starts storing documents in a real database.",
  later: [
    { name: "PostgreSQL", why: "Documents that survive a restart.", when: "Week 6" },
    { name: "401 and 403 from sign-in", why: "Errors for who you are and what you may do.", when: "Week 8" },
    { name: "Testing every error", why: "pytest checks each status code your API returns.", when: "Week 9" },
  ],
  skip: [
    { name: "Custom exception handlers", why: "HTTPException covers what you need now." },
    { name: "Changing the 422 format", why: "The standard one works with most front ends." },
    { name: "Hand-editing the OpenAPI schema", why: "Arguments on routes and fields are enough." },
  ],
  exercise: {
    kind: "code",
    title: "Clear errors for a document API",
    text: "Finish the routes. GET /documents/{doc_id} answers 404 with detail \"Document N not found\" when it's missing. POST /documents answers 409 with detail \"INV-42 is already uploaded\" when that invoice number exists. Give both the tag documents.",
    file: "main.py",
    packages: ["fastapi"],
    starter: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Document API")
DOCUMENTS = {1: {"id": 1, "invoice_number": "INV-42", "title": "March invoice"}}

class DocumentIn(BaseModel):
    invoice_number: str = Field(min_length=1)
    title: str = Field(min_length=1)

@app.get("/documents/{doc_id}")
def read_document(doc_id: int):
    return DOCUMENTS[doc_id]

@app.post("/documents", status_code=201)
def create_document(doc: DocumentIn):
    doc_id = len(DOCUMENTS) + 1
    DOCUMENTS[doc_id] = {"id": doc_id, **doc.model_dump()}
    return DOCUMENTS[doc_id]
`,
    answer: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Document API")
DOCUMENTS = {1: {"id": 1, "invoice_number": "INV-42", "title": "March invoice"}}

class DocumentIn(BaseModel):
    invoice_number: str = Field(min_length=1)
    title: str = Field(min_length=1)

@app.get("/documents/{doc_id}", tags=["documents"])
def read_document(doc_id: int):
    if doc_id not in DOCUMENTS:
        raise HTTPException(404, f"Document {doc_id} not found")
    return DOCUMENTS[doc_id]

@app.post("/documents", status_code=201, tags=["documents"])
def create_document(doc: DocumentIn):
    if any(d["invoice_number"] == doc.invoice_number for d in DOCUMENTS.values()):
        raise HTTPException(409, f"{doc.invoice_number} is already uploaded")
    doc_id = len(DOCUMENTS) + 1
    DOCUMENTS[doc_id] = {"id": doc_id, **doc.model_dump()}
    return DOCUMENTS[doc_id]
`,
    hints: ["In read_document: if doc_id not in DOCUMENTS: raise HTTPException(404, f\"Document {doc_id} not found\")", "In create_document, look through DOCUMENTS.values() for the same invoice_number, and raise HTTPException(409, ...) if one matches.", "Add tags=[\"documents\"] to both decorators."],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "GET /documents/99 should answer 404, not 500.", test: "client.get('/documents/99').status_code == 404" },
      { say: "The 404 detail should be \"Document 99 not found\".", test: "client.get('/documents/99').json() == {'detail': 'Document 99 not found'}" },
      { say: "Uploading INV-42 again should answer 409 with \"INV-42 is already uploaded\".", test: "(lambda r: r.status_code == 409 and r.json()['detail'] == 'INV-42 is already uploaded')(client.post('/documents', json={'invoice_number': 'INV-42', 'title': 'Copy'}))" },
      { say: "A new invoice number should still get 201.", test: "client.post('/documents', json={'invoice_number': 'INV-77', 'title': 'May invoice'}).status_code == 201" },
      { say: "Tag both routes documents, so they're grouped in /docs.", test: "(lambda p: p['/documents/{doc_id}']['get'].get('tags') == ['documents'] and p['/documents']['post'].get('tags') == ['documents'])(client.get('/openapi.json').json()['paths'])" },
    ] }],
  },
  build: {
    title: "Finish week 5: a documented, validated API",
    text: "Your API now has five routes, rules on every field, clear errors and docs another developer could use. That's week 5's goal.",
    needsComputer: true,
    steps: "source .venv/bin/activate\nfastapi dev main.py\n# open http://127.0.0.1:8000/docs",
    tasks: [
      "Return 404 from every route that reads, replaces or deletes a missing document",
      "Return 409 when the same invoice number is uploaded twice",
      "Add DELETE /documents/{doc_id}, answering 204",
      "Add tags, a summary and a docstring to every route, and an example to every field",
      "Ask someone to use only your /docs page to add a document, then commit and push",
    ],
    proof: { label: "Paste the list of routes from your /docs page", help: "Method, path and summary, one route per line." },
  },
  check: [
    { ask: "A route looks up DOCUMENTS[doc_id] and the id is missing. With no HTTPException, what does the client get?", options: ["500", "404", "422"], right: 0, why: "The KeyError becomes Internal Server Error." },
    { ask: "Your front end gets 422 with loc [\"body\", \"kind\"]. What should you fix?", options: ["The kind field the front end sends", "The server's database", "The URL path"], right: 0, why: "loc names the field." },
  ],
  explain: "Your API can now answer 201, 404, 409 and 422. For each one, say what the client did to get it and what it should do next.",
  practice: [
    { ask: "How do you send a 404 from a FastAPI route?", options: ["raise HTTPException(404, \"...\")", "return 404", "print(404)"], right: 0, why: "Raising stops the route and sends the status." },
    { ask: "Does your route function run when FastAPI answers 422?", options: ["No", "Yes", "Only for GET"], right: 0, why: "The data is checked before your code runs." },
    { ask: "What becomes a route's description in /docs?", options: ["Its docstring", "Its name", "Its tags"], right: 0, why: "The first string inside the function." },
  ],
};
