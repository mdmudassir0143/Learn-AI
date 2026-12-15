import { expect, test } from "vitest";
import { CERTS, nextCert, weeksDone } from "@/lib/certs";
import { WEEKS } from "@/lib/course";

test("weeks count as done only in order, with every lesson finished", () => {
  const upTo = (n: number) => new Set(Array.from({ length: n }, (_, i) => i + 1));
  expect(weeksDone(WEEKS, new Set())).toBe(0);
  expect(weeksDone(WEEKS, upTo(3))).toBe(0);
  expect(weeksDone(WEEKS, upTo(4))).toBe(1);
  expect(weeksDone(WEEKS, new Set([...upTo(4), ...Array.from({ length: 20 }, (_, i) => i + 10)]))).toBe(1);
});

test("the next certification skips the ones passed or skipped", () => {
  expect(nextCert({})?.id).toBe("pcep");
  expect(nextCert({ pcep: "skipped", github: "passed" })?.id).toBe("claude-api");
  expect(nextCert(Object.fromEntries(CERTS.map((c) => [c.id, "skipped" as const])))).toBeUndefined();
});

test("certifications are in week order, with unique ids and official https links", () => {
  expect(CERTS.map((c) => c.week)).toEqual([...CERTS.map((c) => c.week)].sort((a, b) => a - b));
  expect(new Set(CERTS.map((c) => c.id)).size).toBe(CERTS.length);
  for (const c of CERTS) { expect(c.link).toMatch(/^https:\/\//); expect(c.id.length).toBeLessThanOrEqual(50); }
});
