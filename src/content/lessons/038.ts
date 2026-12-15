import type { Lesson } from "@/lib/types";
import { AUTH_FILES } from "../jwt";

const main = `from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel
from auth import current_user

DOCUMENTS = {}
app = FastAPI()

class DocumentIn(BaseModel):
    title: str

def owned(doc_id: int, user_id: int) -> dict:
    doc = DOCUMENTS.get(doc_id)
    if doc is None or doc["owner"] != user_id:
        raise HTTPException(404, "Document not found")
    return doc

@app.post("/documents", status_code=201)
def create_document(body: DocumentIn, user_id: int = Depends(current_user)):
    doc_id = len(DOCUMENTS) + 1
    DOCUMENTS[doc_id] = {"id": doc_id, "owner": user_id, "title": body.title}
    return DOCUMENTS[doc_id]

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
`;

const leak = (from: string, to: string) => {
  if (!main.includes(from)) throw new Error(`lesson 38: ${from} isn't in main.py`);
  return { ...AUTH_FILES, "main.py": main.replace(from, to) };
};

const files = { ...AUTH_FILES, "main.py": main };

const fixtures = `import pytest
from fastapi.testclient import TestClient
from auth import make_token
from main import app

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def asha():
    return {"Authorization": "Bearer " + make_token(1)}

@pytest.fixture
def ravi():
    return {"Authorization": "Bearer " + make_token(2)}

@pytest.fixture
def ravis_doc(client, ravi):
    return client.post("/documents", json={"title": "Ravi: loan"}, headers=ravi).json()["id"]
`;

