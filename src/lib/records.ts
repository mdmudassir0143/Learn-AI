// Everything a learner saves is a record: field values, plus the time each field last changed.
// The newest change to a field wins, so two devices can be used in any order.

export const TABLES = ["profiles", "lesson_progress", "practice_answers", "week_reviews", "project_evidence", "certifications"] as const;
export type Table = (typeof TABLES)[number];
export type Rec = { v: Record<string, unknown>; at: Record<string, string> };
export type RecordState = { recs: Record<string, Rec>; unsent: Record<string, string[]> };
export type Change = { key: string; v: Record<string, unknown>; at: Record<string, string> };

export const emptyState = (): RecordState => ({ recs: {}, unsent: {} });
export const keyOf = (table: Table, id: string | number) => `${table}|${id}`;
export const splitKey = (key: string) => {
  const at = key.indexOf("|");
  return [key.slice(0, at) as Table, key.slice(at + 1)] as const;
};

/** Later than `now` if this field already changed at that moment. */
const after = (previous: string | undefined, now: string) =>
  previous && previous >= now ? new Date(Date.parse(previous) + 1).toISOString() : now;

export function setFields(s: RecordState, key: string, values: Record<string, unknown>, now = new Date().toISOString()): RecordState {
  const old = s.recs[key] ?? { v: {}, at: {} };
  const v = { ...old.v }, at = { ...old.at };
  const changed: string[] = [];
  for (const [f, value] of Object.entries(values)) {
    if (f === "finished_at" && old.v[f]) continue;
    v[f] = value;
    at[f] = after(old.at[f], now);
    changed.push(f);
  }
  if (!changed.length) return s;
  return {
    recs: { ...s.recs, [key]: { v, at } },
    unsent: { ...s.unsent, [key]: [...new Set([...(s.unsent[key] ?? []), ...changed])] },
  };
}

/** Brings in records from the account. Unsent local fields that lose are dropped from the queue. */
export function merge(s: RecordState, remote: Record<string, Rec>): RecordState {
  const recs = { ...s.recs }, unsent = { ...s.unsent };
  for (const [key, r] of Object.entries(remote)) {
    const mine = recs[key];
    if (!mine) { recs[key] = r; continue; }
    const v = { ...mine.v }, at = { ...mine.at };
    const lost = new Set<string>();
    for (const f of Object.keys(r.at)) {
      const keepMine = f === "finished_at" ? !!mine.v[f] && !r.v[f] : (mine.at[f] ?? "") >= r.at[f];
      if (keepMine) continue;
      v[f] = r.v[f]; at[f] = r.at[f]; lost.add(f);
    }
    recs[key] = { v, at };
    const left = (unsent[key] ?? []).filter((f) => !lost.has(f));
    if (left.length) unsent[key] = left; else delete unsent[key];
  }
  return { recs, unsent };
}

export const takeUnsent = (s: RecordState): Change[] =>
  Object.entries(s.unsent).map(([key, fields]) => ({
    key,
    v: Object.fromEntries(fields.map((f) => [f, s.recs[key].v[f]])),
    at: Object.fromEntries(fields.map((f) => [f, s.recs[key].at[f]])),
  }));

/** A field edited again while it was being sent stays in the queue. */
export function markSent(s: RecordState, sent: Change[]): RecordState {
  const unsent = { ...s.unsent };
  for (const c of sent) {
    const left = (unsent[c.key] ?? []).filter((f) => s.recs[c.key].at[f] !== c.at[f]);
    if (left.length) unsent[c.key] = left; else delete unsent[c.key];
  }
  return { ...s, unsent };
}

export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function load(store: Store, name: string): RecordState {
  try {
    const s = JSON.parse(store.getItem(name) ?? "null");
    const valid = s && typeof s.recs === "object" && s.recs && typeof s.unsent === "object" && s.unsent
      && Object.values(s.recs).every((r) => !!r && typeof (r as Rec).v === "object" && typeof (r as Rec).at === "object");
    return valid ? s : emptyState();
  } catch { return emptyState(); }
}

export function save(store: Store, name: string, s: RecordState): boolean {
  try { store.setItem(name, JSON.stringify(s)); return true; } catch { return false; }
}

/** Takes in another copy from this device (a second tab, or work done before signing in), with its unsent changes. */
export function absorb(s: RecordState, other: RecordState, sendAll = false): RecordState {
  const merged = merge(s, other.recs), unsent = { ...merged.unsent };
  for (const key of Object.keys(sendAll ? other.recs : other.unsent)) {
    const fields = sendAll ? Object.keys(other.recs[key].at) : other.unsent[key];
    const won = fields.filter((f) => merged.recs[key].at[f] === other.recs[key]?.at[f]);
    if (won.length) unsent[key] = [...new Set([...(unsent[key] ?? []), ...won])];
  }
  return { recs: merged.recs, unsent };
}
