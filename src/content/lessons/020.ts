import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 20,
  title: "HTTP requests, responses, methods and status codes",
  skill: "HTTP and APIs",
  topics: [
    {
      short: "Request and response",
      head: "A request asks a server for something; the response answers with a status, headers and a body",
      concept: [
        "HTTP is how programs talk over the web. A client sends a request: a method such as GET, a path such as /documents/7, headers (extra details as name: value lines) and sometimes a body. The server sends back a response: a status code such as 200, headers, and a body, usually JSON.",
        "An API is a set of paths a server answers on, so other programs can use it. Your browser, a phone app and your own Python code all send the same kind of request.",
      ],
      why: "Every backend and every AI API you'll use speaks HTTP. When something breaks, you read the request and the response to find out which side is wrong.",
      whyCode: `GET /documents/7 HTTP/1.1
Host: api.example.com
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

{"id": 7, "title": "March invoice"}`,
      example: `import httpx

request = httpx.Request("GET", "https://api.example.com/documents/7", headers={"Accept": "application/json"})
print(request.method, request.url.path)
print(request.headers["Accept"])

response = httpx.Response(200, json={"id": 7, "title": "March invoice"})
print(response.status_code, response.headers["Content-Type"])
print(response.json()["title"])`,
      walk: [
        [[2], "httpx.Request builds a request without sending it, so you can look at its parts."],
        [[3, 4], "It prints GET /documents/7, then the Accept header: application/json."],
        [[6], "httpx.Response builds the reply a server would send: status 200 and a JSON body."],
        [[7, 8], "The status code and content type, then the title read from the JSON: March invoice."],
      ],
      realTitle: "what an AI API call is",
      real: "Calling an AI model is an HTTP POST. The body holds your prompt as JSON, a header holds your API key, and the response body holds the model's answer.",
      realCode: `import httpx

request = httpx.Request(
    "POST",
    "https://api.example.com/v1/messages",
    headers={"Authorization": "Bearer YOUR_KEY"},
    json={"prompt": "Summarise this invoice"},
)
print(request.method, request.headers["Content-Type"])
print(request.content.decode())`,
      realNote: "json= turns the dictionary into the body and sets Content-Type: application/json for you.",
      uses: ["Your browser loading a page", "Your API answering a phone app", "Your code calling an AI model"],
      slip: "You read the body without looking at the status code.",
      slipCode: `import httpx

response = httpx.Response(404, json={"detail": "Document not found"})
print(response.json()["title"])`,
      slipSee: "KeyError",
      slipFix: "a 404 body has no title, only detail. Check response.status_code first; the body's shape depends on it.",
      q: { ask: "Which part of a response tells you whether it worked?", options: ["The status code", "The Host header", "The path"], right: 0, why: "Read it before the body." },
      remember: "Request: method, path, headers, body. Response: status, headers, body.",
      link: { name: "MDN: an overview of HTTP", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview", time: "10 min: read only the sections on HTTP messages" },
      checks: {
        example: { prints: "GET /documents/7\napplication/json\n200 application/json\nMarch invoice" },
        real: { prints: 'POST application/json\n{"prompt":"Summarise this invoice"}' },
        slip: { error: "KeyError" },
      },
    },
    {
      short: "GET, POST, PUT and DELETE",
      head: "The method says what you want done: read, create, replace or remove",
      concept: [
        "GET reads and never changes anything. POST creates something new, with the details in the body. PUT replaces something that exists, with the whole new version in the body. DELETE removes it. PATCH changes only some fields; you'll meet it less.",
        "The path names the thing, and the method names the action. So /documents/7 with GET reads document 7, and the same path with DELETE removes it. Paths use nouns, not verbs: /documents, not /getDocuments.",
      ],
      why: "Clients, caches and other developers rely on these meanings. A GET that deletes data can be triggered by a link preview or a search engine.",
      whyCode: `GET /deleteDocument?id=7     # wrong: a link preview could delete it
DELETE /documents/7          # right`,
      example: `import httpx

calls = [
    httpx.Request("GET", "/documents"),
    httpx.Request("POST", "/documents", json={"title": "March invoice"}),
    httpx.Request("PUT", "/documents/7", json={"title": "March invoice, paid"}),
    httpx.Request("DELETE", "/documents/7"),
]
for call in calls:
    print(call.method, call.url.path, call.content.decode() or "-")`,
      walk: [
        [[3], "GET /documents lists documents. No body."],
        [[4], "POST creates one. The new document's details go in the body."],
        [[5], "PUT replaces document 7 with the version in the body."],
        [[6], "DELETE removes document 7. No body needed."],
        [[8, 9], "It prints each method, path and body, with - when there is none."],
      ],
      realTitle: "the API you'll build in weeks 5 to 10",
      real: "Your document API uses exactly these four. A phone app lists documents with GET, uploads one with POST, renames it with PUT and removes it with DELETE.",
      realCode: `routes = {
    ("GET", "/documents"): "list your documents",
    ("POST", "/documents"): "add a document",
    ("GET", "/documents/{id}"): "read one document",
    ("PUT", "/documents/{id}"): "replace one document",
    ("DELETE", "/documents/{id}"): "delete one document",
}
for (method, path), does in routes.items():
    print(f"{method:6} {path:16} {does}")`,
      realNote: "Two paths and four methods cover the whole thing. That's typical of a good API.",
      uses: ["A documents API", "An AI chat history API", "Any admin screen"],
      slip: "You put a verb in the path and use GET for everything.",
      slipCode: `import httpx

request = httpx.Request("GET", "/documents/7/delete")
print(request.method, "changes data:", request.method != "GET")`,
      slipSee: "GET changes data: False",
      slipFix: "the method says GET, which promises not to change anything, but the path deletes. Use DELETE /documents/7.",
      q: { ask: "Which method creates a new document?", options: ["POST", "GET", "DELETE"], right: 0, why: "POST sends the new document in the body." },
      remember: "GET reads, POST creates, PUT replaces, DELETE removes. Paths are nouns.",
      checks: {
        example: { prints: 'GET /documents -\nPOST /documents {"title":"March invoice"}\nPUT /documents/7 {"title":"March invoice, paid"}\nDELETE /documents/7 -' },
        real: { prints: "GET    /documents       list your documents\nPOST   /documents       add a document\nGET    /documents/{id}  read one document\nPUT    /documents/{id}  replace one document\nDELETE /documents/{id}  delete one document" },
        slip: { prints: "GET changes data: False" },
      },
    },
    {
      short: "Status codes",
      head: "The status code is a number that says how it went",
      concept: [
        "The first digit is the group. 2xx means it worked: 200 OK, 201 Created. 4xx means the request was wrong, so the client must change something: 400 Bad Request, 401 Unauthorized (not signed in), 403 Forbidden (signed in but not allowed), 404 Not Found, 422 (the data didn't pass the rules). 5xx means the server broke: 500 Internal Server Error.",
        "The group tells the client what to do next. Retrying a 4xx gives the same answer, so fix the request. Retrying a 5xx later may work.",
      ],
      why: "Returning 200 with an error message inside hides the failure. Clients, monitoring and tests all read the status code first.",
      whyCode: `HTTP/1.1 200 OK
{"error": "Document not found"}   # looks like it worked`,
      example: `from http import HTTPStatus

def group(code):
    if code < 300:
        return "worked"
    if code < 500:
        return "fix the request"
    return "server problem, try later"

for code in [200, 201, 401, 404, 500]:
    print(code, HTTPStatus(code).phrase, "-", group(code))`,
      walk: [
        [[0], "HTTPStatus knows the standard name of every code."],
        [[2, 3, 4], "Anything below 300 worked."],
        [[5, 6], "400 to 499: the client sent something wrong."],
        [[7], "500 and up: the server failed."],
        [[9, 10], "Prints each code, its name and what to do."],
      ],
      realTitle: "retrying only what's worth retrying",
      real: "An app that calls an AI API retries a 500 or 503 after a short wait. It never retries a 401: the key is wrong, and asking again won't fix it.",
      realCode: `def should_retry(code):
    return code >= 500 or code == 429

for code in [401, 429, 503]:
    print(code, "retry" if should_retry(code) else "don't retry")`,
      realNote: "429 Too Many Requests is the one 4xx worth retrying, after waiting.",
      uses: ["Deciding whether to retry", "Showing the right message to a user", "Writing API tests"],
      slip: "You mix up 401 and 403.",
      slipCode: `signed_in, owns_document = True, False
code = 401 if not owns_document else 200
print(code)`,
      slipSee: "401",
      slipFix: "the user is signed in, so 401 (not signed in) is wrong. Signed in but not allowed is 403.",
      q: { ask: "A user asks for a document that doesn't exist. Which code?", options: ["404", "500", "200"], right: 0, why: "Not Found." },
      remember: "2xx worked, 4xx fix the request, 5xx the server broke. 401 who are you, 403 not allowed.",
      checks: {
        example: { prints: "200 OK - worked\n201 Created - worked\n401 Unauthorized - fix the request\n404 Not Found - fix the request\n500 Internal Server Error - server problem, try later" },
        real: { prints: "401 don't retry\n429 retry\n503 retry" },
        slip: { prints: "401" },
      },
    },
  ],
  restText: "HTTP has many more headers and codes. These are the ones you'll use in almost every API you build or call.",
  later: [
    { name: "Calling an API from Python", why: "Sending real requests with timeouts.", when: "Lesson 21" },
    { name: "Building these routes with FastAPI", why: "Your own server answering requests.", when: "Lesson 22" },
    { name: "422 and validation errors", why: "What FastAPI sends when data breaks the rules.", when: "Lesson 24" },
  ],
  skip: [
    { name: "HTTP/2 and HTTP/3 details", why: "Libraries handle them for you." },
    { name: "Every status code", why: "About ten cover almost everything." },
    { name: "Caching headers", why: "Not needed until you tune performance." },
  ],
  exercise: {
    kind: "code",
    title: "Answer with the right status code",
    text: "Finish status(method, doc_id, signed_in). Not signed in gives 401. A missing document gives 404. POST gives 201. Anything else that works gives 200. Documents 1 and 2 exist.",
    file: "status.py",
    starter: `DOCUMENTS = {1: "March invoice", 2: "April receipt"}

def status(method, doc_id, signed_in):
    return 200

print(status("GET", 1, True))
print(status("GET", 9, True))
print(status("GET", 1, False))
print(status("POST", None, True))
`,
    answer: `DOCUMENTS = {1: "March invoice", 2: "April receipt"}

def status(method, doc_id, signed_in):
    if not signed_in:
        return 401
    if method == "POST":
        return 201
    if doc_id not in DOCUMENTS:
        return 404
    return 200

print(status("GET", 1, True))
print(status("GET", 9, True))
print(status("GET", 1, False))
print(status("POST", None, True))
`,
    hints: ["Check signed_in first: nobody should learn whether a document exists before signing in.", "POST creates something new, so it has no doc_id to look up. Return 201.", "doc_id not in DOCUMENTS gives 404."],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Signed out should give 401, even for a document that doesn't exist.", test: "status('GET', 1, False) == 401 and status('GET', 9, False) == 401" },
      { say: "A missing document should give 404.", test: "status('GET', 9, True) == 404 and status('DELETE', 5, True) == 404" },
      { say: "POST should give 201 Created.", test: "status('POST', None, True) == 201" },
      { say: "A document that exists should give 200.", test: "status('GET', 2, True) == 200 and status('PUT', 1, True) == 200" },
    ] }],
  },
  build: {
    title: "Start the document API project",
    text: "Weeks 5 to 10 build one project: an API that stores financial documents such as invoices and receipts. Today you set up its repository and write down its routes before any code.",
    needsComputer: true,
    steps: "mkdir doc-api\ncd doc-api\ngit init\npython3 -m venv .venv\nsource .venv/bin/activate\npip install \"fastapi[standard]\"\npip freeze > requirements.txt",
    tasks: [
      "Create the doc-api folder, a virtual environment and a .gitignore that leaves out .venv",
      "Install FastAPI and save requirements.txt",
      "Write a README with a table of the five routes: method, path and what each does",
      "Next to each route, write the status codes it can return",
      "Commit and push to a new GitHub repository",
    ],
    proof: { label: "Paste your routes table", help: "Method, path, and the status codes, one route per line." },
  },
  check: [
    { ask: "Which method replaces document 7 with a new version?", options: ["PUT /documents/7", "POST /documents/7/replace", "GET /documents/7"], right: 0, why: "PUT replaces; the path names the thing." },
    { ask: "A signed-in user opens someone else's document. Which code?", options: ["403", "401", "404 is the only option"], right: 0, why: "They're signed in but not allowed. Some APIs answer 404 so they don't reveal the document exists; you'll weigh that in lesson 37." },
  ],
  explain: "Describe the request and response when your phone app deletes document 7 and it works. Then say what changes if the user isn't signed in.",
  practice: [
    { ask: "What does a 5xx status mean?", options: ["The server failed", "The client sent bad data", "It worked"], right: 0, why: "Try again later may help." },
    { ask: "Which method should never change data?", options: ["GET", "POST", "DELETE"], right: 0, why: "Anything can send a GET, including link previews." },
    { ask: "What's 201?", options: ["Created", "Not found", "Unauthorized"], right: 0, why: "Returned after a POST creates something." },
  ],
};
