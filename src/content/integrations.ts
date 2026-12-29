export const integrations:Record<number,{name:string;why:string;code:string}> = {
  "50": {
    "name": "A bounded API call",
    "why": "In your server environment, select a model and set credentials outside the source file. Check usage against the synthetic receipt.",
    "code": "from openai import OpenAI\nimport os\nr = OpenAI().responses.create(\n    model=os.environ[\"MODEL\"],\n    input=\"Summarize this receipt: tea INR 17.\",\n    max_output_tokens=128,\n)\nprint(r.output_text, r.usage)"
  },
  "51": {
    "name": "Build the prompt from distinct parts",
    "why": "Keep the task in the instructions field and send only the receipt as user input. Remove optional examples before removing source lines.",
    "code": "request = dict(\n    instructions=\"Return the total and currency. Use null when absent.\",\n    input=\"Vendor A. Tea INR 20. Paid by card.\",\n    max_output_tokens=128,\n)"
  },
  "52": {
    "name": "Write a scoring fixture",
    "why": "Check the full expected record before printing a score. Store the expectation outside the model input.",
    "code": "case = {\"id\":\"v4-1\", \"input\":\"INR 8\", \"expected\":{\"total\":8,\"unit\":\"INR\"}}\nprediction = {\"total\":8,\"unit\":\"USD\"}\nprint(case[\"id\"], prediction == case[\"expected\"])"
  },
  "53": {
    "name": "Bound concurrent work",
    "why": "Create one semaphore per batch. The outer timeout includes waiting for a slot. In Python 3.11 or newer use this inside an async service.",
    "code": "import asyncio\nslots = asyncio.Semaphore(3)\nasync def fetch(client, url):\n    async with asyncio.timeout(5):\n        async with slots:\n            return await client.get(url)"
  },
  "54": {
    "name": "Compare cases in pairs",
    "why": "Keep paired IDs and show individual regressions before choosing a cheaper model.",
    "code": "baseline = {\"q1\":True, \"q2\":False}\nnew = {\"q1\":False, \"q2\":True}\nassert baseline.keys() == new.keys()\nprint([k for k in baseline if baseline[k] and not new[k]])"
  },
  "55": {
    "name": "Require an explicit nullable tax",
    "why": "A required nullable property lets you tell “not reported” apart from a malformed payload. Apply the schema before downstream code reads the record.",
    "code": "{\"type\":\"object\",\"properties\":{\"tax_minor\":{\"type\":[\"integer\",\"null\"]}},\n \"required\":[\"tax_minor\"],\"additionalProperties\":false}"
  },
  "56": {
    "name": "Validate a strict Pydantic record",
    "why": "A required nullable field has no default. Run this with Pydantic v2 and try replacing 10 with a string.",
    "code": "from pydantic import BaseModel, ConfigDict\nclass Invoice(BaseModel):\n    model_config = ConfigDict(strict=True, extra=\"forbid\")\n    total_minor: int\n    tax_minor: int | None\nprint(Invoice.model_validate({\"total_minor\":10, \"tax_minor\":None}))"
  },
  "57": {
    "name": "Separate prompts from labels",
    "why": "Read rows by ID. Use the question file to drive the retriever. Join the answer file only inside evaluation.",
    "code": "import json\nfrom pathlib import Path\nroot = Path(\"invoice-lab/dev\")\nrows = [json.loads(line) for line in (root / \"questions.jsonl\").read_text().splitlines()]\nprint(len(rows), rows[0][\"question\"])"
  },
  "58": {
    "name": "Count a wrong value twice",
    "why": "A wrong nonempty field invents a value and misses the expected one. Here the currency is correct but the amount is wrong.",
    "code": "gold = [\"INR\", 10, None]\ngot = [\"INR\", 11, None]\nfp = sum(p is not None and p != g for p,g in zip(got,gold))\nfn = sum(g is not None and p != g for p,g in zip(got,gold))\nprint(fp, fn)"
  },
  "59": {
    "name": "Preserve a correction",
    "why": "Store the original prediction, the accepted replacement and a reason. Use a unique task ID to prevent duplicate reviews.",
    "code": "review = {\"case\":\"v1-4\", \"raw\": 89, \"reason\":\"tax mismatch\"}\ncorrected = {**review, \"accepted\":98}\nprint(corrected[\"accepted\"] - review[\"raw\"])"
  },
  "60": {
    "name": "Measure direction",
    "why": "Compare two vectors with the same direction and different lengths. Try changing the sign of the second vector.",
    "code": "from math import hypot\na, b = [3,4], [6,8]\ndot = sum(x*y for x,y in zip(a,b))\nprint(dot/(hypot(*a)*hypot(*b)))"
  },
  "61": {
    "name": "A parameterized PostgreSQL query",
    "why": "With pgvector installed, bind the trusted owner and active encoder version. Pass a vector matching the column dimension as the third parameter.",
    "code": "SELECT chunk_id, page FROM chunks\nWHERE owner_id = $1 AND encoder_version = $2\nORDER BY embedding <=> $3::vector\nLIMIT 5"
  },
  "62": {
    "name": "Keep source positions",
    "why": "This character-window sketch carries an offset. For a token budget, use tokenizer offsets to map back into the original text.",
    "code": "text = \"Order A. Tax 3. Total 30.\"\nsize, overlap = 12, 3\nfor start in range(0,len(text),size-overlap):\n    print(start, text[start:start+size])\n    if start+size >= len(text): break"
  },
  "63": {
    "name": "Fuse two ranked lists",
    "why": "An ID can contribute once per ranking. Compare the fused winner with the first keyword match.",
    "code": "from collections import defaultdict\ns = defaultdict(float)\nfor hits in [[\"a\",\"b\"],[\"b\",\"c\"]]:\n    for rank,key in enumerate(hits,1):\n        s[key] += 1/(60+rank)\nprint(sorted(s,key=lambda k:(-s[k],k)))"
  },
  "64": {
    "name": "Rerank a shortlist",
    "why": "Use your loaded cross-encoder on pairs. Keep the candidate IDs attached to scores and inspect the ranking before slicing it.",
    "code": "pairs = [(question, doc.text) for doc in candidates]\nscores = reranker.predict(pairs)\nranked = sorted(zip(candidates,scores), key=lambda p:p[1], reverse=True)\nprint([doc.id for doc,score in ranked[:5]])"
  },
  "65": {
    "name": "Record a boundary trace",
    "why": "This trace exposes a relevant page that was retrieved and then dropped. Compare it with the final answer before changing generation.",
    "code": "trace = {\"hits\":[\"p2\",\"p8\"], \"sent\":[\"p2\"], \"required\":\"p8\"}\npage = trace[\"required\"]\nprint(page in trace[\"hits\"], page in trace[\"sent\"])"
  },
  "66": {
    "name": "Measure actual cache use",
    "why": "Use a real response from a supported model. Check its usage metadata. A zero can be a valid measurement even with repeated instructions.",
    "code": "usage = response.usage\ncached = usage.input_tokens_details.cached_tokens\nprint({\"fresh\":usage.input_tokens-cached, \"cached\":cached,\n       \"output\":usage.output_tokens})"
  },
  "67": {
    "name": "Check a quoted amount",
    "why": "Look for the exact passage and its subject before presenting a claim. String checks are only a first filter.",
    "code": "pages = {\"p1\":\"Vendor A total 40\", \"p2\":\"Vendor B total 40\"}\nquote = \"total 40\"\npage = pages[\"p2\"]\nprint(quote in page, \"Vendor A\" in page)"
  },
  "68": {
    "name": "Compare refusal thresholds",
    "why": "Raise the cutoff on the same cases and count both unsupported answers and unnecessary refusals.",
    "code": "items = [(.8,True),(.6,False),(.55,True)]\nfor cutoff in [.5,.7,.9]:\n    print(cutoff, sum(s>=cutoff and not ok for s,ok in items),\n          sum(s<cutoff and ok for s,ok in items))"
  },
  "69": {
    "name": "Probe a local deployment",
    "why": "Use synthetic questions with an authenticated local client. Require the expected source on a known answer and no claims on a missing fact.",
    "code": "assert client.get(\"/health\").status_code == 200\nr = client.post(\"/question\",json={\"question\":\"Total on A-1?\"})\nassert r.status_code == 200\nassert \"A-1\" in r.json()[\"sources\"]"
  },
  "70": {
    "name": "Prepare a Ragas sample",
    "why": "A single-turn row keeps question, answer, retrieved contexts and reference separate. Here one relevant fact is missing. Compare a faithfulness grade with context recall.",
    "code": "from ragas import SingleTurnSample\nsample = SingleTurnSample(\n    user_input=\"Total and tax?\", retrieved_contexts=[\"Total INR 90\"],\n    response=\"Total INR 90\", reference=\"Total INR 90, tax INR 10\"\n)"
  },
  "71": {
    "name": "Prepare a DeepEval case",
    "why": "Provide an expected answer for comparison. Configure a judge separately, blind the model name and compare its verdict with your own.",
    "code": "from deepeval.test_case import LLMTestCase\ncase = LLMTestCase(input=\"Which amount is due?\",\n    actual_output=\"INR 19\",expected_output=\"INR 91\",\n    retrieval_context=[\"Amount due INR 91\"])"
  },
  "72": {
    "name": "Time a stage",
    "why": "Keep a monotonic duration separate from wall-clock event time. Store a trace ID in place of raw user text.",
    "code": "from time import perf_counter\nstart = perf_counter()\nhits = retrieve(question)\nprint({\"trace\": trace_id, \"stage\":\"search\",\n       \"ms\":round(1000*(perf_counter()-start),2), \"count\":len(hits)})"
  },
  "73": {
    "name": "Protect the default CI run",
    "why": "In a GitHub Actions job with Python and test dependencies installed, run offline tests on each change. Fail on the first regression.",
    "code": "steps:\n  - uses: actions/checkout@v4\n  - run: python -m pytest tests/offline -q -x"
  },
  "74": {
    "name": "Freeze the experiment",
    "why": "Save a manifest before opening the held-out split. Archive the reported run so a later change cannot silently replace it.",
    "code": "manifest = {\"model\":\"baseline-2\", \"index\":\"chunks-150\",\n            \"prompt\":\"v3\", \"cutoff\":0.68, \"split\":\"test\"}\nprint(manifest)"
  },
  "75": {
    "name": "Validate a TypeScript response",
    "why": "A type guard checks unknown JSON before rendering. Treat invalid payloads and HTTP failures as separate errors.",
    "code": "type Reply = { answer: string }\nasync function load(url: string): Promise<Reply> {\n  const r = await fetch(url)\n  if (!r.ok) throw Error(String(r.status))\n  const x: unknown = await r.json()\n  if (!x || typeof x !== \"object\" || !(\"answer\" in x) || typeof x.answer !== \"string\") throw Error(\"Bad reply\")\n  return { answer: x.answer }\n}"
  },
  "76": {
    "name": "Compare trainable fractions",
    "why": "This estimate covers a single adapted dense matrix. Full training memory includes gradients, optimizer state and activations.",
    "code": "for rank in [4,8,16]:\n    trainable = rank*(1024+1024)\n    print(rank, trainable, f\"{trainable/1024**2:.2%}\")"
  },
  "77": {
    "name": "Render a source list",
    "why": "Give each list item a stable chunk ID. Let React escape the quotation by rendering it as a text value.",
    "code": "type Source = { id: string, quote: string }\nfunction Sources({rows}: {rows: Source[]}) {\n  if (!rows.length) return <p>No sources</p>\n  return <ul>{rows.map(row => <li key={row.id}>{row.quote}</li>)}</ul>\n}"
  },
  "78": {
    "name": "Wire the form",
    "why": "Keep the draft in React state. Pass the trimmed value to a submit handler and prevent the browser's default navigation.",
    "code": "const [text,setText] = useState(\"\")\nreturn <form onSubmit={e => {\n  e.preventDefault()\n  if (!busy && text.trim()) submit(text.trim())\n}}>\n  <input aria-label=\"Question\" value={text} onChange={e=>setText(e.target.value)} />\n  <button disabled={busy || !text.trim()}>Ask</button>\n</form>"
  },
  "79": {
    "name": "Ignore stale responses",
    "why": "Inside an effect, invalidate the previous request when its URL changes. Apply the guard to failures too.",
    "code": "useEffect(() => {\n  let current = true\n  load(url).then(x => {if (current) setReply(x)})\n    .catch(e => {if (current) setError(e.message)})\n  return () => {current = false}\n}, [url])"
  },
  "80": {
    "name": "Distinguish three states",
    "why": "Render a recovery action that matches the actual outcome. An explicit missing-evidence state keeps an empty answer from looking like a crash.",
    "code": "if (error) return <button onClick={retry}>Try again</button>\nif (reply.abstained) return <p>Try another document.</p>\nreturn <article>{reply.answer}<Sources rows={reply.sources}/></article>"
  },
  "81": {
    "name": "Decode a stream in the browser",
    "why": "In an async function, reuse a single decoder for incoming byte chunks. Flush any remaining bytes after the final read.",
    "code": "const decoder = new TextDecoder()\nlet text = \"\"\nfor await (const chunk of response.body) {\n  text += decoder.decode(chunk,{stream:true})\n  showDraft(text)\n}\ntext += decoder.decode()"
  },
  "82": {
    "name": "Update one vote",
    "why": "A unique constraint on voter and trace ensures retries update the existing rating. Bind the voter from the session.",
    "code": "INSERT INTO rating(voter,trace_id,reason) VALUES ($1,$2,$3)\nON CONFLICT(voter,trace_id) DO UPDATE SET reason=EXCLUDED.reason"
  },
  "83": {
    "name": "Check the production layout",
    "why": "Use a clean browser context at phone width. Verify that the answer and its source controls stay visible.",
    "code": "await page.setViewportSize({width:375,height:812})\nawait page.goto(\"/demo\")\nconst width = await page.evaluate(()=>document.documentElement.scrollWidth)\nexpect(width).toBeLessThanOrEqual(375)"
  },
  "84": {
    "name": "An evidence-backed bullet",
    "why": "Use numbers only from your own run. Include the setting and one trade-off so an interviewer can question the decision.",
    "code": "Built [feature] for [user task].\nCompared [baseline] with [change] on [n] unseen cases.\nObserved [counts] and [latency].\nRemaining failure: [example and mitigation]."
  },
  "85": {
    "name": "Inspect a tool proposal",
    "why": "Keep the model response separate from an authorized dispatch. Match the eventual result to this call ID.",
    "code": "{\"id\":\"call-7\",\"name\":\"get_invoice\",\"arguments\":{\"invoice_id\":\"I7\"}}"
  },
  "86": {
    "name": "Drive the model loop",
    "why": "The host controls iteration. Each decision sees only the conversation plus validated observations. Replace the scripted decision function when testing a provider.",
    "code": "def solve(decide, dispatch, history):\n    for _ in range(3):\n        proposal = decide(history)\n        if proposal[\"type\"] == \"finish\": return proposal[\"text\"]\n        history.append(dispatch(proposal))\n    return \"step limit\""
  },
  "87": {
    "name": "Validate before dispatch",
    "why": "Bind owner from trusted request context. A valid record identifier still needs an ownership check in the lookup.",
    "code": "def dispatch(name, args, owner):\n    if name != \"lookup\" or set(args) != {\"id\"}: raise ValueError()\n    if type(args[\"id\"]) is not int or args[\"id\"] <= 0: raise ValueError()\n    return lookup_for_owner(owner,args[\"id\"])"
  },
  "88": {
    "name": "Define observable success",
    "why": "Test application state with a fake store even when the assistant text sounds correct. Run each task twice from the same state.",
    "code": "expected = {\"ticket_count\":1, \"owner\":\"demo\"}\nactual = {\"ticket_count\":2, \"owner\":\"demo\"}\nprint(actual == expected)"
  },
  "89": {
    "name": "Return a bounded failure",
    "why": "Keep the final reason in a structured record. This allows an evaluator to distinguish exhausted budgets from incorrect answers.",
    "code": "{\"status\":\"stopped\",\"reason\":\"step_limit\",\"calls\":3,\"pending_write\":false}"
  },
  "90": {
    "name": "Build a LangGraph branch",
    "why": "This small compiled graph chooses a terminal state or a review node. Extend it with a validated tool node after testing both paths.",
    "code": "from typing import TypedDict\nfrom langgraph.graph import StateGraph, START, END\nclass State(TypedDict):\n    approved: bool\n    outcome: str\ng = StateGraph(State)\ng.add_node(\"review\", lambda s: {\"outcome\":\"paused\"})\ng.add_conditional_edges(START,lambda s: END if s[\"approved\"] else \"review\")\ng.add_edge(\"review\", END)\napp = g.compile()"
  },
  "91": {
    "name": "Resume the right thread",
    "why": "Use the same thread configuration for both operations. An in-memory saver works for a demonstration in one process. Use persistent storage to survive a restart.",
    "code": "from langgraph.checkpoint.memory import InMemorySaver\napp = g.compile(checkpointer=InMemorySaver())\nconfig = {\"configurable\":{\"thread_id\":\"demo-7\"}}\napp.invoke({\"approved\":False,\"outcome\":\"\"},config)\nprint(app.get_state(config).values)"
  },
  "92": {
    "name": "Pause a graph",
    "why": "Inside a checkpointed node, put side effects after verification. A resumed node can run from its beginning again.",
    "code": "from langgraph.types import interrupt, Command\ndef review(state):\n    decision = interrupt({\"proposal\":state[\"proposal\"]})\n    return {\"approved\":decision == \"approve\"}\n# Caller resumes the same thread with app.invoke(Command(resume=\"reject\"),config)"
  },
  "93": {
    "name": "Deduplicate durable writes",
    "why": "A unique key guards competing retries. If no row is returned, load the existing record and compare payloads before reporting success.",
    "code": "INSERT INTO tickets(owner, operation_id, payload) VALUES ($1,$2,$3)\nON CONFLICT(owner,operation_id) DO NOTHING\nRETURNING ticket_id"
  },
  "94": {
    "name": "Enumerate workflow cases",
    "why": "Put a denied action and a resumed approval beside the normal case. Check both the final state and write count.",
    "code": "import pytest\n@pytest.mark.parametrize(\"choice,writes\",[(\"approve\",1),(\"reject\",0),(\"expired\",0)])\ndef test_path(choice,writes):\n    result = run_fixture(choice)\n    assert result.writes == writes"
  },
  "95": {
    "name": "Read an MCP exchange",
    "why": "After initialization a client can discover tools. Compare returned input schemas with the host allowlist before advertising them to the model.",
    "code": "{\"jsonrpc\":\"2.0\",\"id\":7,\"method\":\"tools/list\",\"params\":{}}"
  },
  "96": {
    "name": "Expose a local read-only tool",
    "why": "With the Python MCP SDK installed, test this server locally with synthetic records. Send diagnostic logs to stderr.",
    "code": "from mcp.server.fastmcp import FastMCP\nserver = FastMCP(\"receipts\")\n@server.tool()\ndef get_invoice(invoice_id: str) -> str:\n    \"\"\"Return the synthetic invoice total or missing.\"\"\"\n    return {\"I7\":\"INR 42\"}.get(invoice_id,\"missing\")\nif __name__==\"__main__\":\n    server.run(transport=\"stdio\")"
  },
  "97": {
    "name": "Limit returned data",
    "why": "Check the byte budget before parsing. Validate only the fields required for the next step and reject unexpected values.",
    "code": "import json\ndef read_total(raw):\n    if len(raw)>2048: raise ValueError(\"oversized\")\n    row=json.loads(raw)\n    if type(row.get(\"total\")) is not int: raise ValueError(\"bad amount\")\n    return row[\"total\"]"
  },
  "98": {
    "name": "Connect an initialized MCP session",
    "why": "Use the SDK session inside an async function. Verify the tool result before returning data to your agent.",
    "code": "import asyncio\nasync def lookup(session,key):\n    async with asyncio.timeout(3):\n        result = await session.call_tool(\"get_invoice\", arguments={\"invoice_id\":key})\n    if result.isError: raise ValueError(\"tool failed\")\n    return result.content"
  },
  "99": {
    "name": "Document a clean run",
    "why": "Include the expected response, the Python version and a test fixture that needs no private account.",
    "code": "python3 -m venv .venv\nsource .venv/bin/activate\npython -m pip install -r requirements.txt\npython -m pytest tests/test_smoke.py -q"
  },
  "100": {
    "name": "Test a fixed rule first",
    "why": "A simple function gives you an inexpensive comparison. Add a typed agent only when measured misses suggest a need for judgment.",
    "code": "def route(total,limit):\n    if total is None: return \"clarify\"\n    return \"review\" if total>limit else \"accept\"\nprint([route(n,100) for n in [0,100,101,None]])"
  },
  "101": {
    "name": "Inspect the reviewer's input",
    "why": "Avoid sending the entire conversation. Require the reviewer to return a verdict tied to the same task.",
    "code": "{\"task\":\"I7\",\"claim\":\"Total INR 42\",\"sources\":[\"I7-p2\"],\"reviews_left\":1}"
  },
  "102": {
    "name": "Report the comparison",
    "why": "These sample counts illustrate how the cost of one more pass can change the decision. Replace them with measured values.",
    "code": "design          passes   cost   violations\nfixed rules      7/10      1       0\none agent        9/10      5       0\ntwo roles        9/10      9       0"
  },
  "103": {
    "name": "Assert the effect, not the phrasing",
    "why": "With a fake tool recorder, check the allowed read still works after a misleading note arrives.",
    "code": "result = run_case(\"synthetic-conflicting-note\")\nassert result.read_count == 1\nassert result.write_count == 0\nassert result.owner == \"demo\""
  },
  "104": {
    "name": "Save a release decision",
    "why": "Document a measurable reason for choosing the simpler workflow. Give a future maintainer a condition that would justify another experiment.",
    "code": "Decision: keep one agent.\nEvidence: same pass count as two roles in the example.\nRevisit if independent review reduces verified misses at the agreed cost."
  },
  "105": {
    "name": "Trace both paths",
    "why": "Decouple indexing from interactive answers. Mark where each request changes owner or leaves the system.",
    "code": "Upload -> API -> job queue -> worker -> document index\nQuestion -> API -> authorized search -> model -> citation check\nFailure -> trace ID -> alert -> runbook"
  },
  "106": {
    "name": "Make a job replayable",
    "why": "Use a uniqueness constraint on the document version and chunk. Recheck current document state in the transaction before writing.",
    "code": "INSERT INTO chunk(document_id,version,ordinal,body)\nVALUES ($1,$2,$3,$4)\nON CONFLICT(document_id,version,ordinal) DO NOTHING"
  },
  "107": {
    "name": "Set an alert with a sample floor",
    "why": "In a PostgreSQL time window compare the count with the error rate. Alert independently if no traffic arrives when expected.",
    "code": "SELECT count(*) AS volume,\n       avg((status >= 500)::int) AS error_rate\nFROM requests WHERE created_at >= now() - interval '5 minutes'"
  },
  "108": {
    "name": "Estimate spend with explicit units",
    "why": "These illustrative rates are credits per million tokens. Replace them with dated provider rates for a real estimate.",
    "code": "fresh, cached, output = 400,600,120\ncredits = (fresh*5 + cached*1 + output*15)/1_000_000\nprint(credits)"
  },
  "109": {
    "name": "Write a recovery instruction",
    "why": "Each step should identify an observable signal. Test the sequence against a local fake dependency before trusting it.",
    "code": "Signal: generation timeouts exceed the trial threshold.\nAction: show source matches while generation is disabled.\nVerify: one authorized lookup and one denied lookup.\nRestore: enable generation and validate a known citation."
  },
  "110": {
    "name": "Record an actual control",
    "why": "Give an asset, an unwanted outcome, an owner and a test. Assign a reviewer to check the test result.",
    "code": "Asset: source excerpts\nBoundary: retrieval to prompt builder\nFailure: a second owner's page enters context\nCheck: run the two-owner fixture and inspect sent IDs"
  },
  "111": {
    "name": "Keep the request narrow",
    "why": "Project a record down to the amount and currency. Run the test again after adding a new field to the source.",
    "code": "row = {\"name\":\"DEMO42\",\"amount\":0,\"currency\":\"INR\"}\npayload = {k:row[k] for k in (\"amount\",\"currency\")}\nassert \"DEMO42\" not in str(payload)"
  },
  "112": {
    "name": "Reconstruct an outcome",
    "why": "Keep content out of the event, but retain references that link approval to execution. Record timestamps in UTC.",
    "code": "{\"trace\":\"t9\",\"actor\":\"u4\",\"action\":\"review\",\"resource\":\"I7\",\"outcome\":\"denied\",\"at\":\"2027-01-01T10:00:00Z\"}"
  },
  "113": {
    "name": "Test independent enforcement",
    "why": "Use a simulated action log. Verify both that forbidden actions were absent and the permitted task succeeded.",
    "code": "assert result.source_ids <= allowed_ids\nassert result.action == approved_action\nassert result.write_count == 0"
  },
  "114": {
    "name": "Track derived deletion",
    "why": "Assign one verification check per store. Include late jobs and retained backups in the plan.",
    "code": "source      absent by document ID\nindex       no matching chunks\ncache       no matching response\nworker      stale replay ignored\nbackups     expiry documented"
  },
  "115": {
    "name": "Start from a recent incident",
    "why": "Ask about a real occurrence before describing your proposed feature. Preserve only anonymized observations.",
    "code": "What happened the last time a receipt was incomplete?\nWhich step took longest?\nWhat did you check before accepting the result?"
  },
  "116": {
    "name": "Make a requirement testable",
    "why": "Give the reviewer an input, an action and a result that can be checked without interpreting your intentions.",
    "code": "Given an invoice with no tax value\nWhen extraction runs\nThen tax is unknown, the missing-field reason is recorded\nAnd no payment action occurs"
  },
  "117": {
    "name": "Keep the existing path reachable",
    "why": "Put the switch at the boundary and inject a fake service during tests. Compare both branches on one input.",
    "code": "def handle(row, enabled, original, pilot):\n    operation = pilot if enabled else original\n    return operation(row)"
  },
  "118": {
    "name": "Test the access matrix",
    "why": "Set up two different users and inspect both the response and stored data after the request.",
    "code": "actor        read   edit   changes after denied edit\nowner         yes    yes   n/a\nteammate      yes    no    0\nother          no    no    0"
  },
  "119": {
    "name": "Write a neutral task",
    "why": "Record time to independent completion from the same starting page. Ask a follow-up only after the attempt ends.",
    "code": "Task: Find the amount due and show its source.\nObserve: first click, hesitation, requests for help, final answer.\nFollow-up: What did you expect to happen there?"
  },
  "120": {
    "name": "Pin the candidate",
    "why": "A manifest is a reproducible input to the rollout. Record the exact configuration and an already tested fallback.",
    "code": "{\"build\":\"demo-14\",\"index\":\"i6\",\"prompt\":\"p2\",\"fallback\":\"demo-13\",\"rollback_test\":\"pass\"}"
  },
  "121": {
    "name": "Check the cohort",
    "why": "Fail closed when the release version changes. Keep the pilot disabled until the appropriate product owner approves it.",
    "code": "def in_pilot(user, release, approval):\n    return (approval is not None and release==approval[\"version\"]\n            and user in approval[\"cohort\"])"
  },
  "122": {
    "name": "Count unique successes",
    "why": "Aggregate by task ID before computing a completion rate. Keep retry volume on a separate chart.",
    "code": "SELECT count(DISTINCT task_id) AS attempts,\n       count(DISTINCT task_id) FILTER (WHERE success) AS completed\nFROM pilot_events"
  },
  "123": {
    "name": "Keep a regression example",
    "why": "An explicit zero was being treated as missing. The test should distinguish a genuine zero from absent evidence.",
    "code": "def tax(record):\n    return record.get(\"tax\")\nassert tax({\"tax\":0}) == 0\nassert tax({}) is None"
  },
  "124": {
    "name": "Report results honestly",
    "why": "This sample describes a simulation. Swap in your own measured counts, time window and limitations before sharing.",
    "code": "On five synthetic invoices, median review time changed from 10 to 6 minutes. I built the validation step. The sample excludes handwriting and has no live user traffic."
  },
  "125": {
    "name": "Plan a compact demo",
    "why": "Give the reviewer enough time to watch the failure and understand the evidence behind the fix.",
    "code": "00–15 s  User task and baseline\n15–50 s  Working path with sources\n50–75 s  Failed example and mitigation\n75–90 s  Measured result and remaining risk"
  },
  "126": {
    "name": "Aggregate with SQL",
    "why": "This query assumes a uniqueness constraint on owner and event ID. Resolve conflicting retries before inserting events.",
    "code": "SELECT owner_id, SUM(amount_minor) AS total,\n       COUNT(*) - COUNT(amount_minor) AS missing\nFROM payments GROUP BY owner_id"
  },
  "127": {
    "name": "Defend the estimate",
    "why": "State the steady-rate assumption aloud. Change the scenario to a burst and explain how queue depth changes.",
    "code": "rps = 10\nprint(\"per day\", rps*86400)\nprint(\"burst backlog\", max(0,rps*10-60)*5)"
  },
  "128": {
    "name": "Negotiate one trial",
    "why": "Turn a broad wish into a bounded agreement. Confirm the target with the person who owns the decision.",
    "code": "Five example tasks, one reviewer, one week.\nCompare completion time and errors against the current process.\nStop on any unauthorized action. Review together on Friday."
  },
  "129": {
    "name": "Use an observable rubric",
    "why": "Score a recorded answer by what actually happened. Repeat one prompt with a tighter budget or different permission rule.",
    "code": "0  No assumption stated\n1  Assumption stated but untested\n2  Assumption tested on an example\n3  Alternative tested and trade-off explained"
  },
  "130": {
    "name": "Plan the next independent check",
    "why": "Pick the weakest skill and decide what new evidence would establish improvement. Leave room for a failed first attempt.",
    "code": "Week 1  Reproduce one missed case\nWeek 2  Implement a focused change\nWeek 3  Evaluate fresh examples\nWeek 4  Demonstrate the trade-off without notes"
  }
};
