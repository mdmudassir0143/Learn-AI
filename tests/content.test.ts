import { execFileSync, execSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { LESSONS } from "@/content";
import { planned } from "@/lib/course";
import type { CodeCheck, Question } from "@/lib/types";
import { exercise, pytest, script } from "./python";

async function run(code: string, c: CodeCheck) {
  const [out, error] = await script({ ...c.files, "main.py": code }, "main.py", c.inputs);
  if (c.error) expect(error).toContain(c.error);
  else expect(error).toBeNull();
  if (c.prints !== undefined) expect(out.trim()).toBe(c.prints);
}

for (const l of LESSONS) describe(`lesson ${l.n}`, () => {
  test("matches the plan and is complete", () => {
    expect(planned(l.n).title).toBe(l.title);
    expect(l.topics).toHaveLength(3);
    const all: Question[] = [...l.topics.map((t) => t.q), ...l.check, ...l.practice];
    for (const q of all) {
      expect(q.options.length, q.ask).toBeGreaterThan(1);
      expect(q.options[q.right], q.ask).toBeTruthy();
      expect(new Set(q.options).size, q.ask).toBe(q.options.length);
    }
    expect(l.practice.length).toBeGreaterThanOrEqual(2);
    for (const t of l.topics) {
      const lines = t.example.split("\n");
      for (const [at, what] of t.walk) { for (const i of at) expect(lines[i]?.trim(), `${t.head}: ${what}`).toBeTruthy(); }
      expect(t.uses).toHaveLength(3);
      expect(t.concept.length).toBeGreaterThanOrEqual(2);
    }
  });

  for (const t of l.topics) for (const part of ["example", "real", "slip"] as const) {
    const c = t.checks?.[part];
    if (c) test(`${t.short}: ${part} code does what the lesson says`, () => run({ example: t.example, real: t.realCode, slip: t.slipCode }[part], c));
  }

  const e = l.exercise;
  if (e.kind === "code") {
    test("loads every library its code imports", () => {
      const text = [e.starter, e.answer, ...Object.values(e.files ?? {})].join("\n");
      for (const lib of ["fastapi", "httpx", "sqlalchemy", "bcrypt"] as const) if (new RegExp(`^\\s*(import|from) ${lib}\\b`, "m").test(text)) expect(e.packages, lib).toContain(lib);
    });
    test("the answer passes and the starting code does not", async () => {
      expect(await exercise(e, e.answer)).toMatchObject({ ok: true });
      expect((await exercise(e, e.starter)).ok).toBe(false);
    });
  } else test("the steps start mixed up", () => {
    expect([...e.shown].sort()).toEqual(e.items.map((_, i) => i));
    expect(e.shown).not.toEqual(e.items.map((_, i) => i));
  });
});

test("lesson 18 and 19 examples run", async () => {
  const [a, b] = [18, 19].map((n) => LESSONS.find((l) => l.n === n)!.topics);
  const setup = `import csv, pytest
class Reply:
    def __init__(self, code): self.status_code = code
class TestClient:
    __test__ = False
    def __init__(self, app): pass
    def get(self, url): return Reply(200 if url == "/invoices/1" else 404)
app = None
class Account:
    def __init__(self, balance): self.balance = balance
    def withdraw(self, amount):
        if amount > self.balance: raise ValueError
        self.balance -= amount
def export_csv(rows, file):
    with open(file, "w", newline="") as f:
        w = csv.DictWriter(f, ["id", "total"]); w.writeheader(); w.writerows(rows)
`;
  const [code, out] = await pytest({ "test_all.py": [setup, ...a.map((t) => t.example), ...a.map((t) => t.realCode)].join("\n\n") }, "test_all.py");
  expect(out).toContain("9 passed");
  expect(code).toBe(0);
  for (const t of a) {
    const r = await pytest({ "test_slip.py": `import pytest\n@pytest.fixture\ndef basket():\n    return ["rice", "dal"]\n${t.slipCode.startsWith("file") ? "def test_x(tmp_path):\n    " + t.slipCode : t.slipCode}` }, "test_slip.py");
    expect(r[1]).toContain(t.slipSee);
  }
  const split = (text: string) => Object.fromEntries([...text.matchAll(/# (\w+\.py)\n([\s\S]*?)(?=\n# \w+\.py\n|$)/g)].map((m) => [m[1], m[2]]));
  expect((await script(split(b[0].example), "shop.py"))[0]).toBe("110\n");
  expect((await script({ ...split(b[1].example), "expenses.json": "[1, 2]" }, "tracker.py"))[0]).toBe("2\n");
  expect((await script({ "tracker.py": b[2].example }, "tracker.py"))[0]).toBe("Expense tracker\n");
  expect((await script(split(b[2].realCode), "api.py"))[0]).toBe("");
});

test("lesson 3: the Git steps work in this order, and the errors are real", () => {
  const l = LESSONS.find((x) => x.n === 3)!;
  const home = mkdtempSync(join(tmpdir(), "git-")), repo = join(home, "work"), hub = join(home, "hub.git");
  const env = { ...process.env, HOME: home, GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "L", GIT_AUTHOR_EMAIL: "l@example.com", GIT_COMMITTER_NAME: "L", GIT_COMMITTER_EMAIL: "l@example.com" };
  const sh = (c: string, cwd = repo) => execSync(c, { cwd, env, encoding: "utf8", stdio: "pipe" });
  const fails = (c: string) => { try { sh(c); return ""; } catch (e) { const x = e as { stdout: string; stderr: string }; return x.stdout + x.stderr; } };
  execFileSync("mkdir", [repo]);
  sh(`git init --bare -b main ${hub}`, home);
  writeFileSync(join(repo, "tracker.py"), "print(1)\n");
  for (const c of l.build.steps!.split("\n").filter((x) => /^(git|echo)/.test(x))) sh(c.replace(/https:\S+/, hub));
  sh("git switch main");
  writeFileSync(join(repo, "tracker.py"), "print(2)\n");
  expect(fails('git commit -m "Add total"')).toContain(l.topics[0].slipSee);
  if (l.exercise.kind !== "order") throw new Error("expected an order exercise");
  for (const { code } of l.exercise.items) {
    if (code.startsWith("git push")) expect(fails("git push")).toContain(l.topics[1].slipSee);
    if (code.startsWith("git")) sh(code);
    else sh(`git clone -q ${hub} other && cd other && git merge -q origin/add-total && git push -q`, home);
  }
  expect(sh("git show main:tracker.py")).toBe("print(2)\n");
});
