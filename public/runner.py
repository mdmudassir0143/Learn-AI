"""Runs one exercise and says whether it is right. Used in the browser and by the tests."""
import builtins, contextlib, io, json, os, shutil, sys, tempfile, traceback

sys.dont_write_bytecode = True
os.environ["NO_COLOR"] = "1"
LIMIT = 20000  # characters of output kept


class _Output(io.StringIO):
    def write(self, text):
        if self.tell() < LIMIT:
            super().write(text)
        return len(text)


@contextlib.contextmanager
def _folder(files):
    before, path, modules = os.getcwd(), list(sys.path), set(sys.modules)
    folder = tempfile.mkdtemp()
    try:
        for name, text in files.items():
            with open(os.path.join(folder, name), "w") as f:
                f.write(text)
        os.chdir(folder)
        sys.path.insert(0, folder)
        yield folder
    finally:
        os.chdir(before)
        sys.path[:] = path
        for name in set(sys.modules) - modules:
            file = getattr(sys.modules[name], "__file__", None) or ""
            if file.startswith(folder):
                del sys.modules[name]
        shutil.rmtree(folder, ignore_errors=True)


def _explain(error, folder):
    """The learner's own lines and the error, without the runner's lines."""
    frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename.startswith(folder)]
    where = "".join(f"{os.path.basename(f.filename)}, line {f.lineno}: {f.line}\n" for f in frames)
    if isinstance(error, SyntaxError) and error.lineno:
        where = f"{os.path.basename(error.filename or '')}, line {error.lineno}: {(error.text or '').strip()}\n"
    lines = "".join(traceback.format_exception_only(type(error), error)).strip().splitlines()
    # Some libraries (Pydantic, SQLAlchemy, pytest) write messages over several lines, ending in web links.
    # Keep the whole message from the line naming the error, and drop the links. Syntax errors keep their last line.
    links = ("(Background on this error", "See https://", "For further information visit https://", "https://")
    lines = [line for line in lines if not line.strip().startswith(links)]
    # The line naming the error may start with its module, such as pydantic_core._pydantic_core.ValidationError: ...
    names = lambda line: line.split(":", 1)[0].rsplit(".", 1)[-1] == type(error).__name__ and ":" in line
    start = next((i for i, line in enumerate(lines) if names(line)), None)
    said = lines[start:] if start is not None and not isinstance(error, SyntaxError) else lines[-1:]
    return where + "\n".join(said)


def run_script(files, name, inputs=(), after=None):
    """Returns (variables, printed text, error text or None).
    after(space, output, error), if given, runs while the exercise's folder still exists, so checks can open files it made."""
    waiting, out, real_input = list(inputs), _Output(), builtins.input

    def fake_input(prompt=""):
        if not waiting:
            raise EOFError("Your code asked for more answers than this exercise gives.")
        value = waiting.pop(0)
        print(f"{prompt}{value}")
        return value

    with _folder(files) as folder:
        space = {"__name__": "__main__", "__file__": os.path.join(folder, name)}
        builtins.input = fake_input
        try:
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
                exec(compile(files[name], os.path.join(folder, name), "exec"), space)
            got = space, out.getvalue(), None
        except SystemExit:
            got = space, out.getvalue(), None
        except BaseException as error:
            got = space, out.getvalue(), _explain(error, folder)
        finally:
            builtins.input = real_input
        return after(*got) if after else got


def run_pytest(files, name):
    """Returns (pytest exit code, printed text)."""
    import pytest
    out = _Output()
    with _folder(files) as folder, contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        # The warning is about libraries loaded before pytest (anyio, for FastAPI), not the learner's code.
        code = pytest.main(["-q", "--tb=short", "--no-header", "--color=no", "-p", "no:cacheprovider",
                            "-W", "ignore::pytest.PytestAssertRewriteWarning", "--rootdir", folder, name])
    return int(code), out.getvalue().strip()


def _raises(func, *args, **kwargs):
    """For checks: the error a call raises, as "ValueError: message", or None if it doesn't raise."""
    try:
        func(*args, **kwargs)
    except Exception as error:
        return f"{type(error).__name__}: {error}"
    return None


def _passes(test, space):
    try:
        return bool(eval(test, {**space, "raises": _raises}))
    except Exception:
        return False


