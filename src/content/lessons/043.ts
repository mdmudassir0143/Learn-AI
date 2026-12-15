import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 43,
  title: "Running tests in GitHub Actions",
  skill: "CI",
  topics: [
    {
      short: "Run tests on every push",
      head: "A workflow file tells GitHub to run your tests on a fresh machine for every push",
      concept: [
        "GitHub Actions runs workflows: YAML files in .github/workflows/. on: says when, such as push and pull_request. A job runs on a fresh Linux machine, runs-on: ubuntu-latest, through a list of steps: check out the code, set up Python, install, run pytest.",
        "services: starts containers next to the job, like Compose. Here a PostgreSQL service gives the tests a real database. The job itself isn't in a container, so it reaches the database on localhost through the mapped port.",
      ],
      why: "Tests only protect you if they run. CI runs them on every push and every pull request, and shows a red cross before broken code is merged.",
      whyCode: `.github/workflows/tests.yml`,
      example: `name: tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_USER: app
          POSTGRES_PASSWORD: testpassword
          POSTGRES_DB: docs_test
        ports: ["5432:5432"]
        options: --health-cmd "pg_isready -U app" --health-interval 2s --health-retries 15
    env:
      TEST_DATABASE_URL: postgresql+psycopg://app:testpassword@localhost:5432/docs_test
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-python@v6
        with:
          python-version: "3.13"
      - run: pip install -r requirements.txt
      - run: pytest -q`,
      walk: [
        [[1], "Run on every push and pull request."],
        [[5], "A fresh Ubuntu machine each time."],
        [[6, 7, 8, 9, 10, 11, 12, 13, 14], "PostgreSQL next to the job, healthy before the steps start."],
        [[16], "The tests' database setting, for every step."],
        [[18], "Get your code onto the machine."],
        [[19, 20, 21], "Install Python 3.13."],
        [[22, 23], "Install libraries, then run the tests."],
      ],
      realTitle: "a badge in your README",
      real: "A status badge shows visitors, and employers, that your tests run and pass.",
      realCode: `![tests](https://github.com/YOUR-NAME/doc-api/actions/workflows/tests.yml/badge.svg)`,
      realNote: "Replace YOUR-NAME with your GitHub username.",
      uses: ["Every push", "Pull requests", "Before deploying"],
      slip: "The workflow file is in the wrong folder.",
      slipCode: `.github/workflow/tests.yml    # "workflow" without the s
# pushed, and the Actions tab shows nothing`,
      slipSee: "the Actions tab shows nothing",
      slipFix: "GitHub only reads .github/workflows/, with an s. Move the file there.",
      q: { ask: "Inside a GitHub Actions job, how do the steps reach a PostgreSQL service?", options: ["localhost and the mapped port", "The service's name", "They can't"], right: 0, why: "The job isn't in a container, unlike Compose." },
      remember: ".github/workflows/*.yml: on push, a job with services and steps: checkout, setup-python, install, pytest.",
      link: { name: "GitHub docs: building and testing Python", url: "https://docs.github.com/en/actions/tutorials/build-and-test-code/python", time: "15 min: read up to Caching dependencies" },
    },
    {
      short: "Read a failed run",
      head: "Open the failed step, find the first error, and rerun that test on your computer",
      concept: [
        "On GitHub, the Actions tab lists runs; a red cross marks a failure. Open it, open the failed step, and read from the bottom up: pytest's short summary names each failed test and the assertion, such as FAILED tests/test_access.py::test_other_user_cannot_read - assert 200 == 404.",
        "Then run exactly that test locally: pytest tests/test_access.py::test_other_user_cannot_read. If it passes locally, the difference is the environment: a library missing from requirements.txt, a setting that only exists on your laptop, or a different Python version.",
      ],
      why: "Most CI failures take a minute to fix once you've found the right line. Most of the time lost is in reading the wrong part of the log.",
      whyCode: `FAILED tests/test_access.py::test_other_user_cannot_read - assert 200 == 404`,
      example: `Run pytest -q
..F....                                                    [100%]
=================================== FAILURES ===================================
_________________________ test_other_user_cannot_read __________________________
    def test_other_user_cannot_read(client, asha, ravis_doc):
>       assert client.get(f"/documents/{ravis_doc}", headers=asha).status_code == 404
E       assert 200 == 404
=========================== short test summary info ============================
FAILED tests/test_access.py::test_other_user_cannot_read - assert 200 == 404
1 failed, 6 passed in 1.84s
Error: Process completed with exit code 1.`,
      walk: [
        [[1], "One F among the dots: one test failed."],
        [[5, 6], "The line that failed, and why: the API returned 200 where 404 was expected."],
        [[8], "The summary names the file and test to rerun."],
        [[10], "A non-zero exit code is what turns the run red."],
      ],
      realTitle: "rerunning one test locally",
      real: "Paste the test's path from the summary. -x stops at the first failure, and -q keeps the output short.",
      realCode: `pytest -q -x tests/test_access.py::test_other_user_cannot_read`,
      realNote: "Fix, rerun until it passes, then push.",
      uses: ["Red crosses on pull requests", "Failures only CI sees", "Flaky tests"],
      slip: "It works on your computer, but CI can't import a library.",
      slipCode: `Run pytest -q
ImportError while loading conftest '/home/runner/work/doc-api/doc-api/tests/conftest.py'.
E   ModuleNotFoundError: No module named 'jwt'`,
      slipSee: "No module named 'jwt'",
      slipFix: "you installed pyjwt on your laptop but never added it to requirements.txt. Run pip freeze > requirements.txt and push it.",
      q: { ask: "A test fails in CI but passes on your laptop. What's the most likely cause?", options: ["A difference in environment, such as a missing library", "GitHub is broken", "The test is random"], right: 0, why: "CI starts from nothing every time." },
      remember: "Failed step → bottom of the log → short summary → rerun that test locally.",
    },
    {
      short: "Cache dependencies",
      head: "Caching pip's downloads makes every run after the first faster",
      concept: [
        "Each run starts on a fresh machine, so pip downloads every library again. Adding cache: pip to setup-python saves pip's downloads after a run and restores them on the next, keyed on a hash of requirements.txt.",
        "When requirements.txt changes, the key changes and the cache is rebuilt once. Pinned versions, as pip freeze writes them, make the cache reliable and make CI install exactly what you tested with.",
      ],
      why: "A faster run means quicker feedback on every push, and GitHub's free minutes go further.",
      whyCode: `cache: pip`,
      example: `      - uses: actions/checkout@v5
      - uses: actions/setup-python@v6
        with:
          python-version: "3.13"
          cache: pip
      - run: pip install -r requirements.txt`,
      walk: [
        [[0], "The code, including requirements.txt, must be checked out first."],
        [[4], "Save and restore pip's download cache."],
        [[5], "Installs from the cache when it can."],
      ],
      realTitle: "what the log shows",
      real: "On the first run the cache is saved at the end; later runs restore it near the start.",
      realCode: `Run actions/setup-python@v6
  Cache restored successfully
  Cache restored from key: setup-python-Linux-x64-python-3.13-pip-4f1a...`,
      realNote: "The key ends with a hash of requirements.txt.",
      uses: ["Every workflow with dependencies", "Large libraries", "Many runs a day"],
      slip: "setup-python runs before checkout.",
      slipCode: `      - uses: actions/setup-python@v6
        with:
          cache: pip
      - uses: actions/checkout@v5
# Error: No file in /home/runner/work/doc-api/doc-api matched to [**/requirements.txt or **/pyproject.toml], make sure you have checked out the target repository`,
      slipSee: "make sure you have checked out the target repository",
      slipFix: "the cache key is made from requirements.txt, which isn't there until checkout. Put actions/checkout first.",
      q: { ask: "What does cache: pip key the cache on?", options: ["A hash of requirements.txt", "The date", "The branch name only"], right: 0, why: "Changing requirements rebuilds it." },
      remember: "cache: pip on setup-python, after checkout, with pinned requirements.",
    },
  ],
  restText: "Every push to doc-api is now tested on a clean machine with a real PostgreSQL.",
  later: [
    { name: "Secrets in Actions", why: "Passwords and keys for later steps.", when: "Lesson 44" },
    { name: "Deploying from Actions", why: "Shipping when tests pass.", when: "Lesson 49" },
  ],
  skip: [
    { name: "Matrix builds", why: "Testing several Python versions; one is enough for an app." },
    { name: "Writing your own actions", why: "Existing actions cover this project." },
    { name: "Self-hosted runners", why: "GitHub's machines are enough." },
  ],
  exercise: {
    kind: "order",
    title: "The steps of a test workflow",
    text: "Put the steps of doc-api's test job in the order they must run.",
    items: [
      { code: "- uses: actions/checkout@v5", does: "Get the code onto the machine" },
      { code: "- uses: actions/setup-python@v6  # with cache: pip", does: "Install Python and restore pip's cache" },
      { code: "- run: pip install -r requirements.txt", does: "Install the libraries" },
      { code: "- run: alembic upgrade head", does: "Create the tables in the test database" },
      { code: "- run: pytest -q", does: "Run the tests" },
    ],
    shown: [2, 4, 0, 3, 1],
    hints: ["Nothing can be read until the code is checked out.", "Python before pip, pip before alembic.", "Tests need the tables, so migrations come just before."],
  },
  build: {
    title: "Tests on every push for your document API",
    text: "Add a GitHub Actions workflow that runs your tests against PostgreSQL on every push. Together with Docker, that's week 9's goal.",
    needsComputer: true,
    steps: "mkdir -p .github/workflows\n# write .github/workflows/tests.yml\ngit add .github && git commit -m \"Run tests in CI\" && git push",
    tasks: [
      "Write tests.yml with a PostgreSQL service, cache: pip, migrations and pytest",
      "Push and watch the run in the Actions tab",
      "Break a test on purpose in a branch, push, read the failure, then fix it",
      "Add the status badge to your README",
      "Commit and push",
    ],
    proof: { label: "Paste the link to a green run", help: "From the Actions tab." },
  },
  check: [
    { ask: "Where must workflow files go?", options: [".github/workflows/", ".github/", "workflows/"], right: 0, why: "Nowhere else is read." },
    { ask: "What turns a step red?", options: ["A non-zero exit code", "Any output", "A warning"], right: 0, why: "pytest exits 1 when a test fails." },
  ],
  explain: "A pull request shows a red cross. Explain how you'd find the problem and fix it.",
  practice: [
    { ask: "What does runs-on: ubuntu-latest mean?", options: ["Run the job on a fresh Ubuntu machine", "Use Docker's Ubuntu image", "Only run on Ubuntu laptops"], right: 0, why: "Fresh each time." },
    { ask: "How do you rerun one failing test locally?", options: ["pytest path/to/test_file.py::test_name", "pytest --all", "Rerun the whole workflow"], right: 0, why: "Copy it from the summary." },
    { ask: "Why must checkout come before setup-python's cache?", options: ["The cache key needs requirements.txt", "Python needs Git", "It doesn't matter"], right: 0, why: "The file isn't there before checkout." },
  ],
};
