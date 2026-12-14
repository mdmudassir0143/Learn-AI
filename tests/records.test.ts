import { expect, test } from "vitest";
import { absorb, emptyState, load, markSent, merge, save, setFields, takeUnsent, type Store } from "@/lib/records";

const K = "lesson_progress|1", T1 = "2026-01-01T00:00:01.000Z", T2 = "2026-01-01T00:00:02.000Z";
const memory = (start: Record<string, string> = {}): Store => ({
  getItem: (k) => start[k] ?? null, setItem: (k, v) => { start[k] = v; }, removeItem: (k) => { delete start[k]; },
});

test("the newest change to a field wins, whichever device syncs last", () => {
  const phone = setFields(emptyState(), K, { note: "old", step: 1 }, T1);
  const merged = merge(phone, { [K]: { v: { note: "new", step: 0 }, at: { note: T2, step: "2025-01-01T00:00:00.000Z" } } });
  expect(merged.recs[K].v).toEqual({ note: "new", step: 1 });
  expect(takeUnsent(merged)[0].v).toEqual({ step: 1 });
});

test("a finished lesson stays finished", () => {
  let s = setFields(emptyState(), K, { finished_at: T1 }, T1);
  s = setFields(s, K, { finished_at: null }, T2);
  expect(s.recs[K].v.finished_at).toBe(T1);
  expect(merge(s, { [K]: { v: { finished_at: null }, at: { finished_at: T2 } } }).recs[K].v.finished_at).toBe(T1);
});

test("an edit made while sending is still waiting to be sent", () => {
  let s = setFields(emptyState(), K, { note: "a" }, T1);
  const sending = takeUnsent(s);
  s = setFields(s, K, { note: "ab" }, T1);
  s = markSent(s, sending);
  expect(takeUnsent(s)[0].v).toEqual({ note: "ab" });
  expect(takeUnsent(markSent(s, takeUnsent(s)))).toEqual([]);
});

test("saving and loading keeps everything", () => {
  const m = memory(), s = setFields(emptyState(), K, { note: "a" }, T1);
  expect(save(m, "x", s)).toBe(true);
  expect(load(m, "x")).toEqual(s);
});

test("damaged or full storage does not break the site", () => {
  for (const bad of ["{", "null", "[]", '{"recs":{"a":null},"unsent":{}}', '{"recs":5}']) expect(load(memory({ x: bad }), "x")).toEqual(emptyState());
  expect(save({ getItem: () => null, removeItem() {}, setItem() { throw new Error("full"); } }, "x", emptyState())).toBe(false);
});

test("work done before signing in is kept and sent", () => {
  const device = markSent(setFields(emptyState(), K, { note: "mine" }, T1), takeUnsent(setFields(emptyState(), K, { note: "mine" }, T1)));
  const account = absorb(emptyState(), device, true);
  expect(takeUnsent(account)).toEqual([{ key: K, v: { note: "mine" }, at: { note: T1 } }]);
  expect(absorb(emptyState(), device).unsent).toEqual({});
});