def run_exercise(spec_json):
    spec = json.loads(spec_json)
    name = spec["file"]
    files = {**spec.get("files", {}), name: spec["code"]}
    result = lambda ok, output, message: json.dumps({"ok": ok, "output": output, "message": message})

    if spec["mode"] == "pytest":
        code, output = run_pytest(files, name)
        if code == 5:
            return result(False, output, "pytest found no tests. Test names must start with test_.")
        if code != 0:
            return result(False, output, "A test failed. Read the last lines to see why.")
        for broken in spec.get("broken", []):
            if run_pytest({**files, **broken["files"]}, name)[0] == 0:
                return result(False, output, broken["say"])
        return result(True, output, "Correct.")

    def check(run):
        def after(space, output, error):
            if error:
                return output, (output + "\n" + error).strip(), "Your code stopped with an error. Read the last line first."
            space.update(out=output, code=spec["code"])
            if "fastapi" in spec.get("packages", []) and "app" in space:
                from fastapi.testclient import TestClient
                space["client"] = TestClient(space["app"])
            for c in run["checks"]:
                if not _passes(c["test"], space):
                    return output, output, c["say"]
            return output, None, None
        return after

    first = None
    for run in spec.get("runs") or [{"checks": []}]:
        output, shown, failed = run_script(files, name, run.get("inputs", []), check(run))
        if first is None:
            first = output
        if failed:
            return result(False, shown, failed)
    return result(True, first, "Correct.")


def use_packages(names_json):
    """Called after the packages are loaded. FastAPI's own TestClient needs threads, which the browser doesn't have,
    so fastapi.testclient.TestClient is swapped for a small one that calls the app directly. Learners write the same code."""
    if "fastapi" in json.loads(names_json):
        _install_testclient()


def _install_testclient():
    import json as _json
    from urllib.parse import urlsplit, urlencode
    import starlette.concurrency, fastapi.routing, fastapi.dependencies.utils, fastapi.testclient, starlette.testclient

    if getattr(fastapi.testclient, "_browser", False):
        return

    async def direct(func, *args, **kwargs):
        return func(*args, **kwargs)

    for module in (starlette.concurrency, fastapi.routing, fastapi.dependencies.utils):
        if hasattr(module, "run_in_threadpool"):
            module.run_in_threadpool = direct

    # Dependencies that yield (such as a database session) are entered and exited in a thread too.
    from contextlib import asynccontextmanager

    @asynccontextmanager
    async def direct_cm(cm):
        try:
            yield cm.__enter__()
        except Exception as e:
            if not cm.__exit__(type(e), e, e.__traceback__):
                raise
        else:
            cm.__exit__(None, None, None)

    fastapi.dependencies.utils.contextmanager_in_threadpool = direct_cm

    def drive(coro):
        try:
            while True:
                coro.send(None)
        except StopIteration as stop:
            return stop.value

    class Response:
        def __init__(self, status, headers, body):
            self.status_code, self.headers, self.content = status, headers, body
            self.text = body.decode()

        def json(self):
            return _json.loads(self.text)

    class TestClient:
        __test__ = False

        def __init__(self, app, headers=None, **_):
            self.app, self.base = app, dict(headers or {})

        def __enter__(self):
            return self

        def __exit__(self, *_):
            return False

        def request(self, method, url, json=None, headers=None, params=None, data=None):
            parts = urlsplit(url)
            query = urlencode(params) if params else parts.query
            body = _json.dumps(json).encode() if json is not None else urlencode(data).encode() if data else b""
            sent = {**self.base, **(headers or {})}
            if json is not None:
                sent.setdefault("content-type", "application/json")
            elif data:
                sent.setdefault("content-type", "application/x-www-form-urlencoded")
            scope = {"type": "http", "http_version": "1.1", "method": method.upper(), "path": parts.path, "raw_path": parts.path.encode(),
                     "query_string": query.encode(), "headers": [(k.lower().encode(), str(v).encode()) for k, v in sent.items()],
                     "client": ("testclient", 50000), "server": ("testserver", 80), "scheme": "http", "root_path": "", "app": self.app}
            state = {"read": False, "status": 500, "headers": [], "body": b""}

            async def receive():
                if state["read"]:
                    return {"type": "http.disconnect"}
                state["read"] = True
                return {"type": "http.request", "body": body, "more_body": False}

            async def send(message):
                if message["type"] == "http.response.start":
                    state["status"], state["headers"] = message["status"], message.get("headers", [])
                elif message["type"] == "http.response.body":
                    state["body"] += message.get("body", b"")

            drive(self.app(scope, receive, send))
            return Response(state["status"], {k.decode(): v.decode() for k, v in state["headers"]}, state["body"])

        def get(self, url, **kw): return self.request("GET", url, **kw)
        def post(self, url, **kw): return self.request("POST", url, **kw)
        def put(self, url, **kw): return self.request("PUT", url, **kw)
        def patch(self, url, **kw): return self.request("PATCH", url, **kw)
        def delete(self, url, **kw): return self.request("DELETE", url, **kw)

    fastapi.testclient.TestClient = starlette.testclient.TestClient = TestClient
    fastapi.testclient._browser = True
