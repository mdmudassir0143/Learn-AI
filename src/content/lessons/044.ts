import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 44,
  title: "Secrets and environment variables",
  skill: "CI",
  topics: [
    {
      short: "Keep secrets out of Git",
      head: "Code goes in Git; secrets come from the environment the code runs in",
      concept: [
        "Secrets are values that give access: database passwords, the token SECRET_KEY, API keys for AWS or an AI provider. Anyone who reads them can use them, so they never go in code, in Git, or in a Docker image.",
        "Your code reads them from environment variables with os.environ, and each place it runs sets its own: your laptop from a .env file, CI from GitHub's secrets, AWS from its secret store. Fail at startup if one is missing, with a message naming it, rather than failing later in a confusing way.",
      ],
      why: "Bots scan every public GitHub push for keys and use them within minutes. A key pushed once is in the history forever, even if you delete the line in the next commit.",
      whyCode: `SECRET_KEY = "s3cr3t-from-my-laptop"   # now public on GitHub`,
      example: `import os

def require(name):
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"{name} is not set")
    return value

os.environ["DATABASE_URL"] = "postgresql+psycopg://app:pw@db:5432/docs"
print(require("DATABASE_URL").split("@")[1])
require("SECRET_KEY")`,
      walk: [
        [[3], "Read the variable; None if it's missing."],
        [[4, 5], "Missing or empty: stop with a message that names it."],
        [[8], "Here the example sets one itself; normally the environment does."],
        [[10], "SECRET_KEY isn't set, so the app stops at startup."],
      ],
      realTitle: "if a secret was pushed",
      real: "Deleting the line isn't enough; the old commit still has it. Treat the secret as stolen: make a new one, replace it everywhere, and switch off the old one.",
      realCode: `1. Create a new key (new database password, new AWS key, new SECRET_KEY)
2. Put the new one in .env, GitHub secrets and AWS
3. Revoke the old one where it was issued
4. Then remove it from the code`,
      realNote: "Changing a leaked secret like this is called rotating it.",
      uses: ["Database passwords", "Token signing keys", "API keys"],
      slip: "You delete the secret in a new commit and think it's gone.",
      slipCode: `git log -p --all -S "s3cr3t-from-my-laptop"
# commit 4e1c2a9 ...
# -SECRET_KEY = "s3cr3t-from-my-laptop"
# +SECRET_KEY = os.environ["SECRET_KEY"]`,
      slipSee: "-SECRET_KEY = \"s3cr3t-from-my-laptop\"",
      slipFix: "the old value is still in the history, readable by anyone who clones the repo. Rotate the secret.",
      q: { ask: "A key was pushed to GitHub an hour ago and then deleted. What now?", options: ["Revoke it and make a new one", "Nothing, it's deleted", "Make the repo private"], right: 0, why: "It's in the history, and may already be used." },
      remember: "Secrets come from the environment, never Git. Fail at startup if one is missing. Rotate anything leaked.",
      link: { name: "The Twelve-Factor App: config", url: "https://12factor.net/config", time: "5 min" },
      checks: {
        example: { prints: "db:5432/docs", error: "RuntimeError: SECRET_KEY is not set" },
      },
    },
    {
      short: ".env for local work",
      head: "A git-ignored .env file holds your laptop's settings; .env.example shows which are needed",
      concept: [
        "Typing export for every variable gets old. A .env file holds KEY=value lines; python-dotenv's load_dotenv() reads it into the environment when the app starts, and Compose reads it with env_file: .env.",
        "Put .env in .gitignore and .dockerignore. Commit a .env.example instead, with every key and fake values, so a teammate knows what to set. Only real secrets need this; settings that aren't secret can have defaults in code.",
      ],
      why: "One file per computer keeps local setup simple, and .env.example means nobody has to guess which variables the app needs.",
      whyCode: `.env           # real values, git-ignored
.env.example   # fake values, committed`,
      example: `text = """
# .env  (never committed)
DATABASE_URL=postgresql+psycopg://app:devpassword@localhost:5432/docs
SECRET_KEY=1f7d0c...a long random value...
"""
settings = {}
for line in text.splitlines():
    line = line.strip()
    if line and not line.startswith("#"):
        key, value = line.split("=", 1)
        settings[key] = value
print(sorted(settings))`,
      walk: [
        [[1, 2, 3, 4], "A .env file: comments and KEY=value lines."],
        [[6, 7, 8, 9, 10], "Roughly what load_dotenv does: one setting per line, split at the first =."],
        [[11], "The two keys it found."],
      ],
      realTitle: "using it in your app and in Compose",
      real: "Call load_dotenv() once, before reading settings. In Compose, env_file passes the same file to a container.",
      realCode: `# main.py
from dotenv import load_dotenv
load_dotenv()

# compose.yaml
#   api:
#     env_file: .env`,
      realNote: "pip install python-dotenv. load_dotenv doesn't overwrite variables that are already set.",
      uses: ["Local development", "Compose", "Sharing which settings exist"],
      slip: "You forget to ignore .env.",
      slipCode: `git status
# Untracked files:
#   .env
git add .
# .env is now staged, with your real passwords`,
      slipSee: ".env is now staged",
      slipFix: "add .env to .gitignore before your first commit, and check git status before git add .",
      q: { ask: "Which file is committed to Git?", options: [".env.example, with fake values", ".env, with real values", "Both"], right: 0, why: ".env stays on your computer." },
      remember: ".env with real values, git-ignored. .env.example with fake values, committed.",
      checks: {
        example: { prints: "['DATABASE_URL', 'SECRET_KEY']" },
      },
    },
    {
      short: "GitHub Actions secrets",
      head: "Store CI's secrets in GitHub and pass them to steps as environment variables",
      concept: [
        "In your repository's Settings, under Secrets and variables, then Actions, add each secret by name, or run gh secret set NAME. A workflow uses it as ${{ secrets.NAME }}, usually by putting it in a step's env:.",
        "GitHub replaces secret values with *** in logs. But it only recognises the exact value: anything that changes it, such as encoding it, prints it in the clear. Never print secrets, even to debug.",
      ],
      why: "The deploy in week 10 needs AWS access from CI. GitHub's secret store keeps that out of the repository and out of logs.",
      whyCode: `env:
  SECRET_KEY: \${{ secrets.SECRET_KEY }}`,
      example: `    steps:
      - run: pytest -q
        env:
          SECRET_KEY: \${{ secrets.TEST_SECRET_KEY }}
          TEST_DATABASE_URL: postgresql+psycopg://app:testpassword@localhost:5432/docs_test`,
      walk: [
        [[3], "The secret, stored in GitHub, given to this step only."],
        [[4], "Not secret: a throwaway test database's password can live in the file."],
      ],
      realTitle: "setting a secret from the terminal",
      real: "The GitHub CLI sets secrets without opening the website, and never shows them on screen if you pipe them in.",
      realCode: `python -c "import secrets; print(secrets.token_urlsafe(32))" | gh secret set TEST_SECRET_KEY
gh secret list`,
      realNote: "gh secret list shows names and dates, never values.",
      uses: ["Test settings", "Deploy keys", "API keys for checks"],
      slip: "You print a changed version of a secret.",
      slipCode: `      - run: echo "$SECRET_KEY" | base64
        env:
          SECRET_KEY: \${{ secrets.SECRET_KEY }}
# MWY3ZDBjLi4u...`,
      slipSee: "MWY3ZDBjLi4u",
      slipFix: "the encoded value isn't recognised, so it isn't hidden, and anyone with access to the log can decode it. Don't print secrets in any form; rotate this one.",
      q: { ask: "How does a workflow step read a secret called SECRET_KEY?", options: ["env: SECRET_KEY: ${{ secrets.SECRET_KEY }}", "From .env in the repo", "It's set automatically"], right: 0, why: "Pass it to the steps that need it." },
      remember: "Secrets in GitHub's settings, passed with ${{ secrets.NAME }} to the steps that need them. Never print them.",
    },
  ],
  restText: "This completes week 9: a containerized API with tests on every push, and no secrets in the repository.",
  later: [
    { name: "AWS's secret store", why: "Where the live API's secrets live.", when: "Lesson 48" },
    { name: "Deploying from CI", why: "Using secrets to reach AWS.", when: "Lesson 49" },
  ],
  skip: [
    { name: "Secret managers like Vault", why: "AWS's own store is enough for this project." },
    { name: "Encrypting secrets in the repo", why: "Tools like sops; unnecessary with a secret store." },
    { name: "Scanning tools", why: "GitHub's push protection already blocks many known key formats." },
  ],
  exercise: {
    kind: "code",
    title: "Settings that fail loudly",
    text: "Finish Settings so it reads from env: DATABASE_URL and SECRET_KEY are required (raise RuntimeError(\"DATABASE_URL is not set\") or the same for SECRET_KEY), SECRET_KEY must be at least 32 characters (\"SECRET_KEY must be at least 32 characters\"), and DEBUG is True only when set to \"true\". Printing settings must never show the secret.",
    file: "settings.py",
    starter: `import os

class Settings:
    def __init__(self, env=os.environ):
        self.database_url = "postgresql+psycopg://app:devpassword@localhost:5432/docs"
        self.secret_key = "change-me"
        self.debug = True

    def __repr__(self):
        return f"Settings({self.__dict__})"
`,
    answer: `import os

class Settings:
    def __init__(self, env=os.environ):
        self.database_url = self._require(env, "DATABASE_URL")
        self.secret_key = self._require(env, "SECRET_KEY")
        if len(self.secret_key) < 32:
            raise RuntimeError("SECRET_KEY must be at least 32 characters")
        self.debug = env.get("DEBUG", "false").lower() == "true"

    @staticmethod
    def _require(env, name):
        value = env.get(name)
        if not value:
            raise RuntimeError(f"{name} is not set")
        return value

    def __repr__(self):
        return f"Settings(database_url={self.database_url.split('@')[-1]!r}, secret_key='***', debug={self.debug})"
`,
    hints: [
      "Write a helper that reads env.get(name) and raises RuntimeError(f\"{name} is not set\") when it's missing or empty.",
      "After reading SECRET_KEY, check len(...) < 32. For DEBUG: env.get(\"DEBUG\", \"false\").lower() == \"true\".",
      "In __repr__, show the database host and secret_key='***', never the real values.",
    ],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Settings should read DATABASE_URL and SECRET_KEY from env.", test: "(lambda s: s.database_url == 'postgresql+psycopg://app:pw@db:5432/docs' and s.secret_key == 'k' * 40)(Settings({'DATABASE_URL': 'postgresql+psycopg://app:pw@db:5432/docs', 'SECRET_KEY': 'k' * 40}))" },
      { say: "A missing DATABASE_URL should raise RuntimeError(\"DATABASE_URL is not set\").", test: "raises(Settings, {'SECRET_KEY': 'k' * 40}) == 'RuntimeError: DATABASE_URL is not set'" },
      { say: "A missing or empty SECRET_KEY should raise RuntimeError(\"SECRET_KEY is not set\").", test: "raises(Settings, {'DATABASE_URL': 'x'}) == 'RuntimeError: SECRET_KEY is not set' and raises(Settings, {'DATABASE_URL': 'x', 'SECRET_KEY': ''}) == 'RuntimeError: SECRET_KEY is not set'" },
      { say: "A SECRET_KEY under 32 characters should be refused.", test: "raises(Settings, {'DATABASE_URL': 'x', 'SECRET_KEY': 'change-me'}) == 'RuntimeError: SECRET_KEY must be at least 32 characters'" },
      { say: "DEBUG should be False unless it's set to \"true\".", test: "Settings({'DATABASE_URL': 'x', 'SECRET_KEY': 'k' * 40}).debug is False and Settings({'DATABASE_URL': 'x', 'SECRET_KEY': 'k' * 40, 'DEBUG': 'true'}).debug is True" },
      { say: "Printing the settings must not show the secret key or the database password.", test: "(lambda r: 'k' * 40 not in r and ':pw@' not in r)(repr(Settings({'DATABASE_URL': 'postgresql+psycopg://app:pw@db:5432/docs', 'SECRET_KEY': 'k' * 40})))" },
    ] }],
  },
  build: {
    title: "Finish week 9: secrets out of the repository",
    text: "Move every secret in doc-api into the environment, with .env locally and GitHub secrets in CI. With Docker and CI from this week, that's week 9's goal.",
    needsComputer: true,
    steps: "pip install python-dotenv && pip freeze > requirements.txt\ngit grep -n -i -E \"password|secret|key\" -- ':!*.md'",
    tasks: [
      "Add a Settings class like this exercise's, and read every setting through it",
      "Create .env and .env.example, and add .env to .gitignore and .dockerignore",
      "Use env_file: .env in compose.yaml",
      "Add TEST_SECRET_KEY as a GitHub secret and use it in tests.yml",
      "Search the code with git grep for leftover secrets, then commit and push",
    ],
    proof: { label: "Paste your .env.example", help: "Keys with fake values only." },
  },
  check: [
    { ask: "Why should the app stop at startup when a secret is missing?", options: ["The error is clear then, not confusing later", "It's faster", "Python requires it"], right: 0, why: "Fail early, with the name." },
    { ask: "What does GitHub show when a step prints a secret as it is?", options: ["***", "The value", "An error"], right: 0, why: "Only the exact value is hidden." },
  ],
  explain: "Explain where each of your API's settings comes from on your laptop, in CI, and on AWS.",
  practice: [
    { ask: "Which file holds real local secrets?", options: [".env, git-ignored", ".env.example", "settings.py"], right: 0, why: ".env.example has fake values." },
    { ask: "How does Python read an environment variable?", options: ["os.environ.get(\"NAME\")", "env(\"NAME\")", "import NAME"], right: 0, why: "None if it's missing." },
    { ask: "A secret was committed and then deleted. Is it safe?", options: ["No, rotate it", "Yes", "Only if the repo is private"], right: 0, why: "It's still in the history." },
  ],
};
