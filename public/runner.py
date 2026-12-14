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
    return where + "".join(traceback.format_exception_only(type(error), error)).strip().splitlines()[-1]


def run_script(files, name, inputs=()):
    """Returns (variables, printed text, error text or None)."""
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
            return space, out.getvalue(), None
        except SystemExit:
            return space, out.getvalue(), None
        except BaseException as error:
            return space, out.getvalue(), _explain(error, folder)
        finally:
            builtins.input = real_input


def run_pytest(files, name):
    """Returns (pytest exit code, printed text)."""
    import pytest
    out = _Output()
    with _folder(files) as folder, contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
        code = pytest.main(["-q", "--tb=short", "--no-header", "--color=no", "-p", "no:cacheprovider", "--rootdir", folder, name])
    return int(code), out.getvalue().strip()


def _passes(test, space):
    try:
        return bool(eval(test, dict(space)))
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

    first = None
    for run in spec.get("runs") or [{"checks": []}]:
        space, output, error = run_script(files, name, run.get("inputs", []))
        if first is None:
            first = output
        if error:
            return result(False, (output + "\n" + error).strip(), "Your code stopped with an error. Read the last line first.")
        space.update(out=output, code=spec["code"])
        for check in run["checks"]:
            if not _passes(check["test"], space):
                return result(False, output, check["say"])
    return result(True, first, "Correct.")
