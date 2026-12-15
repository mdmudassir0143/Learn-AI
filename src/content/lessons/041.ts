import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 41,
  title: "Writing a Dockerfile",
  skill: "Docker",
  topics: [
    {
      short: "Base image and layers",
      head: "A Dockerfile is a recipe for an image; each line adds a cached layer",
      concept: [
        "An image is a packaged filesystem: an operating system, Python, your libraries and your code. A container is an image running. The Dockerfile lists the steps to build the image, starting FROM a base image, such as python:3.13-slim, a small Debian with Python installed.",
        "Each instruction, FROM, WORKDIR, COPY, RUN, adds a layer, and Docker caches layers. When you rebuild, every layer is reused until the first line whose inputs changed; that line and all after it run again. The last line, CMD, is the command the container runs when it starts.",
      ],
      why: "\"It works on my machine\" goes away: the same image runs on your laptop, in CI and on AWS, with the same Python and the same libraries.",
      whyCode: `docker build -t doc-api .
docker run -p 8000:8000 doc-api`,
      example: `FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["fastapi", "run", "main.py", "--port", "8000"]`,
      walk: [
        [[0], "Start from a small image with Python 3.13."],
        [[1], "Work in /app inside the image; it's created if missing."],
        [[2, 3], "Install the libraries. --no-cache-dir keeps pip's download cache out of the image."],
        [[4], "Copy your code in."],
        [[5], "What runs when the container starts. fastapi run serves on all addresses, so it can be reached from outside."],
      ],
      realTitle: "building and running it",
      real: "-t names the image. -p 8000:8000 connects port 8000 on your computer to port 8000 in the container. After that, http://localhost:8000/docs works as before.",
      realCode: `$ docker build -t doc-api .
 => [2/5] WORKDIR /app                         0.0s
 => [3/5] COPY requirements.txt .              0.0s
 => [4/5] RUN pip install --no-cache-dir ...   21.4s
 => [5/5] COPY . .                             0.1s
$ docker run --rm -p 8000:8000 doc-api
INFO:     Uvicorn running on http://0.0.0.0:8000`,
      realNote: "--rm deletes the container when it stops; the image stays.",
      uses: ["Running the API the same way everywhere", "Deploying to AWS", "Running tests in CI"],
      slip: "You start the development server in the container.",
      slipCode: `CMD ["fastapi", "dev", "main.py"]
# docker run -p 8000:8000 doc-api, then in a browser:
# localhost:8000 → This site can't be reached`,
      slipSee: "This site can't be reached",
      slipFix: "fastapi dev listens only on 127.0.0.1, which inside a container means the container itself. Use fastapi run, which listens on 0.0.0.0.",
      q: { ask: "What's the difference between an image and a container?", options: ["An image is the package; a container is it running", "They're the same", "A container is a Dockerfile"], right: 0, why: "One image can run as many containers." },
      remember: "FROM a slim base, WORKDIR, COPY, RUN, CMD. Build with docker build -t name ., run with docker run -p.",
      link: { name: "FastAPI: FastAPI in containers", url: "https://fastapi.tiangolo.com/deployment/docker/", time: "15 min: read up to Build the Docker Image" },
    },
    {
      short: "Copy dependencies first",
      head: "Copy requirements.txt and install before copying your code, so rebuilds are fast",
      concept: [
        "Your code changes many times a day; requirements.txt rarely does. Copying requirements.txt alone and installing first means that layer stays cached: a code change only reruns COPY . ., which takes a second, instead of reinstalling every library.",
        "A .dockerignore file lists what COPY . . must leave out, like .gitignore: .venv (your laptop's libraries, wrong for Linux), .git, __pycache__, tests' leftovers, and above all .env, so secrets never end up inside the image.",
      ],
      why: "A Dockerfile in the wrong order makes every build take minutes, and a missing .dockerignore can ship your passwords inside an image anyone with access can open.",
      whyCode: `COPY . .
RUN pip install -r requirements.txt   # reinstalls everything on every code change`,
      example: `# .dockerignore
.venv
.git
__pycache__
.pytest_cache
.env
*.db`,
      walk: [
        [[1], "Your laptop's virtual environment: big, and built for your system, not the image's."],
        [[5], "Secrets stay out of the image."],
        [[6], "Local database files stay out too."],
      ],
      realTitle: "a rebuild after changing one file",
      real: "With dependencies first, changing main.py reuses the slow pip layer from the cache.",
      realCode: `$ docker build -t doc-api .
 => CACHED [3/5] COPY requirements.txt .
 => CACHED [4/5] RUN pip install --no-cache-dir -r requirements.txt
 => [5/5] COPY . .                             0.1s`,
      realNote: "CACHED means the layer was reused.",
      uses: ["Fast rebuilds", "Smaller images", "Keeping secrets out of images"],
      slip: "You copy everything before installing.",
      slipCode: `FROM python:3.13-slim
WORKDIR /app
COPY . .
RUN pip install --no-cache-dir -r requirements.txt
# change one line in main.py and rebuild:
#  => [4/4] RUN pip install ...   21.9s`,
      slipSee: "21.9s",
      slipFix: "any code change invalidates COPY . ., and every line after it reruns, including pip install. Copy requirements.txt and install first, then copy the rest.",
      q: { ask: "Why copy requirements.txt before the rest of the code?", options: ["So the install layer stays cached when code changes", "pip needs it to be first", "It makes the image run faster"], right: 0, why: "Layers rerun from the first change." },
      remember: "COPY requirements.txt, RUN pip install, then COPY . . — and a .dockerignore with .env in it.",
      link: { name: "Docker docs: build cache", url: "https://docs.docker.com/build/cache/", time: "10 min" },
    },
    {
      short: "Run as a non-root user",
      head: "Create a user in the image and switch to it before CMD",
      concept: [
        "By default, everything in a container runs as root. If someone finds a hole in your API, they get root inside the container, which makes breaking out or doing damage much easier.",
        "Add a normal user with RUN useradd --create-home app, and switch to it with USER app near the end, after installing libraries, which needs root, and before CMD. Your app only needs to read its code and listen on a port above 1024, which a normal user can do.",
      ],
      why: "It's one line, and it limits what an attacker can do if your app is ever compromised. Many hosting platforms and security reviews require it.",
      whyCode: `USER app`,
      example: `FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home app
USER app
EXPOSE 8000
CMD ["fastapi", "run", "main.py", "--port", "8000"]`,
      walk: [
        [[3], "Installing needs root, so it comes before USER."],
        [[5], "Make an ordinary user called app."],
        [[6], "Everything from here, including the app itself, runs as app."],
        [[7], "Documents which port the app uses."],
      ],
      realTitle: "checking who the container runs as",
      real: "docker run with a different command runs it in the image instead of CMD, handy for checking things.",
      realCode: `$ docker run --rm doc-api whoami
app
$ docker run --rm doc-api python -c "import fastapi; print(fastapi.__version__)"
0.136.1`,
      realNote: "If whoami prints root, the USER line is missing or too early.",
      uses: ["Every production image", "Passing security reviews", "Limiting damage"],
      slip: "You switch user before installing.",
      slipCode: `FROM python:3.13-slim
RUN useradd --create-home app
USER app
RUN pip install --no-cache-dir -r requirements.txt
# ERROR: Could not install packages due to an OSError: [Errno 13] Permission denied`,
      slipSee: "Permission denied",
      slipFix: "a normal user can't write to Python's system folders. Install as root first, and put USER app after the installs.",
      q: { ask: "Where does USER app go?", options: ["After installing, before CMD", "Right after FROM", "After CMD"], right: 0, why: "Installs need root; the app doesn't." },
      remember: "useradd, then USER app after installs and before CMD. Check with whoami.",
    },
  ],
  restText: "One small file now turns your API into something that runs the same anywhere.",
  later: [
    { name: "Running PostgreSQL next to it", why: "Docker Compose.", when: "Lesson 42" },
    { name: "Pushing the image to AWS", why: "ECR.", when: "Lesson 48" },
  ],
  skip: [
    { name: "Multi-stage builds", why: "Smaller images for compiled apps; slim is enough here." },
    { name: "Multi-platform images", why: "On this week's skip list." },
    { name: "Kubernetes", why: "On this week's skip list." },
  ],
  exercise: {
    kind: "order",
    title: "A Dockerfile that builds fast and runs safely",
    text: "Put the Dockerfile's lines in order: dependencies cached, code copied after, and not running as root.",
    items: [
      { code: "FROM python:3.13-slim", does: "Start from a small image with Python" },
      { code: "WORKDIR /app", does: "Work in /app" },
      { code: "COPY requirements.txt .", does: "Copy only the list of libraries" },
      { code: "RUN pip install --no-cache-dir -r requirements.txt", does: "Install them, as root, in a cached layer" },
      { code: "COPY . .", does: "Copy the code, which changes most often" },
      { code: "RUN useradd --create-home app", does: "Make an ordinary user" },
      { code: "USER app", does: "Switch to it" },
      { code: "CMD [\"fastapi\", \"run\", \"main.py\", \"--port\", \"8000\"]", does: "Start the API" },
    ],
    shown: [4, 7, 2, 6, 0, 3, 5, 1],
    hints: ["FROM is always first, and CMD last.", "requirements.txt and pip install come before copying the code.", "USER app goes after useradd and after the install."],
  },
  build: {
    title: "Put your document API in a container",
    text: "Write a Dockerfile and .dockerignore for doc-api, and run it with Docker.",
    needsComputer: true,
    steps: "# install Docker Desktop from docker.com\ndocker build -t doc-api .\ndocker run --rm -p 8000:8000 -e DATABASE_URL=\"postgresql+psycopg://$(whoami)@host.docker.internal:5432/docs\" doc-api",
    tasks: [
      "Install Docker Desktop and check docker --version works",
      "Write the Dockerfile from this lesson and a .dockerignore that includes .env and .venv",
      "Build it, then run it with DATABASE_URL pointing at your laptop's PostgreSQL via host.docker.internal",
      "Change one line of code, rebuild, and check pip install shows CACHED",
      "Check docker run --rm doc-api whoami prints app, then commit and push",
    ],
    proof: { label: "Paste the output of your second docker build", help: "The lines showing CACHED." },
  },
  check: [
    { ask: "You change main.py and rebuild. Which lines run again?", options: ["COPY . . and everything after it", "Every line", "Only CMD"], right: 0, why: "Layers before the change come from the cache." },
    { ask: "Why put .env in .dockerignore?", options: ["So secrets aren't copied into the image", "It's too big", "Docker can't read it"], right: 0, why: "Anyone with the image could read it." },
  ],
  explain: "Walk through your Dockerfile line by line and say why each line is where it is.",
  practice: [
    { ask: "What does docker run -p 8000:8000 do?", options: ["Connects your port 8000 to the container's", "Builds the image", "Sets the user"], right: 0, why: "Host port : container port." },
    { ask: "Why use fastapi run, not fastapi dev, in a container?", options: ["run listens on 0.0.0.0, so it can be reached", "dev is slower to build", "run needs no Python"], right: 0, why: "dev listens only inside the container." },
    { ask: "What does CACHED mean in a build?", options: ["The layer was reused", "The build failed", "The image was uploaded"], right: 0, why: "Nothing it depends on changed." },
  ],
};
