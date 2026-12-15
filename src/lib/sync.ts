import type { SupabaseClient } from "@supabase/supabase-js";
import { keyOf, splitKey, TABLES, type Change, type Rec, type Table } from "./records";

/** The column that tells one record from another. Profiles have one row for each person. */
const ID: Record<Table, string | null> = {
  profiles: null, lesson_progress: "lesson", practice_answers: "id", week_reviews: "week", project_evidence: "item", certifications: "item",
};
const PAGE = 1000;

export async function pull(db: SupabaseClient): Promise<Record<string, Rec>> {
  const recs: Record<string, Rec> = {};
  await Promise.all(TABLES.map(async (table) => {
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await db.from(table).select("*").order(ID[table] ?? "user_id").range(from, from + PAGE - 1);
      if (error) throw error;
      for (const { changed_at, ...v } of data) {
        const at = changed_at as Record<string, string>;
        recs[keyOf(table, ID[table] ? v[ID[table]] : "me")] = { v: Object.fromEntries(Object.keys(at).map((f) => [f, v[f]])), at };
      }
      if (data.length < PAGE) return;
    }
  }));
  return recs;
}

export async function push(db: SupabaseClient, user: string, changes: Change[]): Promise<void> {
  for (const { key, v, at } of changes) {
    const [table, id] = splitKey(key), column = ID[table];
    const { error } = await db.from(table).upsert(
      { ...v, changed_at: at, user_id: user, ...(column ? { [column]: id } : {}) },
      { onConflict: column ? `user_id,${column}` : "user_id" },
    );
    if (error) throw error;
  }
}
