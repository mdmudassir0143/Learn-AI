import type { Lesson } from "@/lib/types";

const compose = `services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: devpassword
      POSTGRES_DB: docs
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d docs"]
      interval: 2s
      retries: 15
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql+psycopg://app:devpassword@db:5432/docs
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:`;

export const lesson: Lesson = {
  n: 42,
  title: "Running the API and database with Compose",
  skill: "Docker",
  topics: [
    {
      short: "Two services in one file",
      head: "compose.yaml describes every container your app needs; one command starts them all",
      concept: [
        "Your API needs PostgreSQL. Instead of installing it on every laptop, compose.yaml lists both as services: db from the official postgres image, and api built from your Dockerfile. docker compose up starts both, on a private network where each service can reach the others by name.",
        "So inside the api container, the database's host is db, not localhost: DATABASE_URL is postgresql+psycopg://app:devpassword@db:5432/docs. Only ports listed under ports are reachable from your computer.",
      ],
      why: "A new teammate, or CI, or you on a new laptop, runs one command and has the whole app working, with the same PostgreSQL version as production.",
      whyCode: `docker compose up --build`,
      example: compose,
      walk: [
        [[1, 2], "The database, from the official PostgreSQL 17 image."],
        [[3, 4, 5, 6], "The image creates this user, password and database on first start. A password like this is fine on your laptop only."],
        [[13, 14], "The API, built from the Dockerfile in this folder."],
        [[15, 16], "Your computer's port 8000 reaches the API."],
        [[17, 18], "db is the database service's name, used as its host."],
      ],
      realTitle: "everyday commands",
      real: "These cover most days: start in the background, see what's running, read logs, run a command in a container, and stop.",
      realCode: `docker compose up -d --build     # build and start in the background
docker compose ps                # what's running, and whether it's healthy
docker compose logs -f api       # follow the API's logs
docker compose exec db psql -U app docs   # psql inside the database container
docker compose down              # stop and remove the containers`,
      realNote: "exec runs a command in a container that's already running.",
      uses: ["Local development", "Running tests with a real PostgreSQL", "Onboarding a teammate"],
      slip: "You use localhost for the database inside the container.",
      slipCode: `DATABASE_URL: postgresql+psycopg://app:devpassword@localhost:5432/docs
# api-1  | connection to server at "127.0.0.1", port 5432 failed: Connection refused`,
      slipSee: "Connection refused",
      slipFix: "inside a container, localhost is that container itself, and PostgreSQL isn't in it. Use the service's name: @db:5432.",
      q: { ask: "Inside the api container, what's the database's host?", options: ["db, the service name", "localhost", "127.0.0.1"], right: 0, why: "Services reach each other by name." },
      remember: "One service per container. Inside Compose, reach other services by name.",
      link: { name: "Docker docs: Compose quickstart", url: "https://docs.docker.com/compose/gettingstarted/", time: "15 min" },
    },
    {
      short: "Volumes for data",
      head: "A named volume keeps the database's files when containers are removed",
      concept: [
        "A container's own files disappear when the container is removed, which happens on every docker compose down. For PostgreSQL that would mean an empty database every time.",
        "A named volume, pgdata here, is storage Docker keeps separately. Mounting it at /var/lib/postgresql/data, where PostgreSQL 17 keeps its files, means the data survives down and up. docker compose down -v removes volumes too, which is how you deliberately start fresh.",
      ],
      why: "Without a volume, every restart wipes your test documents and users. With one, you choose when to start over.",
      whyCode: `volumes:
  - pgdata:/var/lib/postgresql/data`,
      example: `docker compose up -d
docker compose exec db psql -U app docs -c "CREATE TABLE notes (t text); INSERT INTO notes VALUES ('kept');"
docker compose down
docker compose up -d
docker compose exec db psql -U app docs -c "SELECT * FROM notes;"
#   t
# ------
#  kept`,
      walk: [
        [[1], "Add a row."],
        [[2, 3], "Remove the containers and start new ones."],
        [[4, 5, 6, 7], "The row is still there, because it lives in the volume."],
      ],
      realTitle: "seeing and removing volumes",
      real: "Volumes are named after the project folder and the volume. List them to see what's taking space, and remove one to reset the database.",
      realCode: `docker volume ls
# DRIVER    VOLUME NAME
# local     doc-api_pgdata
docker compose down -v    # removes doc-api_pgdata: the database starts empty next time`,
      realNote: "Only use -v when you mean to delete the data.",
      uses: ["Keeping development data", "Resetting to a clean database", "Uploaded files in development"],
      slip: "You add -v out of habit.",
      slipCode: `docker compose down -v
docker compose up -d
docker compose exec db psql -U app docs -c "SELECT * FROM notes;"
# ERROR:  relation "notes" does not exist`,
      slipSee: "relation \"notes\" does not exist",
      slipFix: "-v deleted the volume and every table in it. Use plain docker compose down to keep data.",
      q: { ask: "Which command keeps the database's data?", options: ["docker compose down", "docker compose down -v", "Neither"], right: 0, why: "-v removes volumes." },
      remember: "Database files in a named volume. down keeps it; down -v deletes it.",
    },
    {
      short: "Wait until the database is healthy",
      head: "A healthcheck says when PostgreSQL is ready; depends_on waits for it",
      concept: [
        "PostgreSQL takes a few seconds to start accepting connections. depends_on: db alone only waits for the container to start, so the API can try to connect too early and crash.",
        "A healthcheck runs a command repeatedly, here pg_isready, which succeeds once the database accepts connections. depends_on with condition: service_healthy then starts the API only after that. docker compose ps shows healthy when it's ready.",
      ],
      why: "Without it, the API fails on a fresh start some of the time, depending on how fast your computer is: the worst kind of bug to chase.",
      whyCode: `depends_on:
  db:
    condition: service_healthy`,
      example: `healthcheck:
  test: ["CMD-SHELL", "pg_isready -U app -d docs"]
  interval: 2s
  retries: 15

# docker compose ps
# NAME           STATUS
# doc-api-db-1   Up 6 seconds (healthy)
# doc-api-api-1  Up 1 second`,
      walk: [
        [[1], "The command to run inside the db container."],
        [[2, 3], "Every 2 seconds, up to 15 times."],
        [[7, 8], "The API started after the database became healthy."],
      ],
      realTitle: "migrations before the API starts",
      real: "Once the database is healthy, run migrations, then the API. A small start script in the image does both, as lesson 32 suggested.",
      realCode: `# start.sh
alembic upgrade head
exec fastapi run main.py --port 8000

# in the Dockerfile
CMD ["sh", "start.sh"]`,
      realNote: "exec makes fastapi replace the shell, so it receives stop signals directly.",
      uses: ["Any app with a database", "Tests in CI", "Services that need others first"],
      slip: "depends_on without a condition.",
      slipCode: `depends_on:
  - db
# api-1  | psycopg.OperationalError: connection failed: ... the database system is starting up`,
      slipSee: "the database system is starting up",
      slipFix: "the container had started, but PostgreSQL wasn't ready. Add a healthcheck to db and condition: service_healthy to depends_on.",
      q: { ask: "What does condition: service_healthy wait for?", options: ["The service's healthcheck to pass", "The container to start", "The image to download"], right: 0, why: "Started isn't the same as ready." },
      remember: "healthcheck with pg_isready, and depends_on: condition: service_healthy.",
    },
  ],
  restText: "With Compose, your whole backend starts with one command, the same on every computer.",
  later: [
    { name: "Running tests on every push", why: "With PostgreSQL as a service in CI.", when: "Lesson 43" },
    { name: "Real passwords", why: "Keeping them out of compose.yaml.", when: "Lesson 44" },
  ],
  skip: [
    { name: "Kubernetes", why: "On this week's skip list." },
    { name: "Compose profiles and overrides", why: "Useful for bigger setups." },
    { name: "Docker networks by hand", why: "Compose makes one for you." },
  ],
  exercise: {
    kind: "order",
    title: "Start the stack from nothing",
    text: "You've just cloned doc-api on a new laptop with Docker installed. Put the steps in order to get it running with an up-to-date database.",
    items: [
      { code: "cd doc-api", does: "Go into the project folder" },
      { code: "docker compose up -d --build", does: "Build the API image and start both services" },
      { code: "docker compose ps", does: "Wait until db shows healthy" },
      { code: "docker compose exec api alembic upgrade head", does: "Create the tables with migrations" },
      { code: "open http://localhost:8000/docs", does: "Try the API" },
      { code: "docker compose down", does: "Stop for the day, keeping the data" },
    ],
    shown: [3, 0, 5, 1, 4, 2],
    hints: ["Go into the folder with compose.yaml first.", "Migrations need a healthy database.", "Stopping is last, and without -v."],
  },
  build: {
    title: "Compose for your document API",
    text: "Run your API and PostgreSQL together with Docker Compose, with migrations applied on start.",
    needsComputer: true,
    steps: "docker compose up -d --build\ndocker compose ps\ndocker compose logs -f api",
    tasks: [
      "Write compose.yaml with db and api services, a pgdata volume and a healthcheck",
      "Add start.sh that runs alembic upgrade head, then the API",
      "Start it, create a document in /docs, run docker compose down and up, and check it's still there",
      "Add the commands a new teammate needs to the README",
      "Commit and push",
    ],
    proof: { label: "Paste the output of docker compose ps", help: "db should be healthy." },
  },
  check: [
    { ask: "Why does the API's DATABASE_URL use @db and not @localhost?", options: ["Inside Compose, services reach each other by name", "localhost is slower", "PostgreSQL requires it"], right: 0, why: "localhost is the container itself." },
    { ask: "Why give PostgreSQL a named volume?", options: ["So data survives the containers being removed", "To make it faster", "Compose requires one"], right: 0, why: "Container files disappear on down." },
  ],
  explain: "Explain what happens, in order, when you run docker compose up on your project for the first time.",
  practice: [
    { ask: "What does docker compose down -v also remove?", options: ["Volumes, and so the database's data", "Images", "Nothing else"], right: 0, why: "Use it only to reset." },
    { ask: "Which command checks if PostgreSQL is ready?", options: ["pg_isready", "psql --ready", "docker ps"], right: 0, why: "Used in the healthcheck." },
    { ask: "What does docker compose exec do?", options: ["Runs a command in a running container", "Builds an image", "Starts a new service"], right: 0, why: "Handy for psql and migrations." },
  ],
};
