// The whole course plan. "{product}" is replaced by each learner's own product name when shown.
export type PlannedLesson = { n: number; title: string; know: string[] };
export type Week = { n: number; title: string; goal: string; skip: string; lessons: PlannedLesson[] };

export const PHASES: { title: string; about: string; from: number; to: number }[] = [
 {
  "title": "Engineering foundations",
  "about": "Python, Git, Linux, testing and a first AI experiment",
  "from": 1,
  "to": 4
 },
 {
  "title": "Backend engineering",
  "about": "FastAPI, PostgreSQL, auth, CI, AWS",
  "from": 5,
  "to": 10
 },
 {
  "title": "Applied AI engineering",
  "about": "Transformers, context, retrieval, evaluations and a usable app",
  "from": 11,
  "to": 17
 },
 {
  "title": "Agentic AI engineering",
  "about": "Python agents, LangGraph, MCP and measured comparisons",
  "from": 18,
  "to": 21
 },
 {
  "title": "Production AI and {product}",
  "about": "Reliability, cost, privacy and a measured {product} release",
  "from": 22,
  "to": 25
 },
 {
  "title": "Portfolio and career launch",
  "about": "Case studies, interviews, next steps",
  "from": 26,
  "to": 27
 }
];

export const WEEKS: Week[] = [
 {
  "n": 1,
  "title": "Setup, Git and Python basics",
  "goal": "A working Python repo with setup instructions and a small CLI program.",
  "skip": "Python version managers, Git rebase, notebooks",
  "lessons": [
   {
    "n": 1,
    "title": "Virtual environments, running scripts and variables",
    "know": [
     "Create and activate a virtual environment",
     "Run a .py file from the terminal",
     "Store values in variables"
    ]
   },
   {
    "n": 2,
    "title": "Conditions, loops and reading user input",
    "know": [
     "if, elif and else",
     "for and while loops",
     "Turn input() text into a number"
    ]
   },
   {
    "n": 3,
    "title": "Git commits, branches and pull requests",
    "know": [
     "Stage, commit and push",
     "Work on a branch",
     "Open and merge a pull request / Linux shell and Git workflow"
    ]
   },
   {
    "n": 4,
    "title": "Strings, numbers and formatting output",
    "know": [
     "f-strings",
     "int, float and why money needs care",
     "Split, strip and join text"
    ]
   }
  ]
 },
 {
  "n": 2,
  "title": "Collections and functions",
  "goal": "Transaction summary script built from small functions.",
  "skip": "Generators, decorators, functools",
  "lessons": [
   {
    "n": 5,
    "title": "Lists, tuples and looping",
    "know": [
     "When to use a list or a tuple",
     "Add, remove and slice items",
     "Loop with enumerate"
    ]
   },
   {
    "n": 6,
    "title": "Dictionaries and sets",
    "know": [
     "Look up and update by key",
     "Loop over items()",
     "Use a set to remove duplicates"
    ]
   },
   {
    "n": 7,
    "title": "Functions, arguments and return values",
    "know": [
     "Arguments and default values",
     "Return instead of print",
     "Keep each function small"
    ]
   },
   {
    "n": 8,
    "title": "Comprehensions and sorting",
    "know": [
     "Write a simple list comprehension",
     "sorted with a key",
     "When a plain loop is clearer"
    ]
   },
   {
    "n": 9,
    "title": "Grouping and totalling transactions",
    "know": [
     "Group rows in a dictionary",
     "Running totals",
     "Check totals by hand"
    ]
   }
  ]
 },
 {
  "n": 3,
  "title": "Modules, classes and debugging",
  "goal": "Modular Python program with simple classes and documentation.",
  "skip": "Inheritance chains, metaclasses, publishing packages",
  "lessons": [
   {
    "n": 10,
    "title": "Imports, modules and packages",
    "know": [
     "import and from",
     "Split code across files",
     "What a package folder is"
    ]
   },
   {
    "n": 11,
    "title": "Classes and dataclasses",
    "know": [
     "__init__ and self",
     "Methods",
     "Use a dataclass for plain data"
    ]
   },
   {
    "n": 12,
    "title": "Type hints and docstrings",
    "know": [
     "Type hints on arguments and returns",
     "Optional values",
     "A one-line docstring"
    ]
   },
   {
    "n": 13,
    "title": "Reading tracebacks and using a debugger",
    "know": [
     "Read a traceback from the bottom up",
     "Set a breakpoint",
     "Step through and inspect values"
    ]
   },
   {
    "n": 14,
    "title": "Refactoring one long script into modules",
    "know": [
     "Find code that changes together",
     "Move one piece at a time",
     "Run after every move / Choose a boundary for a category suggester"
    ]
   }
  ]
 },
 {
  "n": 4,
  "title": "Files, testing and an expense classifier",
  "goal": "Tested expense tracker with a category suggestion and a fallback.",
  "skip": "Autouse fixtures, finalizers, compiled Python files",
  "lessons": [
   {
    "n": 15,
    "title": "Read and write files with JSON",
    "know": [
     "Open files with \"with\"",
     "json.load and json.dump",
     "Build paths with pathlib / Store synthetic expense labels in JSON"
    ]
   },
   {
    "n": 16,
    "title": "Handle missing and broken files",
    "know": [
     "try and except",
     "Catch one specific exception",
     "Decide what to do with a broken file"
    ]
   },
   {
    "n": 17,
    "title": "Write your first pytest tests",
    "know": [
     "Name test files and functions",
     "assert one result",
     "Read a failing test / Test label accuracy and unknowns"
    ]
   },
   {
    "n": 18,
    "title": "Test file loading with pytest fixtures",
    "know": [
     "A fixture prepares what a test needs",
     "Every test gets a fresh copy",
     "tmp_path gives each test its own folder"
    ]
   },
   {
    "n": 19,
    "title": "Split your tracker into clean modules",
    "know": [
     "A module is a file you can import",
     "Give each file one job",
     "Run code only when you start the file / Compare rules with model suggestions"
    ]
   }
  ]
 },
 {
  "n": 5,
  "title": "HTTP, async Python and FastAPI",
  "goal": "Document API with validation, a timed async client and a concurrency cap.",
  "skip": "WebSockets, GraphQL, custom middleware",
  "lessons": [
   {
    "n": 20,
    "title": "HTTP requests, responses, methods and status codes",
    "know": [
     "What a request and response contain",
     "GET, POST, PUT and DELETE",
     "200, 400, 401, 404 and 500"
    ]
   },
   {
    "n": 21,
    "title": "Calling an API from Python with timeouts and errors",
    "know": [
     "Send a request with httpx",
     "Always set a timeout",
     "Check the status before using the data / Time sequential and async requests"
    ]
   },
   {
    "n": 22,
    "title": "FastAPI routes, path and query parameters",
    "know": [
     "Define a route",
     "Path and query parameters",
     "Run the server and try it in /docs / Use a semaphore to cap concurrent work"
    ]
   },
   {
    "n": 23,
    "title": "Request and response models with Pydantic",
    "know": [
     "Pydantic request models",
     "Response models",
     "Field rules such as minimum length"
    ]
   },
   {
    "n": 24,
    "title": "API errors and automatic documentation",
    "know": [
     "Return the right error with HTTPException",
     "What a 422 means",
     "Improve the generated docs"
    ]
   }
  ]
 },
 {
  "n": 6,
  "title": "PostgreSQL and SQL foundations",
  "goal": "FastAPI + PostgreSQL CRUD application.",
  "skip": "Stored procedures, triggers, database tuning",
  "lessons": [
   {
    "n": 25,
    "title": "SELECT, WHERE and ORDER BY",
    "know": [
     "Choose columns",
     "Filter with WHERE",
     "Sort and limit"
    ]
   },
   {
    "n": 26,
    "title": "Joins and aggregation",
    "know": [
     "INNER and LEFT JOIN",
     "GROUP BY with COUNT and SUM",
     "HAVING"
    ]
   },
   {
    "n": 27,
    "title": "Inserting, updating and deleting safely",
    "know": [
     "INSERT, UPDATE and DELETE",
     "Check the WHERE first",
     "Use RETURNING"
    ]
   },
   {
    "n": 28,
    "title": "Connecting FastAPI to PostgreSQL",
    "know": [
     "Connection string in a setting",
     "Open and close sessions",
     "Create, read, update, delete endpoints"
    ]
   },
   {
    "n": 29,
    "title": "Parameterised queries and transactions",
    "know": [
     "Why string-built SQL is dangerous",
     "Pass values as parameters",
     "Commit and roll back"
    ]
   }
  ]
 },
 {
  "n": 7,
  "title": "Data modelling and migrations",
  "goal": "Documented relational schema with migrations and integrity checks.",
  "skip": "Partitioning, replication, normal forms beyond the third",
  "lessons": [
   {
    "n": 30,
    "title": "Tables, keys and relationships",
    "know": [
     "Primary and foreign keys",
     "One-to-many and many-to-many",
     "When to split a table"
    ]
   },
   {
    "n": 31,
    "title": "Constraints and data integrity",
    "know": [
     "NOT NULL, UNIQUE and CHECK",
     "What happens on delete",
     "Let the database reject bad data"
    ]
   },
   {
    "n": 32,
    "title": "Schema migrations",
    "know": [
     "Create and apply a migration with Alembic",
     "Read it before running",
     "Roll one back"
    ]
   },
   {
    "n": 33,
    "title": "Indexes and reading a query plan",
    "know": [
     "What an index speeds up",
     "What it costs",
     "Read EXPLAIN ANALYZE"
    ]
   },
   {
    "n": 34,
    "title": "Designing the document management schema",
    "know": [
     "List the things you store",
     "Draw the relationships",
     "Write the first migration"
    ]
   }
  ]
 },
 {
  "n": 8,
  "title": "Authentication and authorization",
  "goal": "Authenticated API with per-user access controls.",
  "skip": "Building your own OAuth server, SAML, writing encryption yourself",
  "lessons": [
   {
    "n": 35,
    "title": "Password hashing and login",
    "know": [
     "Never store plain passwords",
     "Hash with a trusted library",
     "Build the login endpoint"
    ]
   },
   {
    "n": 36,
    "title": "Tokens, sessions and expiry",
    "know": [
     "What a token contains",
     "Expiry and refresh",
     "Cookies or headers"
    ]
   },
   {
    "n": 37,
    "title": "Per-user access rules",
    "know": [
     "Who you are or what you can do",
     "Check ownership on every query",
     "401 or 403"
    ]
   },
   {
    "n": 38,
    "title": "Testing that one user cannot read another user's data",
    "know": [
     "Create two test users",
     "Try each private endpoint as the wrong user",
     "Cover lists and single items"
    ]
   },
   {
    "n": 39,
    "title": "Reviewing the API against the OWASP list",
    "know": [
     "Broken object access",
     "Broken login",
     "Returning too much data"
    ]
   }
  ]
 },
 {
  "n": 9,
  "title": "Testing, Docker and CI",
  "goal": "Containerized backend with tests that run on every push.",
  "skip": "Kubernetes, test plugins, multi-platform images",
  "lessons": [
   {
    "n": 40,
    "title": "API tests with a test database",
    "know": [
     "Use a separate test database",
     "Clean up with yield fixtures",
     "Share fixtures with conftest.py and scope"
    ]
   },
   {
    "n": 41,
    "title": "Writing a Dockerfile",
    "know": [
     "Base image and layers",
     "Copy dependencies first",
     "Run as a non-root user / Inspect Linux processes, permissions and logs"
    ]
   },
   {
    "n": 42,
    "title": "Running the API and database with Compose",
    "know": [
     "Two services in one file",
     "Volumes for data",
     "Wait until the database is healthy"
    ]
   },
   {
    "n": 43,
    "title": "Running tests in GitHub Actions",
    "know": [
     "Run tests on every push",
     "Read a failed run",
     "Cache dependencies"
    ]
   },
   {
    "n": 44,
    "title": "Secrets and environment variables",
    "know": [
     "Keep secrets out of Git",
     ".env for local work",
     "GitHub Actions secrets"
    ]
   }
  ]
 },
 {
  "n": 10,
  "title": "AWS deployment",
  "goal": "Document API live on AWS with safe demo data, logs and a budget alert.",
  "skip": "EKS, multi-region setups, AWS certification topics",
  "lessons": [
   {
    "n": 45,
    "title": "AWS accounts, IAM and a budget alert",
    "know": [
     "Root user or IAM user",
     "Least access",
     "Set a budget alert first"
    ]
   },
   {
    "n": 46,
    "title": "Storing files in S3",
    "know": [
     "Buckets and objects",
     "Keep buckets private",
     "Upload and download with signed links"
    ]
   },
   {
    "n": 47,
    "title": "Running a managed PostgreSQL database",
    "know": [
     "Create a small RDS database",
     "Limit who can connect",
     "Backups"
    ]
   },
   {
    "n": 48,
    "title": "Deploying the container",
    "know": [
     "Push an image to ECR",
     "Run it on ECS Fargate",
     "Pass secrets in safely"
    ]
   },
   {
    "n": 49,
    "title": "Logs, health checks and redeploying from GitHub",
    "know": [
     "Find logs in CloudWatch",
     "Add a /health endpoint",
     "Deploy from GitHub Actions"
    ]
   }
  ]
 },
 {
  "n": 11,
  "title": "How language models work",
  "goal": "A summarizer with timeouts and a 20-case comparison of two model configurations.",
  "skip": "Training a base model and transformer derivations",
  "lessons": [
   {
    "n": 50,
    "title": "Tokens, attention and next-token prediction",
    "know": [
     "Compare token splits",
     "Trace attention over earlier tokens",
     "Call a model with a bounded output"
    ]
   },
   {
    "n": 51,
    "title": "Context engineering for summaries",
    "know": [
     "Separate instructions from data",
     "Reserve space for the answer",
     "Compare a plain prompt with examples"
    ]
   },
   {
    "n": 52,
    "title": "Build an evaluation set without leakage",
    "know": [
     "Define pass criteria",
     "Separate development and test inputs",
     "Record baseline failures"
    ]
   },
   {
    "n": 53,
    "title": "Bounded async requests and retries",
    "know": [
     "Limit requests in flight",
     "Set deadlines and retry budgets",
     "Respect rate limits"
    ]
   },
   {
    "n": 54,
    "title": "Compare models on quality, speed and cost",
    "know": [
     "Hold the inputs fixed",
     "Report variation and p95 latency",
     "Choose a baseline"
    ]
   }
  ]
 },
 {
  "n": 12,
  "title": "Structured extraction and error measurement",
  "goal": "Invoice extractor with field scores, a review queue and a separate test set.",
  "skip": "Training OCR models, handwriting recognition",
  "lessons": [
   {
    "n": 55,
    "title": "Getting JSON that matches a schema",
    "know": [
     "Describe the output with a schema",
     "Required and optional fields",
     "Enums for fixed choices"
    ]
   },
   {
    "n": 56,
    "title": "Validating model output with Pydantic",
    "know": [
     "Parse into a Pydantic model",
     "Read validation errors",
     "Retry once with the error"
    ]
   },
   {
    "n": 57,
    "title": "Synthetic invoices and dataset splits",
    "know": [
     "Generate distinct layouts",
     "Split by vendor",
     "Reserve unseen templates"
    ]
   },
   {
    "n": 58,
    "title": "Precision, recall and F1 for extraction",
    "know": [
     "Count missed and invented fields",
     "Measure by field and vendor",
     "Handle empty denominators"
    ]
   },
   {
    "n": 59,
    "title": "Sending uncertain results to a person",
    "know": [
     "Signs of an uncertain result",
     "A simple review queue",
     "Save the correction"
    ]
   }
  ]
 },
 {
  "n": 13,
  "title": "Hybrid retrieval and reranking",
  "goal": "Compare keyword, vector, hybrid and reranked search on the same questions.",
  "skip": "Training embedding models, dedicated vector databases, index maths",
  "lessons": [
   {
    "n": 60,
    "title": "Embeddings and cosine similarity",
    "know": [
     "Inspect a vector",
     "Compare directions and lengths",
     "Handle zero vectors"
    ]
   },
   {
    "n": 61,
    "title": "Storing and searching vectors with pgvector",
    "know": [
     "Add a vector column",
     "Find the nearest five",
     "Filter by user first"
    ]
   },
   {
    "n": 62,
    "title": "Splitting documents into chunks",
    "know": [
     "Chunk size and overlap",
     "Split on headings",
     "Keep the source with each chunk"
    ]
   },
   {
    "n": 63,
    "title": "Hybrid search and reciprocal rank fusion",
    "know": [
     "Build a keyword baseline",
     "Merge ranks by document ID",
     "Test exact codes and paraphrases"
    ]
   },
   {
    "n": 64,
    "title": "Reranking and retrieval metrics",
    "know": [
     "Score query and passage pairs",
     "Measure recall at five",
     "Report latency and missed candidates"
    ]
   }
  ]
 },
 {
  "n": 14,
  "title": "Context engineering and cited answers",
  "goal": "Deployed document Q&A with validated citations, abstention and a cache experiment.",
  "skip": "Graph RAG, very large indexes, RAG frameworks",
  "lessons": [
   {
    "n": 65,
    "title": "The path from question to answer",
    "know": [
     "Find, build the prompt, answer",
     "Where each step can fail",
     "Log every step"
    ]
   },
   {
    "n": 66,
    "title": "Pack context and measure prompt caching",
    "know": [
     "Keep shared instructions stable",
     "Fit evidence to a token budget",
     "Log cached input tokens and latency"
    ]
   },
   {
    "n": 67,
    "title": "Verify citations against source text",
    "know": [
     "Track document and page IDs",
     "Check claim support",
     "Reject invented sources"
    ]
   },
   {
    "n": 68,
    "title": "Saying \"I don't know\" when evidence is missing",
    "know": [
     "Set a minimum match",
     "Write a clear refusal",
     "Test questions with no answer"
    ]
   },
   {
    "n": 69,
    "title": "Deploying the RAG app",
    "know": [
     "Add it to your AWS service",
     "Keep model keys secret",
     "Limit use per person"
    ]
   }
  ]
 },
 {
  "n": 15,
  "title": "Evaluation and tracing",
  "goal": "RAG report on 100 questions, a sealed test split, traces and a regression check in CI.",
  "skip": "Building your own tracing tool, academic benchmarks",
  "lessons": [
   {
    "n": 70,
    "title": "Diagnose retrieval and generation with Ragas",
    "know": [
     "Label failures by stage",
     "Measure context recall and faithfulness",
     "Compare with manual grades"
    ]
   },
   {
    "n": 71,
    "title": "Calibrate a model judge with DeepEval",
    "know": [
     "Define a narrow rubric",
     "Blind the grader to model names",
     "Inspect disagreements"
    ]
   },
   {
    "n": 72,
    "title": "Tracing each request with cost and latency",
    "know": [
     "One trace per question",
     "Cost and time for each step",
     "Find a bad answer's trace"
    ]
   },
   {
    "n": 73,
    "title": "Regression tests in CI",
    "know": [
     "Keep a small deterministic suite",
     "Set a release rule per metric",
     "Check the pipeline rejects a regression"
    ]
   },
   {
    "n": 74,
    "title": "Fix failures and report held-out results",
    "know": [
     "Change one variable",
     "Run on unseen vendors once",
     "Publish slice scores and limitations"
    ]
   }
  ]
 },
 {
  "n": 16,
  "title": "A typed interface and model adaptation",
  "goal": "A small React client and a decision on whether an adapter would help.",
  "skip": "Training on a GPU, advanced TypeScript and frontend frameworks beyond React",
  "lessons": [
   {
    "n": 75,
    "title": "Typed API contracts and async TypeScript",
    "know": [
     "Type a response",
     "Validate unknown JSON",
     "Handle a rejected fetch"
    ]
   },
   {
    "n": 76,
    "title": "LoRA, local inference and when to adapt a model",
    "know": [
     "Compare prompting, retrieval and tuning",
     "Count trainable parameters",
     "Plan an adapter experiment"
    ]
   },
   {
    "n": 77,
    "title": "React components and props",
    "know": [
     "What a component returns",
     "Pass props",
     "Show a list with keys"
    ]
   },
   {
    "n": 78,
    "title": "State, forms and events",
    "know": [
     "useState",
     "Controlled inputs",
     "Submit a form"
    ]
   },
   {
    "n": 79,
    "title": "Fetching data with loading and error states",
    "know": [
     "Call your own API",
     "Show loading",
     "Show errors and a retry button"
    ]
   }
  ]
 },
 {
  "n": 17,
  "title": "AI app interface and first applications",
  "goal": "Live document Q&A app with a web interface, plus a first batch of applications.",
  "skip": "Design systems, server-side rendering details, native apps",
  "lessons": [
   {
    "n": 80,
    "title": "Building the question and answer screen",
    "know": [
     "One question box",
     "Stop double sending",
     "Keep the conversation on screen"
    ]
   },
   {
    "n": 81,
    "title": "Streaming answers to the page",
    "know": [
     "Read a stream",
     "Show text as it arrives",
     "Add a stop button"
    ]
   },
   {
    "n": 82,
    "title": "Showing sources and collecting user feedback",
    "know": [
     "Link each answer to its source",
     "Thumbs up or down",
     "Save feedback with the trace"
    ]
   },
   {
    "n": 83,
    "title": "Deploying the interface",
    "know": [
     "Build for production",
     "Set the API address",
     "Test on your phone"
    ]
   },
   {
    "n": 84,
    "title": "Resume, project write-up and target role list",
    "know": [
     "One page with measured results",
     "A write-up with a live link",
     "A list of 20 suitable roles"
    ]
   }
  ]
 },
 {
  "n": 18,
  "title": "Tool calling and agent loop",
  "goal": "Single-agent assistant with guarded tools and a task success score.",
  "skip": "Agents that rewrite themselves, long-term memory systems",
  "lessons": [
   {
    "n": 85,
    "title": "How a model asks to use a tool",
    "know": [
     "Describe a tool to the model",
     "The model asks, your code runs it",
     "Send the result back"
    ]
   },
   {
    "n": 86,
    "title": "Build a tool loop in plain Python",
    "know": [
     "Dispatch a validated request",
     "Return tool observations",
     "Enforce a step limit"
    ]
   },
   {
    "n": 87,
    "title": "Validating tool inputs and limiting access",
    "know": [
     "Validate every argument",
     "Allow only listed tools",
     "Ask before anything permanent"
    ]
   },
   {
    "n": 88,
    "title": "Scoring whether the agent finished the task",
    "know": [
     "Define a finished task",
     "Check the final result",
     "Run 20 tasks"
    ]
   },
   {
    "n": 89,
    "title": "Stopping loops, errors and runaway cost",
    "know": [
     "Limit the number of steps",
     "Set a cost limit",
     "Return tool errors the model can use"
    ]
   }
  ]
 },
 {
  "n": 19,
  "title": "State and LangGraph workflows",
  "goal": "Stateful workflow with human approval and failure handling.",
  "skip": "Every other agent framework, custom checkpoint storage",
  "lessons": [
   {
    "n": 90,
    "title": "From Python to a LangGraph workflow",
    "know": [
     "Define typed state",
     "Branch on validation",
     "Compare with a simple loop"
    ]
   },
   {
    "n": 91,
    "title": "Saving progress and resuming",
    "know": [
     "Checkpoints",
     "Thread IDs",
     "Resume after a restart"
    ]
   },
   {
    "n": 92,
    "title": "Pausing for human approval",
    "know": [
     "Pause before a risky step",
     "Show what will happen",
     "Approve, edit or reject"
    ]
   },
   {
    "n": 93,
    "title": "Recovering from a failed step",
    "know": [
     "Retry a step safely",
     "Avoid doing things twice",
     "Send failures to a person"
    ]
   },
   {
    "n": 94,
    "title": "Testing every path through the workflow",
    "know": [
     "Test each node alone",
     "Test each branch",
     "Test pause and resume"
    ]
   }
  ]
 },
 {
  "n": 20,
  "title": "MCP and integrations",
  "goal": "Working MCP integration with safe, documented tools.",
  "skip": "Writing your own protocol, running a public MCP marketplace",
  "lessons": [
   {
    "n": 95,
    "title": "MCP servers, clients and tools",
    "know": [
     "What MCP solves",
     "Servers, clients, tools and resources",
     "When a normal API is enough"
    ]
   },
   {
    "n": 96,
    "title": "Building a small MCP server",
    "know": [
     "One read-only tool",
     "Clear names and descriptions",
     "Try it in the MCP Inspector"
    ]
   },
   {
    "n": 97,
    "title": "Permissions and untrusted tool output",
    "know": [
     "Treat tool output as untrusted",
     "Give the least access",
     "Log every call"
    ]
   },
   {
    "n": 98,
    "title": "Connecting the server to your agent",
    "know": [
     "List the server's tools",
     "Choose which to allow",
     "Handle a lost connection"
    ]
   },
   {
    "n": 99,
    "title": "Writing setup instructions another person can follow",
    "know": [
     "Install steps from zero",
     "An example for each tool",
     "Ask someone to follow them"
    ]
   }
  ]
 },
 {
  "n": 21,
  "title": "Agent comparisons and release tests",
  "goal": "A documented choice between a fixed workflow, one agent and two roles.",
  "skip": "Agent swarms, role-play agents",
  "lessons": [
   {
    "n": 100,
    "title": "Baseline workflow or agent?",
    "know": [
     "Solve a fixed task without a model",
     "Measure when judgment helps",
     "Optionally compare PydanticAI"
    ]
   },
   {
    "n": 101,
    "title": "Handing work between two roles",
    "know": [
     "Give each role one job",
     "Pass structured data",
     "Agree who finishes"
    ]
   },
   {
    "n": 102,
    "title": "Comparing with a single-agent version",
    "know": [
     "Same tasks, both versions",
     "Compare success, cost and time",
     "Write down the result"
    ]
   },
   {
    "n": 103,
    "title": "Testing prompt injection and bad inputs",
    "know": [
     "Hidden instructions in documents",
     "Broken and very long inputs",
     "Check that limits hold"
    ]
   },
   {
    "n": 104,
    "title": "Choosing the simpler design using your scores",
    "know": [
     "Set the rule before you look",
     "Prefer the simpler one when close",
     "Record why"
    ]
   }
  ]
 },
 {
  "n": 22,
  "title": "Production operations and cost",
  "goal": "Cost per successful task, p95 latency, an alert and a rehearsed recovery procedure.",
  "skip": "Microservices, Kafka, running several regions",
  "lessons": [
   {
    "n": 105,
    "title": "Drawing the full architecture",
    "know": [
     "Users, services and data",
     "Follow one request",
     "Mark what can fail"
    ]
   },
   {
    "n": 106,
    "title": "Queues and background jobs",
    "know": [
     "What should not wait",
     "A queue and a worker",
     "Safe retries"
    ]
   },
   {
    "n": 107,
    "title": "Dashboards and alerts",
    "know": [
     "Errors, speed and cost",
     "Alert only when someone must act",
     "Link alerts to steps"
    ]
   },
   {
    "n": 108,
    "title": "Cost per success and tail latency",
    "know": [
     "Count cached and uncached tokens",
     "Compute p95",
     "Compare a cheaper route"
    ]
   },
   {
    "n": 109,
    "title": "Running a failure drill and writing a runbook",
    "know": [
     "Break one thing on purpose",
     "Write what you saw",
     "Turn it into clear steps"
    ]
   }
  ]
 },
 {
  "n": 23,
  "title": "Security, privacy and audit",
  "goal": "Security checklist, audit trail and tested access rules.",
  "skip": "Formal certification, penetration testing tools",
  "lessons": [
   {
    "n": 110,
    "title": "Threat modelling an AI feature",
    "know": [
     "What you protect",
     "Who could misuse it",
     "Rank the top five risks"
    ]
   },
   {
    "n": 111,
    "title": "Protecting personal and financial data",
    "know": [
     "Collect less",
     "Mask before sending to a model",
     "Control who can read it"
    ]
   },
   {
    "n": 112,
    "title": "Audit logs",
    "know": [
     "Who did what and when",
     "Make entries hard to change",
     "Keep secrets out of logs"
    ]
   },
   {
    "n": 113,
    "title": "Prompt injection defences",
    "know": [
     "Separate data from instructions",
     "Limit what tools can do",
     "Keep an attack test set"
    ]
   },
   {
    "n": 114,
    "title": "Consent, retention and deletion",
    "know": [
     "Ask clearly",
     "Set how long data is kept",
     "Delete from every place, including backups"
    ]
   }
  ]
 },
 {
  "n": 24,
  "title": "{product} integration sprint",
  "goal": "A clearly owned {product} technical component with demo and design note.",
  "skip": "Extra features, rewriting existing {product} code",
  "lessons": [
   {
    "n": 115,
    "title": "Choosing one problem from your user conversations",
    "know": [
     "Count repeated problems",
     "Pick one you can finish",
     "Agree ownership with co-creators"
    ]
   },
   {
    "n": 116,
    "title": "Design note and acceptance criteria",
    "know": [
     "Problem and who has it",
     "What finished means",
     "What you will not build"
    ]
   },
   {
    "n": 117,
    "title": "Building the smallest useful version",
    "know": [
     "One path from start to end",
     "Synthetic data only",
     "Demo it early"
    ]
   },
   {
    "n": 118,
    "title": "Integrating and testing permissions",
    "know": [
     "Connect to real permissions",
     "Test as two users",
     "Code review"
    ]
   },
   {
    "n": 119,
    "title": "Demo and user feedback",
    "know": [
     "Show it to three people",
     "Watch without helping",
     "Note what confused them"
    ]
   }
  ]
 },
 {
  "n": 25,
  "title": "{product} deployment and hardening",
  "goal": "Deployed, tested {product} component with runbook, demo and a measured result.",
  "skip": "Scaling for users you don't have yet",
  "lessons": [
   {
    "n": 120,
    "title": "Preparing the release",
    "know": [
     "Release checklist",
     "Migration and rollback plan",
     "Final test run"
    ]
   },
   {
    "n": 121,
    "title": "Deploying with approval from co-creators",
    "know": [
     "Get a clear yes",
     "Release to a few people first",
     "Know how to undo it"
    ]
   },
   {
    "n": 122,
    "title": "Monitoring real use",
    "know": [
     "Is it used?",
     "Errors and cost each day",
     "Compare with your goal"
    ]
   },
   {
    "n": 123,
    "title": "Fixing what users reported",
    "know": [
     "Sort by harm and how often",
     "Fix the top one",
     "Tell the person who reported it"
    ]
   },
   {
    "n": 124,
    "title": "Writing the case study: problem, solution, result",
    "know": [
     "Problem, what you did, what changed",
     "One real number",
     "Check what you may share"
    ]
   }
  ]
 },
 {
  "n": 26,
  "title": "Portfolio, demos and interviews",
  "goal": "Three reproducible case studies, a short demo and a scored mock interview.",
  "skip": "Hard algorithm puzzles, unless a job asks for them",
  "lessons": [
   {
    "n": 125,
    "title": "Three portfolio stories and a short demo",
    "know": [
     "Show the problem and baseline",
     "Show a failure and a fix",
     "Prepare a shareable demo"
    ]
   },
   {
    "n": 126,
    "title": "Python and SQL interview questions",
    "know": [
     "Lists, dictionaries and strings",
     "Joins and grouping",
     "Talk while you solve"
    ]
   },
   {
    "n": 127,
    "title": "API and AI system design questions",
    "know": [
     "Ask about users and limits",
     "Sketch RAG and agent designs",
     "Explain trade-offs"
    ]
   },
   {
    "n": 128,
    "title": "Practising a customer discovery and scoping conversation",
    "know": [
     "Ask about the problem first",
     "Agree what success means",
     "Cut the scope"
    ]
   },
   {
    "n": 129,
    "title": "Full mock interview",
    "know": [
     "One full timed interview",
     "Note the weakest answers",
     "Repeat those answers"
    ]
   }
  ]
 },
 {
  "n": 27,
  "title": "Six-month retrospective and next 30-day plan",
  "goal": "Six-month review, portfolio links and a plan for the next 30 days.",
  "skip": "Starting a new course straight away",
  "lessons": [
   {
    "n": 130,
    "title": "Look back and plan the next 30 days",
    "know": [
     "Compare week 1 with today",
     "Gather your portfolio links",
     "Plan the next 30 days"
    ]
   }
  ]
 }
];

