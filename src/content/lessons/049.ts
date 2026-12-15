import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 49,
  title: "Logs, health checks and redeploying from GitHub",
  skill: "AWS",
  topics: [
    {
      short: "Find logs in CloudWatch",
      head: "Everything your container prints goes to CloudWatch Logs; write it as JSON so it can be searched",
      concept: [
        "The awslogs setting from lesson 48 sends the container's output to a CloudWatch log group, /ecs/doc-api, one stream per task. aws logs tail /ecs/doc-api --follow shows it live in your terminal, like docker compose logs -f.",
        "Write each log line as one JSON object, with a level, a message and fields such as user_id or document_id. CloudWatch Logs Insights can then filter and count by any field, such as every error for user 42 in the last hour.",
      ],
      why: "On AWS there's no terminal to watch. When something breaks, logs are how you find out what happened, and searchable ones find it in seconds.",
      whyCode: `aws logs tail /ecs/doc-api --follow --since 10m`,
      example: `import json
from datetime import datetime, timezone

def log(level, message, **fields):
    entry = {"time": datetime(2026, 3, 1, 10, 15, tzinfo=timezone.utc).isoformat(), "level": level, "message": message, **fields}
    print(json.dumps(entry))

log("info", "document uploaded", user_id=1, document_id=41, size=48213)
log("error", "upload failed", user_id=2, error="AccessDenied")`,
      walk: [
        [[3, 4, 5], "One JSON object per line. A real app would use datetime.now(timezone.utc); a fixed time keeps the example's output the same."],
        [[7], "What happened, and the ids that tell you to whom."],
        [[8], "Errors carry the error's name."],
      ],
      realTitle: "searching with Logs Insights",
      real: "In the console, CloudWatch, Logs Insights, choose /ecs/doc-api and run a query. Fields from your JSON can be filtered and counted directly.",
      realCode: `fields @timestamp, message, user_id, error
| filter level = "error"
| stats count() by error
| sort count() desc`,
      realNote: "Counts each kind of error, most common first.",
      uses: ["Finding why a request failed", "Counting errors after a deploy", "Seeing who uses what"],
      slip: "You log the request's headers.",
      slipCode: `import json

headers = {"authorization": "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig"}
print(json.dumps({"level": "info", "message": "request", "headers": headers}))`,
      slipSee: "Bearer eyJhbGciOiJIUzI1NiJ9",
      slipFix: "anyone who can read the logs can now use that token. Log ids and outcomes, never tokens, passwords or document contents.",
      q: { ask: "Why log JSON instead of plain sentences?", options: ["Each field can be searched and counted", "It's shorter", "CloudWatch requires it"], right: 0, why: "Filter by level, user or error." },
      remember: "JSON lines with level, message and ids. Tail them with aws logs tail; search them with Logs Insights.",
      link: { name: "AWS docs: CloudWatch Logs Insights query syntax", url: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html", time: "10 min: read fields, filter and stats" },
      checks: {
        example: { prints: "{\"time\": \"2026-03-01T10:15:00+00:00\", \"level\": \"info\", \"message\": \"document uploaded\", \"user_id\": 1, \"document_id\": 41, \"size\": 48213}\n{\"time\": \"2026-03-01T10:15:00+00:00\", \"level\": \"error\", \"message\": \"upload failed\", \"user_id\": 2, \"error\": \"AccessDenied\"}" },
        slip: { prints: "{\"level\": \"info\", \"message\": \"request\", \"headers\": {\"authorization\": \"Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig\"}}" },
      },
    },
    {
      short: "Add a /health endpoint",
      head: "/health says whether the API can do its job; AWS uses it to restart broken tasks",
      concept: [
        "GET /health answers 200 {\"status\": \"ok\"} when the API is working, which includes reaching the database: run SELECT 1, and if it fails, answer 503 Service Unavailable. It needs no sign-in, because AWS calls it, not a user.",
        "Point the task definition's healthCheck, or a load balancer, at it. When it fails several times in a row, ECS replaces the task. Keep it fast and cheap: no big queries, nothing written.",
      ],
      why: "Without a health check, a task that's running but broken keeps receiving traffic. With one, AWS notices and replaces it, often before anyone else does.",
      whyCode: `GET /health → 200 {"status": "ok"}   or   503 {"status": "database unavailable"}`,
      example: `from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

engine = create_engine("sqlite://")
app = FastAPI()

@app.get("/health")
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:
        return JSONResponse({"status": "database unavailable"}, status_code=503)
    return {"status": "ok"}

response = TestClient(app).get("/health")
print(response.status_code, response.json())`,
      walk: [
        [[10, 11, 12], "The smallest possible query: proves the database answers."],
        [[13, 14], "Any failure: 503, so AWS knows this task can't serve."],
        [[15], "Otherwise, all good."],
        [[17, 18], "Prints 200 {'status': 'ok'}."],
      ],
      realTitle: "the container's health check",
      real: "The slim Python image has no curl, so the check uses Python itself. ECS runs it inside the container every 30 seconds.",
      realCode: `"healthCheck": {
  "command": ["CMD-SHELL", "python -c \\"import urllib.request; urllib.request.urlopen('http://localhost:8000/health')\\" || exit 1"],
  "interval": 30,
  "timeout": 5,
  "retries": 3,
  "startPeriod": 30
}`,
      realNote: "urlopen raises on a 503, so the command fails, and after 3 failures the task is replaced. startPeriod gives it time to boot.",
      uses: ["ECS and load balancer checks", "Uptime monitors", "Checking a deploy worked"],
      slip: "/health requires sign-in.",
      slipCode: `from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.testclient import TestClient

def current_user(authorization: str | None = Header(default=None)):
    if not authorization:
        raise HTTPException(401, "Sign in first")

app = FastAPI()

@app.get("/health", dependencies=[Depends(current_user)])
def health():
    return {"status": "ok"}

print(TestClient(app).get("/health").status_code)`,
      slipSee: "401",
      slipFix: "AWS has no token, so every check fails and ECS keeps replacing healthy tasks. Leave /health open, and make sure it reveals nothing.",
      q: { ask: "What should /health answer when the database is down?", options: ["503", "200", "401"], right: 0, why: "The API can't do its job." },
      remember: "/health: no sign-in, SELECT 1, 200 or 503. Point the task's healthCheck at it.",
      checks: {
        example: { prints: "200 {'status': 'ok'}" },
        slip: { prints: "401" },
      },
    },
    {
      short: "Deploy from GitHub Actions",
      head: "When tests pass on main, CI builds, pushes and deploys, with no AWS keys stored anywhere",
      concept: [
        "Add a deploy job to the workflow from lesson 43, with needs: test so it only runs after tests pass, and only on pushes to main. It signs in to AWS, builds and pushes the image tagged with the commit, puts the new image into the task definition, and updates the service.",
        "Sign in with OpenID Connect instead of access keys: an IAM role trusts GitHub for your repository only, and aws-actions/configure-aws-credentials exchanges a short-lived GitHub token for temporary AWS credentials. Nothing long-lived is stored in GitHub secrets.",
      ],
      why: "Deploying from your laptop depends on your laptop: its Docker, its credentials, whether you remembered to run the tests. CI deploys the same way every time, from what's in main.",
      whyCode: `deploy:
  needs: test
  if: github.ref == 'refs/heads/main'`,
      example: `  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: actions/checkout@v5
      - uses: aws-actions/configure-aws-credentials@v5
        with:
          role-to-assume: arn:aws:iam::123456789012:role/doc-api-deploy
          aws-region: ap-south-1
      - uses: aws-actions/amazon-ecr-login@v2
        id: ecr
      - run: |
          IMAGE=\${{ steps.ecr.outputs.registry }}/doc-api:\${{ github.sha }}
          docker build -t $IMAGE . && docker push $IMAGE
          echo "image=$IMAGE" >> $GITHUB_ENV
      - uses: aws-actions/amazon-ecs-render-task-definition@v1
        id: render
        with:
          task-definition: infra/task-definition.json
          container-name: api
          image: \${{ env.image }}
      - uses: aws-actions/amazon-ecs-deploy-task-definition@v2
        with:
          task-definition: \${{ steps.render.outputs.task-definition }}
          cluster: doc-api
          service: api
          wait-for-service-stability: true`,
      walk: [
        [[1, 2], "Only after tests pass, and only on main."],
        [[4, 5, 6], "Lets the job ask GitHub for a token to show AWS."],
        [[8, 9, 10, 11], "Swap it for temporary credentials of the deploy role."],
        [[14, 15, 16, 17], "Build and push, tagged with the full commit id."],
        [[18, 19, 20, 21, 22, 23], "Put the new image into the task definition."],
        [[24, 25, 26, 27, 28, 29], "Register it, update the service, and wait until the new task is healthy."],
      ],
      realTitle: "the role's trust policy",
      real: "The deploy role trusts GitHub's identity provider, but only for tokens from your repository's main branch.",
      realCode: `{
  "Effect": "Allow",
  "Principal": {"Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"},
  "Action": "sts:AssumeRoleWithWebIdentity",
  "Condition": {
    "StringEquals": {"token.actions.githubusercontent.com:aud": "sts.amazonaws.com"},
    "StringLike": {"token.actions.githubusercontent.com:sub": "repo:YOUR-NAME/doc-api:ref:refs/heads/main"}
  }
}`,
      realNote: "Replace YOUR-NAME. Without the sub condition, any GitHub repository could use your role.",
      uses: ["Every merge to main", "Rolling back by reverting a commit", "Teams where nobody deploys by hand"],
      slip: "You store an access key in GitHub secrets.",
      slipCode: `# GitHub secrets: AWS_ACCESS_KEY_ID=AKIA..., AWS_SECRET_ACCESS_KEY=...
# the key never expires; if it leaks from any workflow, it works until someone notices`,
      slipSee: "the key never expires",
      slipFix: "use OIDC with role-to-assume: credentials last an hour and only your repository can get them. Delete the stored key.",
      q: { ask: "Why use OIDC instead of access keys in CI?", options: ["Credentials are temporary and tied to your repository", "It's faster", "Keys don't work in Actions"], right: 0, why: "Nothing long-lived to leak." },
      remember: "deploy needs: test, on main. OIDC role, push the image, render the task definition, deploy and wait.",
      link: { name: "GitHub docs: configuring OpenID Connect in AWS", url: "https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws", time: "15 min" },
    },
  ],
  restText: "This completes week 10 and project 2: a document API live on AWS, with tests, containers, logs, health checks and automatic deploys.",
  later: [
    { name: "Week 11: AI and LLMs", why: "Adding AI features to what you've built.", when: "Week 11" },
    { name: "Alarms", why: "CloudWatch emailing you when errors rise; a small step from here." },
  ],
  skip: [
    { name: "Multi-region setups", why: "On this week's skip list." },
    { name: "Blue/green deployments", why: "ECS's rolling update is enough here." },
    { name: "Distributed tracing", why: "For many services calling each other; you have one." },
  ],
  exercise: {
    kind: "code",
    title: "A health check that tells the truth",
    text: "GET /health always says ok. Make it run SELECT 1 on the engine from get_engine, and answer 503 with {\"status\": \"database unavailable\"} if that fails. It must work without signing in.",
    file: "main.py",
    packages: ["fastapi", "sqlalchemy"],
    starter: `from fastapi import Depends, FastAPI
from fastapi.responses import JSONResponse
from sqlalchemy import create_engine, text

engine = create_engine("sqlite://")

def get_engine():
    return engine

app = FastAPI()

@app.get("/health")
def health(db=Depends(get_engine)):
    return {"status": "ok"}
`,
    answer: `from fastapi import Depends, FastAPI
from fastapi.responses import JSONResponse
from sqlalchemy import create_engine, text

engine = create_engine("sqlite://")

def get_engine():
    return engine

app = FastAPI()

@app.get("/health")
def health(db=Depends(get_engine)):
    try:
        with db.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:
        return JSONResponse({"status": "database unavailable"}, status_code=503)
    return {"status": "ok"}
`,
    hints: [
      "Open a connection with: with db.connect() as conn:, then conn.execute(text(\"SELECT 1\")).",
      "Wrap it in try / except Exception.",
      "In the except: return JSONResponse({\"status\": \"database unavailable\"}, status_code=503)",
    ],
    mode: "script",
    runLabel: "Check my API",
    runs: [{ checks: [
      { say: "With a working database, /health should answer 200 {\"status\": \"ok\"}, without signing in.", test: "(lambda r: r.status_code == 200 and r.json() == {'status': 'ok'})(client.get('/health'))" },
      { say: "When the database can't be reached, /health should answer 503.", test: "(app.dependency_overrides.update({get_engine: lambda: create_engine('sqlite:////no/such/folder/docs.db')}) or True) and client.get('/health').status_code == 503" },
      { say: "The 503 body should be {\"status\": \"database unavailable\"}.", test: "(app.dependency_overrides.update({get_engine: lambda: create_engine('sqlite:////no/such/folder/docs.db')}) or True) and client.get('/health').json() == {'status': 'database unavailable'}" },
      { say: "Check the database with a query: SELECT 1.", test: "'SELECT 1' in code.upper()" },
    ] }],
  },
  build: {
    title: "Finish project 2: live on AWS, deployed from GitHub",
    text: "Add logs, a health check and automatic deploys to doc-api. With this, the financial document management API is live on AWS with safe demo data: week 10's goal and project 2.",
    needsComputer: true,
    steps: "aws logs tail /ecs/doc-api --follow --profile doc-api-admin",
    tasks: [
      "Log JSON lines for uploads, logins and errors, with ids and never tokens",
      "Add /health with SELECT 1, and a healthCheck in the task definition",
      "Create the GitHub OIDC provider and a deploy role limited to your repository's main branch",
      "Add the deploy job to tests.yml, merge to main, and watch it deploy",
      "Load synthetic demo data only, check your budget, and add the live URL and an architecture diagram to the README",
    ],
    proof: { label: "Paste the live /health URL and the link to a green deploy run", help: "Your project 2 evidence." },
  },
  check: [
    { ask: "Why does /health run SELECT 1?", options: ["An API that can't reach its database can't do its job", "To warm up the cache", "AWS requires SQL"], right: 0, why: "503 lets AWS replace the task." },
    { ask: "What does needs: test do on the deploy job?", options: ["Deploys only if the test job passed", "Runs tests after deploying", "Nothing"], right: 0, why: "Broken code never ships." },
  ],
  explain: "Walk through what happens from merging a pull request to the new version serving requests, and how you'd know if it broke.",
  practice: [
    { ask: "Which command follows a log group live?", options: ["aws logs tail /ecs/doc-api --follow", "aws ecs logs", "docker logs"], right: 0, why: "Like docker compose logs -f." },
    { ask: "Should /health require a token?", options: ["No", "Yes", "Only on AWS"], right: 0, why: "AWS calls it without one." },
    { ask: "What does OIDC replace in CI?", options: ["Long-lived AWS access keys", "Tests", "Docker"], right: 0, why: "Temporary credentials instead." },
  ],
};
