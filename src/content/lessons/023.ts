import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 23,
  title: "Request and response models with Pydantic",
  skill: "FastAPI",
  topics: [
    {
      short: "Request models",
      head: "A Pydantic model describes the JSON a client must send",
      concept: [
        "A model is a class that inherits from BaseModel, with one typed line per field: title: str, amount_paise: int. When a route function takes an argument of that type, FastAPI reads the request body as JSON, checks every field and hands you a filled-in object.",
        "If a field is missing or has the wrong type, FastAPI answers 422 with a list of what was wrong, and your function never runs. A field with a default, such as note: str = \"\", is optional.",
      ],
      why: "Without a model you'd check every field by hand in every route, and the first one you forget lets bad data into your database.",
      whyCode: `@app.post("/documents")
def create(body: dict):
    if "title" not in body or not isinstance(body["title"], str):
        ...   # and the same again for every field, in every route`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

app = FastAPI()

class DocumentIn(BaseModel):
    title: str
    amount_paise: int
    note: str = ""

@app.post("/documents", status_code=201)
def create_document(doc: DocumentIn):
    return {"saved": doc.title, "rupees": doc.amount_paise / 100}

client = TestClient(app)
print(client.post("/documents", json={"title": "March invoice", "amount_paise": 1250000}).json())
print(client.post("/documents", json={"title": "March invoice"}).status_code)`,
      walk: [
        [[6, 7, 8, 9], "The model: a title, an amount in paise, and an optional note."],
        [[11, 12], "doc: DocumentIn tells FastAPI to read the body into this model. status_code=201 because POST creates."],
        [[13], "doc.title and doc.amount_paise are already checked and typed."],
        [[16], "Prints {'saved': 'March invoice', 'rupees': 12500.0}."],
        [[17], "amount_paise is missing, so FastAPI answers 422 and create_document never runs."],
      ],
      realTitle: "checking what an AI model sent back",
      real: "The same models check data that comes from outside in other ways, such as JSON from an AI model. model_validate raises ValidationError when the shape is wrong, so bad output never reaches your database.",
      realCode: `from pydantic import BaseModel, ValidationError

class Extracted(BaseModel):
    vendor: str
    total_paise: int

for reply in [{"vendor": "Acme", "total_paise": 1250000}, {"vendor": "Acme", "total_paise": "about 12,500"}]:
    try:
        print(Extracted.model_validate(reply))
    except ValidationError:
        print("The model's answer didn't match. Asking again.")`,
      realNote: "You'll use this a lot in week 12, when models extract fields from documents.",
      uses: ["POST and PUT bodies", "Settings files", "Checking AI output"],
      slip: "You send a number as words.",
      slipCode: `from pydantic import BaseModel

class DocumentIn(BaseModel):
    title: str
    amount_paise: int

DocumentIn(title="March invoice", amount_paise="twelve thousand")`,
      slipSee: "ValidationError",
      slipFix: "amount_paise must be a whole number. Pydantic turns \"1250000\" into 1250000, but it can't read words, so it refuses.",
      q: { ask: "A POST body is missing a required field. What does the client get?", options: ["422, and your function doesn't run", "500", "200 with None in that field"], right: 0, why: "FastAPI checks the model first." },
      remember: "class X(BaseModel) with typed fields. Use it as a route argument to read and check the body.",
      link: { name: "FastAPI tutorial: request body", url: "https://fastapi.tiangolo.com/tutorial/body/", time: "10 min" },
      checks: {
        example: { prints: "{'saved': 'March invoice', 'rupees': 12500.0}\n422" },
        real: { prints: "vendor='Acme' total_paise=1250000\nThe model's answer didn't match. Asking again." },
        slip: { error: "ValidationError" },
      },
    },
    {
      short: "Response models",
      head: "A response model controls exactly what goes back to the client",
      concept: [
        "response_model=DocumentOut on the route makes FastAPI shape the return value to that model. Fields that aren't in DocumentOut are dropped, even if your function returns them.",
        "Use a separate model for what comes in and what goes out. DocumentIn has what the client sends. DocumentOut adds what the server creates, such as id, and leaves out anything private.",
      ],
      why: "Returning your whole database row leaks fields you never meant to share, such as an owner's email or an internal storage path.",
      whyCode: `return row   # {"id": 7, "title": "...", "owner_email": "...", "storage_path": "..."}`,
      example: `from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

app = FastAPI()

class DocumentOut(BaseModel):
    id: int
    title: str

ROWS = {7: {"id": 7, "title": "March invoice", "owner_email": "asha@example.com", "storage_path": "/files/7.pdf"}}

@app.get("/documents/{doc_id}", response_model=DocumentOut)
def read_document(doc_id: int):
    return ROWS[doc_id]

print(TestClient(app).get("/documents/7").json())`,
      walk: [
        [[6, 7, 8], "What a client may see: id and title."],
        [[10], "The stored row also has an email and a file path."],
        [[12], "response_model=DocumentOut filters what is sent."],
        [[16], "Prints {'id': 7, 'title': 'March invoice'}. The private fields never leave the server."],
      ],
      realTitle: "separate models for in and out",
      real: "Real APIs usually have three: a base with shared fields, an In model for what clients send, and an Out model that adds server fields such as id and created_at.",
      realCode: `from pydantic import BaseModel

class DocumentBase(BaseModel):
    title: str
    kind: str

class DocumentIn(DocumentBase):
    pass

class DocumentOut(DocumentBase):
    id: int

print(list(DocumentIn.model_fields))
print(list(DocumentOut.model_fields))`,
      realNote: "DocumentOut inherits title and kind, then adds id.",
      uses: ["Hiding private columns", "Adding server-made fields like id", "Keeping the API stable when the database changes"],
      slip: "You use the In model as the response model.",
      slipCode: `from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

app = FastAPI()

class DocumentIn(BaseModel):
    title: str

@app.post("/documents", response_model=DocumentIn)
def create(doc: DocumentIn):
    return {"id": 8, "title": doc.title}

print(TestClient(app).post("/documents", json={"title": "Receipt"}).json())`,
      slipSee: "{'title': 'Receipt'}",
      slipFix: "the id the server created is dropped, because DocumentIn has no id. The client can't find what it just made. Return a DocumentOut that includes id.",
      q: { ask: "Your function returns a field that isn't in the response model. What happens?", options: ["It's left out of the response", "FastAPI raises an error", "It's sent anyway"], right: 0, why: "The response model filters the output." },
      remember: "response_model= decides what leaves your API. Keep In and Out models separate.",
      checks: {
        example: { prints: "{'id': 7, 'title': 'March invoice'}" },
        real: { prints: "['title', 'kind']\n['title', 'kind', 'id']" },
        slip: { prints: "{'title': 'Receipt'}" },
      },
    },
    {
      short: "Field rules",
      head: "Field() adds rules such as a minimum length or a range",
      concept: [
        "title: str = Field(min_length=1, max_length=200) refuses an empty title and a very long one. amount_paise: int = Field(ge=0) refuses negative amounts: ge means greater than or equal to. gt, le and lt work the same way.",
        "For a fixed set of values, use Literal: kind: Literal[\"invoice\", \"receipt\", \"statement\"]. Anything else gets 422. Every rule also appears in /docs, so clients see it.",
      ],
      why: "Types alone accept an empty title or a negative invoice. Rules catch these at the door, where the error message is clearest.",
      whyCode: `{"title": "", "amount_paise": -500, "kind": "invioce"}   # all valid without rules`,
      example: `from typing import Literal
from pydantic import BaseModel, Field, ValidationError

class DocumentIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    amount_paise: int = Field(ge=0)
    kind: Literal["invoice", "receipt", "statement"]

try:
    DocumentIn(title="", amount_paise=-500, kind="invioce")
except ValidationError as error:
    for problem in error.errors():
        print(problem["loc"][0], "-", problem["msg"])`,
      walk: [
        [[4], "At least 1 and at most 200 characters."],
        [[5], "Zero or more."],
        [[6], "Only these three words are accepted."],
        [[9], "All three fields break a rule."],
        [[10, 11, 12], "error.errors() lists every problem at once, with the field name and a message."],
      ],
      realTitle: "rules that protect money",
      real: "A payments field gets an upper limit too, so a typo of three extra zeros is refused instead of billed. Rules like these are cheap and stop expensive mistakes.",
      realCode: `from pydantic import BaseModel, Field, ValidationError

class Refund(BaseModel):
    amount_paise: int = Field(gt=0, le=10_000_000)

for amount in [50_000, 0, 5_000_000_000]:
    try:
        print("ok", Refund(amount_paise=amount).amount_paise)
    except ValidationError:
        print("refused", amount)`,
      realNote: "10_000_000 paise is 1,00,000 rupees. The underscores just make big numbers readable.",
      uses: ["Non-empty names", "Amounts that can't be negative", "A fixed list of kinds"],
      slip: "You check the rule inside the route instead.",
      slipCode: `from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel

app = FastAPI()

class DocumentIn(BaseModel):
    title: str

@app.post("/documents")
def create(doc: DocumentIn):
    return {"title": doc.title}

@app.put("/documents/{doc_id}")
def replace(doc_id: int, doc: DocumentIn):
    if not doc.title:
        raise HTTPException(400, "Title is empty")
    return {"title": doc.title}

print(TestClient(app).post("/documents", json={"title": ""}).status_code)`,
      slipSee: "200",
      slipFix: "PUT checks for an empty title but POST forgot, so an empty title got in. Put the rule on the model with Field(min_length=1); every route that uses it is then covered.",
      q: { ask: "Which Field rule refuses negative numbers?", options: ["ge=0", "min_length=0", "max_length=0"], right: 0, why: "ge means greater than or equal to." },
      remember: "Rules belong on the model: min_length, max_length, ge, gt, le, lt, and Literal for fixed choices.",
      checks: {
        example: { prints: "title - String should have at least 1 character\namount_paise - Input should be greater than or equal to 0\nkind - Input should be 'invoice', 'receipt' or 'statement'" },
        real: { prints: "ok 50000\nrefused 0\nrefused 5000000000" },
        slip: { prints: "200" },
      },
    },
  ],
  restText: "Pydantic does much more, but models, response models and Field rules are what almost every endpoint uses.",
  later: [
    { name: "Reading 422 errors", why: "What clients see when these rules refuse a request.", when: "Lesson 24" },
    { name: "Models for database rows", why: "SQLAlchemy and Pydantic together.", when: "Lesson 28" },
    { name: "Structured AI output", why: "Making a model fill in a Pydantic schema.", when: "Week 12" },
  ],
  skip: [
    { name: "Custom validators", why: "Field rules and Literal cover most needs." },
    { name: "Nested models", why: "Your documents are flat for now." },
    { name: "Pydantic settings", why: "You'll read settings from the environment in lesson 28." },
  ],
  exercise: {
    kind: "code",
    title: "Create documents with rules",
    text: "Finish DocumentIn and DocumentOut. A title is 1 to 200 characters, amount_paise is 0 or more, and kind is invoice, receipt or statement. POST /documents should answer 201 with the new document's id, title, kind and amount_paise, and nothing else.",
    file: "main.py",
    packages: ["fastapi"],
    starter: `from typing import Literal
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()
DOCUMENTS = {}

class DocumentIn(BaseModel):
    title: str
    amount_paise: int
    kind: str

class DocumentOut(BaseModel):
    pass

@app.post("/documents")
def create_document(doc: DocumentIn):
    doc_id = len(DOCUMENTS) + 1
    DOCUMENTS[doc_id] = {"id": doc_id, "owner_email": "asha@example.com", **doc.model_dump()}
    return DOCUMENTS[doc_id]
`,
    answer: `from typing import Literal
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()
DOCUMENTS = {}

class DocumentIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    amount_paise: int = Field(ge=0)
    kind: Literal["invoice", "receipt", "statement"]

class DocumentOut(BaseModel):
    id: int
    title: str
    amount_paise: int
    kind: str

@app.post("/documents", status_code=201, response_model=DocumentOut)
def create_document(doc: DocumentIn):
    doc_id = len(DOCUMENTS) + 1
    DOCUMENTS[doc_id] = {"id": doc_id, "owner_email": "asha@example.com", **doc.model_dump()}
    return DOCUMENTS[doc_id]
`,
    hints: ["title: str = Field(min_length=1, max_length=200), and amount_paise: int = Field(ge=0).", "kind: Literal[\"invoice\", \"receipt\", \"statement\"]", "DocumentOut lists id, title, amount_paise and kind. Then add status_code=201, response_model=DocumentOut to the decorator."],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "A good document should get 201.", test: "client.post('/documents', json={'title': 'March invoice', 'amount_paise': 1250000, 'kind': 'invoice'}).status_code == 201" },
      { say: "The response should be exactly id, title, amount_paise and kind. owner_email must not be sent.", test: "sorted(client.post('/documents', json={'title': 'Receipt', 'amount_paise': 0, 'kind': 'receipt'}).json()) == ['amount_paise', 'id', 'kind', 'title']" },
      { say: "An empty title should get 422.", test: "client.post('/documents', json={'title': '', 'amount_paise': 1, 'kind': 'invoice'}).status_code == 422" },
      { say: "A title over 200 characters should get 422.", test: "client.post('/documents', json={'title': 'x' * 201, 'amount_paise': 1, 'kind': 'invoice'}).status_code == 422" },
      { say: "A negative amount should get 422.", test: "client.post('/documents', json={'title': 'A', 'amount_paise': -1, 'kind': 'invoice'}).status_code == 422" },
      { say: "A kind that isn't invoice, receipt or statement should get 422.", test: "client.post('/documents', json={'title': 'A', 'amount_paise': 1, 'kind': 'bill'}).status_code == 422" },
    ] }],
  },
  build: {
    title: "Create and replace documents in your API",
    text: "Your API can now take documents in, with the data checked before it's stored.",
    needsComputer: true,
    steps: "source .venv/bin/activate\nfastapi dev main.py",
    tasks: [
      "Add DocumentIn and DocumentOut models with Field rules",
      "Add POST /documents that answers 201 with the new document",
      "Add PUT /documents/{doc_id} that replaces a document",
      "Set response_model on every route, and keep one private field in storage that never appears in a response",
      "Try an empty title and a negative amount in /docs, then commit and push",
    ],
    proof: { label: "Paste the 422 response for an empty title", help: "Copy the JSON from /docs." },
  },
  check: [
    { ask: "Where should the rule \"title can't be empty\" live?", options: ["On the model, with Field(min_length=1)", "In each route", "In the database only"], right: 0, why: "Every route using the model gets it." },
    { ask: "What does response_model do with extra fields your function returns?", options: ["Leaves them out", "Sends them", "Raises 500"], right: 0, why: "It filters the output." },
  ],
  explain: "Why does your API have one model for what comes in and another for what goes out? Give an example of a field that's in one but not the other.",
  practice: [
    { ask: "What makes a model field optional?", options: ["A default value", "A capital letter", "Field(min_length=0)"], right: 0, why: "note: str = \"\" may be left out." },
    { ask: "kind: Literal[\"invoice\", \"receipt\"] gets \"bill\". What happens?", options: ["422", "It's stored as bill", "500"], right: 0, why: "Only the listed values pass." },
    { ask: "Which method checks a dictionary against a model outside FastAPI?", options: ["Model.model_validate(data)", "Model.check(data)", "json.loads(data)"], right: 0, why: "It raises ValidationError on bad data." },
  ],
};