export const PROJECTS: { id: string; title: string; when: string; why: string; evidence: string[] }[] = [
 {
  "id": "p1",
  "title": "Python expense tracker",
  "when": "Weeks 1 to 4",
  "why": "Practise programming fundamentals without relying on AI.",
  "evidence": [
   "Readable Python",
   "Functions",
   "Tests",
   "Error handling",
   "README",
   "Category baseline, model or replay score and one corrected mistake"
  ]
 },
 {
  "id": "p2",
  "title": "Financial document management API",
  "when": "Weeks 5 to 10",
  "why": "Practise backend engineering and data modelling.",
  "evidence": [
   "FastAPI",
   "SQL and migrations",
   "Tests",
   "Docker",
   "Live on AWS with synthetic data",
   "Async timing, timeout test and a concurrency limit"
  ]
 },
 {
  "id": "p3",
  "title": "Financial document intelligence (RAG)",
  "when": "Weeks 11 to 17",
  "why": "Build a reliable document Q&A system.",
  "evidence": [
   "React interface, live on AWS",
   "Retrieval and answer scores",
   "Error handling",
   "Documented limitations",
   "100 questions split by vendor, retrieval ablation, citation checks and cost per answer"
  ]
 },
 {
  "id": "p4",
  "title": "Enterprise agent system",
  "when": "Weeks 18 to 21",
  "why": "Demonstrate safe tool use and orchestration.",
  "evidence": [
   "Tool allowlists and validation",
   "Traces",
   "Failure tests",
   "Comparison with a simpler workflow",
   "Approval replay test, bounded tool calls and cost per successful task"
  ]
 },
 {
  "id": "p5",
  "title": "{product} component",
  "when": "User talks from week 3, build in weeks 24 and 25",
  "why": "Contribute meaningful technical work to the real product.",
  "evidence": [
   "User conversation notes",
   "Design note, code review and tests",
   "Privacy, consent and audit trail",
   "Case study with a measured result",
   "Before and after metric, rollback rehearsal and a short demo using permitted data"
  ]
 }
];