export const lesson: Lesson = {
  n: 38,
  title: "Testing that one user cannot read another user's data",
  skill: "Authorization",
  topics: [
    {
      short: "Create two test users",
      head: "Every access test needs two users: the owner and someone else",
      concept: [
        "To test an access rule you need data that belongs to one user, and a request from another. pytest fixtures set this up: a fixture is a function marked @pytest.fixture, and any test that names it as a parameter gets what it returns. Fixtures can use other fixtures.",
        "For this API, three fixtures cover it: client, a TestClient for the app; asha and ravi, the headers with a token for each user; and ravis_doc, which creates a document as Ravi and returns its id. The tokens come from make_token, so the tests don't need passwords.",
      ],
      why: "A test with one user can only prove that you can see your own data. Leaks only show up when a second user asks.",
      whyCode: `def test_wrong_user(client, asha, ravis_doc): ...`,
      example: fixtures,
      walk: [
        [[5, 6, 7], "A client for the app, made fresh for each test."],
        [[9, 10, 11], "Asha's headers, with a token for user 1."],
        [[13, 14, 15], "Ravi's, for user 2."],
        [[17, 18, 19], "A fixture using fixtures: Ravi creates a document, and the test gets its id."],
      ],
      realTitle: "sharing fixtures across test files",
      real: "Put fixtures in a file named conftest.py in the tests folder. pytest finds them there for every test file, without imports. Lesson 40 does this with a real test database.",
      realCode: `tests/
  conftest.py          # client, asha, ravi, ravis_doc
  test_documents.py    # uses them by name
  test_access.py       # uses them too`,
      realNote: "No import line is needed for fixtures in conftest.py.",
      uses: ["Access tests", "Any test needing data first", "Sharing setup between files"],
      slip: "You call a fixture like a function.",
      slipCode: `import pytest

@pytest.fixture
def asha():
    return {"Authorization": "Bearer abc"}

asha()`,
      slipSee: "Fixture \"asha\" called directly",
      slipFix: "pytest runs fixtures for you. Name it as a test's parameter instead: def test_something(asha):",
      q: { ask: "How does a test get a fixture's value?", options: ["By naming the fixture as a parameter", "By calling the fixture", "By importing it"], right: 0, why: "pytest matches parameter names to fixtures." },
      remember: "Fixtures for the client, one set of headers per user, and data owned by one of them.",
      checks: {
        slip: { error: "Fixture \"asha\" called directly" },
      },
    },
    {
      short: "Try each private endpoint as the wrong user",
      head: "For every route that takes an id, ask as the wrong user and expect 404",
      concept: [
        "List every route with an id in its path: GET, PUT, PATCH and DELETE /documents/{doc_id}, and any others such as /documents/{doc_id}/pay. For each, write a test where Asha uses Ravi's id, and assert she gets 404.",
        "For changes, also check that nothing changed: after Asha's DELETE fails, Ravi can still read his document. A route that answers 404 but deletes anyway is still a leak.",
      ],
      why: "Access bugs are easy to add: a new route copied from an old one, a query refactored. Tests that try the wrong user catch them before anyone else does.",
      whyCode: `assert client.get(f"/documents/{ravis_doc}", headers=asha).status_code == 404`,
      example: `${fixtures}

def test_owner_can_read(client, ravi, ravis_doc):
    assert client.get(f"/documents/{ravis_doc}", headers=ravi).status_code == 200

def test_other_user_cannot_read(client, asha, ravis_doc):
    assert client.get(f"/documents/{ravis_doc}", headers=asha).status_code == 404

def test_other_user_cannot_delete(client, asha, ravi, ravis_doc):
    assert client.delete(f"/documents/{ravis_doc}", headers=asha).status_code == 404
    assert client.get(f"/documents/{ravis_doc}", headers=ravi).status_code == 200`,
      walk: [
        [[22, 23], "First prove the owner can read it, so 404 below means something."],
        [[25, 26], "Asha asks for Ravi's document: 404."],
        [[28, 29, 30], "Asha's delete is refused, and Ravi still has his document."],
      ],
      realTitle: "one test for every route",
      real: "pytest.mark.parametrize runs one test once per value, so adding a route to the list adds a test.",
      realCode: `import pytest

ROUTES = [("get", "/documents/{id}"), ("delete", "/documents/{id}"), ("post", "/documents/{id}/pay")]

@pytest.mark.parametrize("method, path", ROUTES)
def test_wrong_user_gets_404(client, asha, ravis_doc, method, path):
    response = getattr(client, method)(path.format(id=ravis_doc), headers=asha)
    assert response.status_code == 404`,
      realNote: "pytest shows each run as its own test, such as test_wrong_user_gets_404[delete-/documents/{id}].",
      uses: ["Every route with an id", "Refactors", "Routes you add later"],
      slip: "You only check the status.",
      slipCode: `status_code, deleted = 404, True   # the route said 404, but deleted anyway

assert status_code == 404
print("test passed, but Ravi's document is gone:", deleted)`,
      slipSee: "test passed, but Ravi's document is gone: True",
      slipFix: "after a refused change, check as the owner that the data is unchanged.",
      q: { ask: "Asha's DELETE on Ravi's document returns 404. What else should the test check?", options: ["Ravi can still read it", "Asha's documents still exist", "Nothing"], right: 0, why: "404 must also mean nothing happened." },
      remember: "Every route with an id: try it as the wrong user, expect 404, then check nothing changed.",
      checks: {
        slip: { prints: "test passed, but Ravi's document is gone: True" },
      },
    },
    {
      short: "Cover lists and single items",
      head: "Lists and searches leak too; check what's in them, not just the status",
      concept: [
        "A list route returns 200 whoever calls it, so status codes don't help. Assert on the contents: Ravi's document id is not in Asha's list. Do the same for search, filters and anything that returns many rows.",
        "Also check counts and totals: an endpoint that returns \"documents: 12\" or a sum of amounts can leak how much another user has, even without showing their documents.",
      ],
      why: "List endpoints are where owner filters are most often forgotten, because the page still looks right with test data from one user.",
      whyCode: `assert ravis_doc not in [d["id"] for d in client.get("/documents", headers=asha).json()]`,
      example: `${fixtures}

def test_list_has_only_own_documents(client, asha, ravi, ravis_doc):
    mine = client.post("/documents", json={"title": "Asha: rent"}, headers=asha).json()["id"]
    ids = [d["id"] for d in client.get("/documents", headers=asha).json()]
    assert mine in ids
    assert ravis_doc not in ids`,
      walk: [
        [[23], "Asha has a document of her own too."],
        [[24], "The ids in her list."],
        [[25, 26], "Hers is there; Ravi's isn't."],
      ],
      realTitle: "checking every row, not one",
      real: "With more data, check that every row in the list belongs to the user. all() does it in one line.",
      realCode: `listed = [{"id": 1, "owner": 1}, {"id": 2, "owner": 1}, {"id": 5, "owner": 2}]
print(all(d["owner"] == 1 for d in listed))
print([d["id"] for d in listed if d["owner"] != 1])`,
      realNote: "The second line lists the ids that shouldn't be there, which makes a failure easy to read.",
      uses: ["Lists", "Search", "Dashboards and totals"],
      slip: "You only check that the list works.",
      slipCode: `listed = [{"id": 1, "owner": 1}, {"id": 5, "owner": 2}]
assert len(listed) > 0
print("passed, with document 5 from user 2 in the list")`,
      slipSee: "passed, with document 5 from user 2 in the list",
      slipFix: "a non-empty list proves nothing about whose rows are in it. Assert the other user's id isn't there.",
      q: { ask: "How do you test a list route for leaks?", options: ["Check the other user's id isn't in it", "Check it returns 200", "Check it isn't empty"], right: 0, why: "Lists always return 200." },
      remember: "For lists, searches and totals: assert on what's in them.",
      checks: {
        real: { prints: "False\n[5]" },
        slip: { prints: "passed, with document 5 from user 2 in the list" },
      },
    },
  ],
  restText: "These tests are worth more than most others in an API: they guard the thing users trust you with.",
  later: [
    { name: "The OWASP checklist", why: "Other ways APIs leak.", when: "Lesson 39" },
    { name: "A real test database", why: "These same tests against PostgreSQL.", when: "Lesson 40" },
  ],
  skip: [
    { name: "Security scanning tools", why: "Useful later; tests for your own rules come first." },
    { name: "Property-based testing", why: "Generating many random cases; plain tests cover this." },
    { name: "Test plugins", why: "On week 9's skip list." },
  ],
  exercise: {
    kind: "code",
    title: "Prove Asha can't reach Ravi's document",
    text: "main.py is the API from lesson 37. The fixtures and one test are written. Add tests that Asha can't read Ravi's document, can't see it in her list, and can't delete it, and that it still exists after her delete. Your tests must fail on versions of the API that leak.",
    file: "test_access.py",
    mode: "pytest",
    files,
    packages: ["fastapi"],
    broken: [
      { files: leak('if doc is None or doc["owner"] != user_id:', "if doc is None:"), say: "Your tests pass even when anyone can read or delete any document. Test GET and DELETE as Asha on Ravi's document." },
      { files: leak('return [d for d in DOCUMENTS.values() if d["owner"] == user_id]', "return list(DOCUMENTS.values())"), say: "Your tests pass even when the list shows everyone's documents. Check Ravi's id isn't in Asha's list." },
      { files: leak('    owned(doc_id, user_id)\n    del DOCUMENTS[doc_id]', '    DOCUMENTS.pop(doc_id, None)\n    owned(doc_id, user_id)'), say: "Your tests pass when Asha's delete answers 404 but deletes anyway. After her delete, check Ravi can still read his document." },
    ],
    starter: `${fixtures}

def test_owner_can_read(client, ravi, ravis_doc):
    assert client.get(f"/documents/{ravis_doc}", headers=ravi).status_code == 200

# Add tests: Asha can't read it, can't see it in her list, and can't delete it
`,
    answer: `${fixtures}

def test_owner_can_read(client, ravi, ravis_doc):
    assert client.get(f"/documents/{ravis_doc}", headers=ravi).status_code == 200

def test_other_user_cannot_read(client, asha, ravis_doc):
    assert client.get(f"/documents/{ravis_doc}", headers=asha).status_code == 404

def test_other_user_cannot_list(client, asha, ravis_doc):
    ids = [d["id"] for d in client.get("/documents", headers=asha).json()]
    assert ravis_doc not in ids

def test_other_user_cannot_delete(client, asha, ravi, ravis_doc):
    assert client.delete(f"/documents/{ravis_doc}", headers=asha).status_code == 404
    assert client.get(f"/documents/{ravis_doc}", headers=ravi).status_code == 200
`,
    hints: [
      "Reading: client.get(f\"/documents/{ravis_doc}\", headers=asha).status_code == 404",
      "Listing: collect the ids from client.get(\"/documents\", headers=asha).json() and assert ravis_doc not in them.",
      "Deleting: assert Asha's delete is 404, then that Ravi's GET is still 200.",
    ],
    runLabel: "Run tests",
  },
  build: {
    title: "Access tests for your document API",
    text: "Add the same tests to your project, for every route that reads, changes or lists documents.",
    needsComputer: true,
    steps: "pip install pytest httpx && pip freeze > requirements.txt\npytest -q",
    tasks: [
      "Put client, two users' headers and a document fixture in tests/conftest.py",
      "Write a wrong-user test for every route with a document id, using parametrize",
      "Write list and search tests that check the other user's documents aren't there",
      "Break one owner check on purpose, see a test fail, then put it back",
      "Commit and push",
    ],
    proof: { label: "Paste pytest's output", help: "The line with how many passed." },
  },
  check: [
    { ask: "Why does an access test need two users?", options: ["Leaks only show when someone else asks", "pytest needs two", "Tokens expire"], right: 0, why: "One user only sees their own data anyway." },
    { ask: "A list route returns 200 for Asha. Is that enough?", options: ["No, check Ravi's ids aren't in it", "Yes", "Only if it's not empty"], right: 0, why: "Check the contents." },
  ],
  explain: "Describe the tests you'd write to prove one user can't reach another's documents, and what each one would catch.",
  practice: [
    { ask: "Where do shared fixtures go?", options: ["conftest.py", "__init__.py", "main.py"], right: 0, why: "pytest finds them automatically." },
    { ask: "What should the wrong user's GET on a document return?", options: ["404", "403", "200"], right: 0, why: "As in lesson 37." },
    { ask: "What does pytest.mark.parametrize do?", options: ["Runs a test once per value", "Skips a test", "Makes a fixture"], right: 0, why: "One test, many cases." },
  ],
};
