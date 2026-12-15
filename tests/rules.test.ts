import { expect, test } from "vitest";
import { TOTAL, WEEKS, withProduct } from "@/lib/course";
import { canFinish, daysUntilNext, duePractice, EMPTY, isOpen, nextLesson, pickPractice, skillLevels, stepDone } from "@/lib/rules";
import type { Lesson, Progress } from "@/lib/types";

const q = { ask: "?", options: ["a", "b"], right: 1, why: "" };
const lesson = (n: number, skill = "S") => ({ n, skill, topics: [{ q }, { q }], build: { tasks: ["x"], proof: { label: "", help: "" } }, check: [q], practice: [q, q] }) as unknown as Lesson;
const all: Progress = { ...EMPTY, answers: { t0: 1, t1: 1, c0: 1 }, code_done: true, tasks: { 0: true }, proof: "x", explanation: "x" };
const done: Progress = { ...all, finished_at: "2026-01-01" };
const ans = (correct: boolean, i: number, question = "1-0") => ({ question, correct, answered_at: "2026-01-0" + i });

test("the plan has 130 numbered lessons with three topics each", () => {
  const ls = WEEKS.flatMap((w) => w.lessons);
  expect(TOTAL).toBe(130);
  expect(ls.map((l) => l.n)).toEqual(Array.from({ length: 130 }, (_, i) => i + 1));
  expect(ls.every((l) => l.know.length === 3)).toBe(true);
  expect(WEEKS).toHaveLength(27);
});

test("a wrong answer does not complete Learn", () => {
  expect(stepDone(lesson(1), { ...all, answers: { t0: 1, t1: 0 } }, 0)).toBe(false);
  expect(stepDone(lesson(1), all, 0)).toBe(true);
});

test("finishing needs every step, real words and the lesson before", () => {
  const l = lesson(2), prev = new Set([1]);
  expect(canFinish(l, all, prev)).toBe(true);
  expect(canFinish(l, all, new Set())).toBe(false);
  expect(canFinish(l, { ...all, explanation: "  " }, prev)).toBe(false);
  expect(canFinish(l, { ...all, proof: "" }, prev)).toBe(false);
  expect(canFinish(l, { ...all, code_done: false }, prev)).toBe(false);
});

test("lessons open in order", () => {
  expect(isOpen(1, new Set())).toBe(true);
  expect(isOpen(3, new Set([1]))).toBe(false);
  expect(nextLesson(new Set([1, 2]))).toBe(3);
});

test("skill levels follow lessons and practice", () => {
  const ls = [lesson(1)], level = (p: Progress, a: ReturnType<typeof ans>[] = []) => skillLevels(ls, { 1: p }, a)[0].level;
  expect(level(EMPTY)).toBe(0);
  expect(level({ ...EMPTY, topic: 1 })).toBe(1);
  expect(level(done)).toBe(3);
  expect(level({ ...done, answer_shown: true })).toBe(2);
  expect(level(done, [ans(true, 1), ans(true, 2)])).toBe(4);
  expect(level(done, [ans(false, 1), ans(true, 2), ans(false, 3)])).toBe(3);
  expect(level(done, [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ans(false, i)))).toBe(1);
  expect(level(done, [ans(true, 1, "11-0"), ans(true, 2, "11-1")])).toBe(3);
});

test("practice only uses finished lessons and asks the oldest first", () => {
  const ls = [lesson(1), lesson(2)];
  expect(pickPractice(ls, {}, [])).toEqual([]);
  expect(pickPractice(ls, { 1: done }, [ans(true, 1)]).map((p) => p.id)).toEqual(["1-1", "1-0"]);
});

test("each learner's own product name is shown", () => {
  expect(withProduct("Production AI and {product}", " Acme ")).toBe("Production AI and Acme");
  expect(withProduct("{product} component", "")).toBe("your product component");
});

test("practice counts only questions that are due", () => {
  const ls = [lesson(1), lesson(2)], now = Date.parse("2026-01-10T12:00:00Z");
  const at = (question: string, day: string) => ({ question, correct: true, answered_at: `2026-01-${day}T12:00:00Z` });
  expect(duePractice(ls, {}, [], now)).toBe(0);
  expect(duePractice(ls, { 1: done, 2: done }, [], now)).toBe(4);
  expect(duePractice(ls, { 1: done, 2: done }, [at("1-0", "10"), at("1-1", "09"), at("2-0", "10")], now)).toBe(1);
  expect(duePractice(ls, { 1: done }, [at("1-0", "07"), at("1-1", "10")], now)).toBe(1);
});

test("a round can stick to one skill, and says when the next questions come back", () => {
  const ls = [lesson(1), { ...lesson(2), skill: "Other" }], now = Date.parse("2026-01-10T12:00:00Z");
  const at = (question: string, day: string) => ({ question, correct: true, answered_at: `2026-01-${day}T12:00:00Z` });
  const both = { 1: done, 2: done };
  expect(pickPractice(ls, both, [], 10, "Other").map((p) => p.lesson)).toEqual([2, 2]);
  expect(daysUntilNext(ls, both, [], now)).toBeNull();
  expect(daysUntilNext(ls, both, [at("1-0", "09"), at("2-0", "10")], now)).toBe(2);
  expect(daysUntilNext(ls, both, [at("1-0", "09"), at("1-1", "09"), at("2-0", "09"), at("2-1", "09")], now + 47 * 3_600_000)).toBe(1);
});
