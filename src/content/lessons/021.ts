import type { Lesson } from "@/lib/types";

const fake = `def server(request):
    return httpx.Response(200, json={"currency": "USD", "rate": 83.12})

client = httpx.Client(base_url="https://rates.example.com", transport=httpx.MockTransport(server), timeout=5)`;

export const lesson: Lesson = {
  n: 21,
  title: "Calling an API from Python with timeouts and errors",
  skill: "HTTP and APIs",
  topics: [
    {
      short: "Send a request with httpx",
      head: "httpx sends HTTP requests from Python and gives you the response",
      concept: [
        "httpx is a library for calling APIs. Make one httpx.Client, then call client.get, client.post, client.put or client.delete with a path. Each returns a response with .status_code, .headers and .json().",
        "base_url sets the start of every address, so later calls only name the path. Use the client inside with, so its connections are closed when you're done.",
      ],
      why: "Your apps will call AI models, payment providers and your own services. They all start with a request like this.",
      whyCode: `pip install httpx`,
      example: `import httpx

${fake}

response = client.get("/latest", params={"currency": "USD"})
print(response.status_code)
print(response.json()["rate"])`,
      walk: [
        [[2, 3], "A stand-in server so this runs here without the internet. On your computer you leave out transport= and call the real site."],
        [[5], "base_url plus /latest makes the full address. params adds ?currency=USD to it."],
        [[7], "The status: 200."],
        [[8], ".json() turns the body into a dictionary, so you can read rate: 83.12."],
      ],
      realTitle: "sending a document to an AI model",
      real: "To ask a model about an invoice, you POST JSON and read the answer from the response. The API key goes in a header, read from the environment rather than typed into the code.",
      realCode: `import httpx

def server(request):
    return httpx.Response(200, json={"summary": "Invoice for 12,500 rupees, due 31 March"})

with httpx.Client(base_url="https://ai.example.com", transport=httpx.MockTransport(server), timeout=30) as client:
    response = client.post("/v1/summarise", json={"text": "INVOICE #42 ..."}, headers={"Authorization": "Bearer KEY"})
    print(response.json()["summary"])`,
      realNote: "with closes the client's connections when the block ends.",
      uses: ["Calling an AI model", "Fetching exchange rates", "Testing your own API from a script"],
      slip: "You forget .json() and treat the response as a dictionary.",
      slipCode: `import httpx

${fake}

response = client.get("/latest")
print(response["rate"])`,
      slipSee: "TypeError",
      slipFix: "a response isn't a dictionary. Call response.json() first, then read [\"rate\"] from that.",
      q: { ask: "What turns a JSON response body into a Python dictionary?", options: ["response.json()", "response.status_code", "dict(response)"], right: 0, why: ".json() parses the body." },
      remember: "One Client with a base_url; get, post, put, delete; read .status_code then .json().",
      link: { name: "httpx quickstart", url: "https://www.python-httpx.org/quickstart/", time: "10 min: read up to JSON response content" },
      checks: {
        example: { prints: "200\n83.12" },
        real: { prints: "Invoice for 12,500 rupees, due 31 March" },
        slip: { error: "TypeError" },
      },
    },
    {
      short: "Always set a timeout",
      head: "A timeout stops your program waiting forever for a server that doesn't answer",
      concept: [
        "Servers sometimes hang. Without a limit, your code waits, and so does the user. timeout=5 tells httpx to give up after 5 seconds and raise httpx.TimeoutException, which you can catch.",
        "httpx's default is 5 seconds, but say it out loud anyway, because other libraries default to waiting forever and the right number depends on the call. AI models can take 30 seconds or more to answer, so they need a longer timeout than an exchange rate.",
      ],
      why: "One slow outside service can freeze every request in your API if each one waits without a limit.",
      whyCode: `response = requests.get(url)   # the older requests library waits forever by default`,
      example: `import httpx

def server(request):
    raise httpx.ReadTimeout("no answer", request=request)

client = httpx.Client(base_url="https://rates.example.com", transport=httpx.MockTransport(server), timeout=5)

try:
    rate = client.get("/latest").json()["rate"]
except httpx.TimeoutException:
    rate = None
    print("Rates service is slow. Showing the last saved rate.")
print(rate)`,
      walk: [
        [[2, 3], "This stand-in server acts like one that never answers in time."],
        [[5], "timeout=5: give up after 5 seconds."],
        [[8], "The request times out, so httpx raises an error and the rest of the line is skipped."],
        [[9, 10, 11], "TimeoutException is caught. The app decides what to do instead of hanging."],
        [[12], "It prints None."],
      ],
      realTitle: "retrying a slow AI call once",
      real: "AI APIs sometimes stall under load. A common fix: a generous timeout, then one retry, then a clear message. Never retry forever.",
      realCode: `import httpx

calls = []
def server(request):
    calls.append(1)
    if len(calls) == 1:
        raise httpx.ReadTimeout("slow", request=request)
    return httpx.Response(200, json={"answer": "Due 31 March"})

client = httpx.Client(base_url="https://ai.example.com", transport=httpx.MockTransport(server), timeout=30)
for attempt in range(2):
    try:
        print(client.post("/v1/ask", json={"q": "When is it due?"}).json()["answer"])
        break
    except httpx.TimeoutException:
        print("timed out, trying once more")`,
      realNote: "range(2) means at most two tries. The second one works here.",
      uses: ["Any call to an outside API", "Calls between your own services", "Webhooks you send to customers"],
      slip: "You catch the timeout but carry on as if you had data.",
      slipCode: `import httpx

def server(request):
    raise httpx.ReadTimeout("no answer", request=request)

client = httpx.Client(base_url="https://rates.example.com", transport=httpx.MockTransport(server), timeout=5)
try:
    response = client.get("/latest")
except httpx.TimeoutException:
    pass
print(response.json())`,
      slipSee: "NameError",
      slipFix: "response was never set because the request failed. Decide in the except block what the program should do without the data.",
      q: { ask: "What happens when a request takes longer than its timeout?", options: ["httpx raises TimeoutException", "It returns status 200", "It waits until the server answers"], right: 0, why: "Catch it and decide what to do." },
      remember: "Every outside call gets a timeout. Catch httpx.TimeoutException and choose what happens next.",
      checks: {
        example: { prints: "Rates service is slow. Showing the last saved rate.\nNone" },
        real: { prints: "timed out, trying once more\nDue 31 March" },
        slip: { error: "NameError" },
      },
    },
    {
      short: "Check the status first",
      head: "Check the status before you use the data",
      concept: [
        "A 404 or 500 response still has a body, so .json() may work and hand you an error message instead of data. Check first. response.raise_for_status() raises httpx.HTTPStatusError for any 4xx or 5xx, and does nothing for 2xx.",
        "The error has .response, so you can read the status code and the body to decide what to tell the user.",
      ],
      why: "Using an error body as if it were data gives confusing failures far from the real cause.",
      whyCode: `rate = client.get("/latest").json()["rate"]
# KeyError: 'rate'   (the body was {"detail": "Service down"})`,
      example: `import httpx

def server(request):
    return httpx.Response(503, json={"detail": "Service down"})

client = httpx.Client(base_url="https://rates.example.com", transport=httpx.MockTransport(server), timeout=5)

response = client.get("/latest")
try:
    response.raise_for_status()
    print(response.json()["rate"])
except httpx.HTTPStatusError as error:
    print("Failed with", error.response.status_code, error.response.json()["detail"])`,
      walk: [
        [[2, 3], "The stand-in server replies 503: it's down."],
        [[9], "raise_for_status sees a 5xx and raises HTTPStatusError, so the next line is skipped."],
        [[11, 12], "error.response is the response. It prints Failed with 503 Service down."],
      ],
      realTitle: "handling each failure differently",
      real: "A wrong key (401) needs a person to fix the setting. Too many requests (429) means wait and retry. A 5xx means try later. Reading the code lets the app react correctly.",
      realCode: `import httpx

def explain(code):
    if code == 401:
        return "The API key is wrong. Check the setting."
    if code == 429:
        return "Too many requests. Waiting before trying again."
    return "The service failed. Try again later."

for code in [401, 429, 502]:
    response = httpx.Response(code, request=httpx.Request("GET", "https://ai.example.com"))
    try:
        response.raise_for_status()
    except httpx.HTTPStatusError as error:
        print(explain(error.response.status_code))`,
      realNote: "raise_for_status needs to know the request, so these hand-built responses get one.",
      uses: ["Calling a payment API", "Calling an AI API", "Checking your own API in a script"],
      slip: "You call .json() before checking the status.",
      slipCode: `import httpx

def server(request):
    return httpx.Response(503, json={"detail": "Service down"})

client = httpx.Client(base_url="https://rates.example.com", transport=httpx.MockTransport(server), timeout=5)
print(client.get("/latest").json()["rate"])`,
      slipSee: "KeyError: 'rate'",
      slipFix: "the 503 body has detail, not rate. Call raise_for_status() first so the real problem shows.",
      q: { ask: "What does raise_for_status() do with a 200?", options: ["Nothing", "Raises an error", "Retries"], right: 0, why: "It only raises for 4xx and 5xx." },
      remember: "raise_for_status() before .json(). Catch HTTPStatusError and read error.response.status_code.",
      checks: {
        example: { prints: "Failed with 503 Service down" },
        real: { prints: "The API key is wrong. Check the setting.\nToo many requests. Waiting before trying again.\nThe service failed. Try again later." },
        slip: { error: "KeyError: 'rate'" },
      },
    },
  ],
  restText: "You now know the three things that go wrong when calling APIs: no answer, an error answer, and the wrong shape of data.",
  later: [
    { name: "Building your own API", why: "The other side of these requests.", when: "Lesson 22" },
    { name: "Calling AI models", why: "The same pattern with longer timeouts.", when: "Week 11" },
  ],
  skip: [
    { name: "Async httpx", why: "Useful for many calls at once; one at a time is enough now." },
    { name: "The requests library", why: "httpx does the same and also supports async." },
    { name: "Retry libraries", why: "A small loop is clearer while you learn." },
  ],
  exercise: {
    kind: "code",
    title: "Get the exchange rate safely",
    text: "Finish get_rate(client). Return the rate as a number when it works. Return None when the request times out or the status is 4xx or 5xx. The checks use three stand-in servers: one that works, one that's down and one that never answers.",
    file: "rates.py",
    packages: ["httpx"],
    files: { "servers.py": `import httpx

def working(request):
    return httpx.Response(200, json={"currency": "USD", "rate": 83.12})

def down(request):
    return httpx.Response(503, json={"detail": "Service down"})

def slow(request):
    raise httpx.ReadTimeout("no answer", request=request)

def client(server):
    return httpx.Client(base_url="https://rates.example.com", transport=httpx.MockTransport(server), timeout=5)
` },
    starter: `import httpx
import servers

def get_rate(client):
    return client.get("/latest").json()["rate"]

print(get_rate(servers.client(servers.working)))
`,
    answer: `import httpx
import servers

def get_rate(client):
    try:
        response = client.get("/latest")
        response.raise_for_status()
    except (httpx.TimeoutException, httpx.HTTPStatusError):
        return None
    return response.json()["rate"]

print(get_rate(servers.client(servers.working)))
print(get_rate(servers.client(servers.down)))
print(get_rate(servers.client(servers.slow)))
`,
    hints: ["Wrap the request in try:.", "Call response.raise_for_status() before .json().", "except (httpx.TimeoutException, httpx.HTTPStatusError): return None"],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "With the working server, return 83.12.", test: "get_rate(servers.client(servers.working)) == 83.12" },
      { say: "When the server replies 503, return None instead of crashing.", test: "get_rate(servers.client(servers.down)) is None" },
      { say: "When the request times out, return None.", test: "get_rate(servers.client(servers.slow)) is None" },
      { say: "Catch the two httpx errors by name, not every exception.", test: "'except:' not in code and 'except Exception' not in code" },
    ] }],
  },
  build: {
    title: "Call a real public API",
    text: "Before building your own API, call someone else's with everything from this lesson.",
    needsComputer: true,
    steps: "source .venv/bin/activate\npip install httpx\npip freeze > requirements.txt\npython scripts/rate.py",
    tasks: [
      "In doc-api, create scripts/rate.py that gets a currency rate from a free public API, such as frankfurter.app",
      "Set timeout=5 and call raise_for_status() before reading the data",
      "Print a clear message when the request times out or fails",
      "Turn off your Wi-Fi and run it again to see your message",
      "Commit and push",
    ],
    proof: { label: "Paste what it printed with Wi-Fi off", help: "One line is enough." },
  },
  check: [
    { ask: "Why give every request a timeout?", options: ["So a hanging server can't freeze your program", "To make requests faster", "httpx requires it"], right: 0, why: "Without one you can wait forever." },
    { ask: "You get a 503 and call .json()[\"rate\"]. What happens?", options: ["KeyError, because the body holds an error", "You get the rate", "httpx retries"], right: 0, why: "Check the status first." },
  ],
  explain: "Your app calls an exchange rate API. Walk through what your code does when it works, when the API is down and when it doesn't answer.",
  practice: [
    { ask: "Which exception means the server didn't answer in time?", options: ["httpx.TimeoutException", "httpx.HTTPStatusError", "KeyError"], right: 0, why: "Raised when the timeout runs out." },
    { ask: "What does base_url do?", options: ["Sets the start of every address for that client", "Sets the timeout", "Adds a header"], right: 0, why: "Later calls only name the path." },
    { ask: "Which status code is worth retrying after a wait?", options: ["429", "401", "404"], right: 0, why: "Too Many Requests clears up with time." },
  ],
};
