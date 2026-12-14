import { expect, test } from "vitest";
import { exercise } from "./python";

const runs = [{ inputs: ["4"], checks: [{ say: "Print double the number.", test: "'8' in out" }] }, { inputs: ["10"], checks: [{ say: "Use the typed number.", test: "'20' in out" }] }];

test("right, wrong and fixed answers", async () => {
  expect(await exercise({ runs }, 'print(int(input("Number: ")) * 2)')).toMatchObject({ ok: true, output: "Number: 4\n8\n" });
  expect((await exercise({ runs }, "input(); print(8)")).message).toBe("Use the typed number.");
});

test("errors show the learner's line, not ours", async () => {
  const r = await exercise({ runs }, "x = 1\nprint(x + input())");
  expect(r.ok).toBe(false);
  expect(r.output).toContain("main.py, line 2");
  expect(r.output).toContain("TypeError");
  expect(r.output).not.toContain("runner");
  expect((await exercise({}, "if True\n  pass")).output).toContain("line 1");
});

test("asking for too many answers is explained", async () => {
  expect((await exercise({ runs }, "input(); input()")).output).toContain("more answers than this exercise gives");
});

test("one run does not affect the next", async () => {
  await exercise({ files: { "helper.py": "x = 1" } }, "import helper");
  const r = await exercise({ files: { "helper.py": "x = 2" }, runs: [{ checks: [{ say: "", test: "helper.x == 2" }] }] }, "import helper");
  expect(r.ok).toBe(true);
  expect((await exercise({}, "print(helper)")).ok).toBe(false);
});

test("huge output is cut", async () => {
  expect((await exercise({}, "for i in range(100000): print(i)")).output.length).toBeLessThan(21000);
});

test("a test that checks nothing is caught", async () => {
  const e = { mode: "pytest" as const, file: "test_a.py", files: { "a.py": "def two():\n    return 2" }, broken: [{ files: { "a.py": "def two():\n    return 3" }, say: "Add a check." }] };
  expect((await exercise(e, "from a import two\ndef test_two():\n    assert two() == 2")).ok).toBe(true);
  expect((await exercise(e, "from a import two\ndef test_two():\n    two()")).message).toBe("Add a check.");
  expect((await exercise(e, "x = 1")).message).toContain("no tests");
  expect((await exercise(e, "def test_x():\n    assert 1 == 2")).output).toContain("assert 1 == 2");
});