export const LIBRARY: { name: string; url: string; use: string }[] = [
 {
  "name": "Python official tutorial",
  "url": "https://docs.python.org/3/tutorial/",
  "use": "Syntax, data structures, modules and errors."
 },
 {
  "name": "The Missing Semester",
  "url": "https://missing.csail.mit.edu/",
  "use": "Shell, Git, debugging and developer tooling."
 },
 {
  "name": "Exercism Python track",
  "url": "https://exercism.org/tracks/python",
  "use": "Short practice exercises with feedback."
 },
 {
  "name": "pytest documentation",
  "url": "https://docs.pytest.org/en/stable/",
  "use": "Testing fundamentals and fixtures."
 },
 {
  "name": "MDN: overview of HTTP",
  "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
  "use": "Requests, responses, methods and status codes."
 },
 {
  "name": "FastAPI tutorial",
  "url": "https://fastapi.tiangolo.com/tutorial/",
  "use": "Build Python APIs step by step."
 },
 {
  "name": "PostgreSQL tutorial",
  "url": "https://www.postgresql.org/docs/current/tutorial.html",
  "use": "SQL and relational database introduction."
 },
 {
  "name": "SQLBolt",
  "url": "https://sqlbolt.com/",
  "use": "Interactive SQL exercises."
 },
 {
  "name": "OWASP API Security Top 10",
  "url": "https://owasp.org/API-Security/",
  "use": "Common API security risks and fixes."
 },
 {
  "name": "Docker getting started",
  "url": "https://docs.docker.com/get-started/",
  "use": "Containers and images."
 },
 {
  "name": "OpenAI API documentation",
  "url": "https://developers.openai.com/api/docs/",
  "use": "Model and tool-calling guides. Usage may cost."
 },
 {
  "name": "Anthropic documentation",
  "url": "https://docs.anthropic.com/",
  "use": "Claude API, tool use and structured outputs. Usage may cost."
 },
 {
  "name": "Pydantic documentation",
  "url": "https://docs.pydantic.dev/latest/",
  "use": "Typed data models and validation."
 },
 {
  "name": "DeepLearning.AI courses",
  "url": "https://www.deeplearning.ai/courses/",
  "use": "Short courses on LLMs, RAG and agents. Some are paid."
 },
 {
  "name": "pgvector",
  "url": "https://github.com/pgvector/pgvector",
  "use": "Vector similarity search for PostgreSQL."
 },
 {
  "name": "Ragas documentation",
  "url": "https://docs.ragas.io/",
  "use": "Evaluate RAG and LLM applications."
 },
 {
  "name": "OpenAI Agents SDK",
  "url": "https://openai.github.io/openai-agents-python/",
  "use": "Agents, tools, handoffs and tracing."
 },
 {
  "name": "LangGraph documentation",
  "url": "https://docs.langchain.com/oss/python/langgraph/overview",
  "use": "Stateful agent workflows with human approval."
 },
 {
  "name": "Model Context Protocol",
  "url": "https://modelcontextprotocol.io/docs/getting-started/intro",
  "use": "MCP servers, tools and integrations."
 },
 {
  "name": "AWS Skill Builder",
  "url": "https://skillbuilder.aws/",
  "use": "Cloud fundamentals. Free and paid."
 },
 {
  "name": "GitHub Skills",
  "url": "https://skills.github.com/",
  "use": "GitHub workflow exercises."
 },
 {
  "name": "AWS getting started",
  "url": "https://aws.amazon.com/getting-started/",
  "use": "Accounts, IAM, S3 and first deployments. Set a budget alert before anything else."
 },
 {
  "name": "Amazon ECS developer guide",
  "url": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html",
  "use": "Running containers on AWS."
 },
 {
  "name": "GitHub Actions documentation",
  "url": "https://docs.github.com/en/actions",
  "use": "Run tests and evals on every push, then deploy."
 },
 {
  "name": "Langfuse documentation",
  "url": "https://langfuse.com/docs",
  "use": "Trace LLM requests, cost, latency and eval scores."
 },
 {
  "name": "TypeScript handbook",
  "url": "https://www.typescriptlang.org/docs/handbook/intro.html",
  "use": "Types, functions and objects. Read the basics only."
 },
 {
  "name": "React: Learn",
  "url": "https://react.dev/learn",
  "use": "Components, state and fetching data for AI app interfaces."
 },
 {
  "name": "YC: How to talk to users",
  "url": "https://www.ycombinator.com/library/Iq-how-to-talk-to-users",
  "use": "Run useful conversations with potential {product} users."
 },
 {
  "name": "Python asyncio",
  "url": "https://docs.python.org/3/library/asyncio-task.html",
  "use": "Time concurrent requests and set deadlines."
 },
 {
  "name": "Transformer internals",
  "url": "https://huggingface.co/learn/llm-course/chapter1/4",
  "use": "Trace tokens through a transformer."
 },
 {
  "name": "Model API quickstart",
  "url": "https://developers.openai.com/api/docs/quickstart",
  "use": "Run the first synthetic request locally."
 },
 {
  "name": "Classification metrics",
  "url": "https://scikit-learn.org/stable/modules/model_evaluation.html",
  "use": "Check precision, recall and F1 against manual counts."
 },
 {
  "name": "Retrieve and rerank",
  "url": "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html",
  "use": "Compare a first pass with a cross-encoder."
 },
 {
  "name": "Prompt caching",
  "url": "https://developers.openai.com/api/docs/guides/prompt-caching",
  "use": "Measure prefix reuse with token counts."
 },
 {
  "name": "Ragas metrics",
  "url": "https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/",
  "use": "Choose a retrieval metric and a generation metric."
 },
 {
  "name": "DeepEval quickstart",
  "url": "https://deepeval.com/docs/getting-started",
  "use": "Run a small judge test and compare with your labels."
 },
 {
  "name": "LoRA basics",
  "url": "https://huggingface.co/docs/peft/main/en/conceptual_guides/lora",
  "use": "Estimate adapter size and compare alternatives."
 },
 {
  "name": "LangGraph workflows",
  "url": "https://docs.langchain.com/oss/python/langgraph/overview",
  "use": "Map a loop to state, nodes and edges."
 },
 {
  "name": "MCP server tutorial",
  "url": "https://modelcontextprotocol.io/docs/develop/build-server",
  "use": "Build a local server with one read-only tool."
 },
 {
  "name": "PydanticAI",
  "url": "https://ai.pydantic.dev/",
  "use": "Optional comparison with a typed agent."
 }
];

export const REVIEW_QUESTIONS = [
 "What did you build?",
 "What can you explain without AI?",
 "What was the biggest blocker or lesson?",
 "What will you change next week?"
];

export const TOTAL = WEEKS.reduce((sum, w) => sum + w.lessons.length, 0);
export const weekOf = (lesson: number) => WEEKS.find((w) => w.lessons.some((l) => l.n === lesson))!;
export const planned = (lesson: number) => weekOf(lesson).lessons.find((l) => l.n === lesson)!;
export const withProduct = (text: string, product: string) => text.replaceAll("{product}", product.trim() || "your product");
