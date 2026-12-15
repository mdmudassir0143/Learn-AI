import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, test } from "vitest";

const A = "00000000-0000-0000-0000-00000000000a", B = "00000000-0000-0000-0000-00000000000b";
const db = new PGlite();

beforeAll(async () => {
  // The parts of Supabase the migration relies on.
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated; insert into auth.users values ('${A}'), ('${B}');
    alter default privileges in schema public grant all on tables to anon, authenticated;`);
  await db.exec(readFileSync("supabase/migrations/001_learning.sql", "utf8"));
  await db.exec(readFileSync("supabase/migrations/002_certifications.sql", "utf8"));
});

const as = <T>(user: string | null, sql: string) => db.transaction(async (t) => {
  await t.exec(`set local role ${user ? "authenticated" : "anon"}; set local app.uid = '${user ?? ""}'`);
  return (await t.query<T>(sql)).rows;
});
const save = (user: string, lesson: number, fields: Record<string, string>, time: string) => {
  const names = Object.keys(fields), at = JSON.stringify(Object.fromEntries(names.map((n) => [n, time])));
  return as(user, `insert into lesson_progress (lesson, ${names}, changed_at) values (${lesson}, ${Object.values(fields)}, '${at}')
    on conflict (user_id, lesson) do update set ${names.map((n) => `${n} = excluded.${n}`)}, changed_at = excluded.changed_at`);
};
const row = async (user: string, lesson: number) => (await as<Record<string, unknown>>(user, `select * from lesson_progress where lesson = ${lesson}`))[0];

test("one account cannot see, change or add to another's data", async () => {
  await save(A, 1, { note: "'private'" }, "2026-01-01T00:00:00.000Z");
  for (const t of ["profiles", "lesson_progress", "practice_answers", "week_reviews", "project_evidence", "certifications"]) {
    expect(await as(B, `select * from ${t}`)).toEqual([]);
    await expect(as(null, `select * from ${t}`)).rejects.toThrow("permission denied");
  }
  expect(await as(B, "update lesson_progress set note = 'x' returning 1")).toEqual([]);
  expect(await as(B, "delete from lesson_progress returning 1")).toEqual([]);
  await expect(as(B, `insert into lesson_progress (user_id, lesson) values ('${A}', 2)`)).rejects.toThrow("row-level security");
  expect((await row(A, 1)).note).toBe("private");
});

test("a late, older change is ignored, and other fields in it still count", async () => {
  await save(A, 3, { note: "'newer'" }, "2026-01-02T00:00:00.000Z");
  await save(A, 3, { note: "'older'", step: "2" }, "2026-01-01T00:00:00.000Z");
  expect(await row(A, 3)).toMatchObject({ note: "newer", step: 2, changed_at: { note: "2026-01-02T00:00:00.000Z", step: "2026-01-01T00:00:00.000Z" } });
  await save(A, 3, { note: "'newest'" }, "2026-01-03T00:00:00.000Z");
  expect(await row(A, 3)).toMatchObject({ note: "newest", step: 2 });
});

test("finished stays finished", async () => {
  await save(A, 4, { finished_at: "'2026-01-01'" }, "2026-01-01T00:00:00.000Z");
  await save(A, 4, { finished_at: "null" }, "2026-01-05T00:00:00.000Z");
  expect((await row(A, 4)).finished_at).not.toBeNull();
});

test("deleting an account deletes its data", async () => {
  await db.exec(`delete from auth.users where id = '${A}'`);
  expect((await db.query("select * from lesson_progress")).rows).toEqual([]);
});

test("a certification can only be passed or skipped", async () => {
  const add = (status: string) => as(B, `insert into certifications (item, status, changed_at) values ('aws-aif', '${status}', '{}') on conflict (user_id, item) do update set status = excluded.status returning status`);
  expect(await add("skipped")).toEqual([{ status: "skipped" }]);
  expect(await add("passed")).toEqual([{ status: "passed" }]);
  await expect(add("maybe")).rejects.toThrow("check constraint");
});
