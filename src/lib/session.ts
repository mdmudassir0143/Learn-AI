"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { absorb, emptyState, load, markSent, merge, save, setFields, takeUnsent, type RecordState } from "./records";
import { pull, push } from "./sync";

// One place that holds the learner's records, keeps a copy on this device and sends changes to their account.
// Without Supabase settings there is no sign-in, and everything stays on this device.

export type Sync = "saved" | "saving" | "failed" | "full";
export type Snapshot = {
  status: "loading" | "signed-out" | "account" | "device";
  how: string;
  email: string;
  sync: Sync;
  signInError: string;
  data: RecordState;
};

const DEVICE = "learn:device";
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const loading: Snapshot = { status: "loading", how: "", email: "", sync: "saved", signInError: "", data: emptyState() };

let snap = loading, db: SupabaseClient | null = null, user = "", begun = false;
let sending = false, again = false, lastPull = 0;
let soon: ReturnType<typeof setTimeout> | undefined, retry: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const set = (part: Partial<Snapshot>) => { snap = { ...snap, ...part }; listeners.forEach((l) => l()); };
const place = () => (user ? "learn:" + user : DEVICE);
const keep = (data: RecordState) => save(localStorage, place(), data);

export const getSnapshot = () => snap;
export const getServerSnapshot = () => loading;
export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!begun) { begun = true; begin(); }
  return () => { listeners.delete(listener); };
}

function begin() {
  addEventListener("storage", (e) => {
    if (e.key === place() && e.newValue && snap.status !== "signed-out") set({ data: absorb(snap.data, load(localStorage, place())) });
  });
  if (!URL_ || !KEY) return set({ status: "device", data: load(localStorage, DEVICE) });

  const q = new URLSearchParams(location.search + "&" + location.hash.slice(1));
  if (q.get("error")) {
    set({ signInError: q.get("error") === "access_denied"
      ? "Google didn't let this account in. While the course is private, only accounts the owner has added can sign in."
      : "Sign-in didn't finish. Try again." });
    history.replaceState(null, "", location.pathname);
  }
  db = createClient(URL_, KEY, { auth: { flowType: "pkce" } });
  // Supabase must not be called from inside this callback, so the work starts just after it.
  db.auth.onAuthStateChange((_, session) => setTimeout(() => {
    const next = session?.user.id ?? "";
    const email = session?.user.email ?? "";
    if (!next) {
      user = "";
      set({ status: "signed-out", how: "", email: "", data: emptyState() });
    } else if (next !== user) {
      void open(next, session?.user.app_metadata.provider ?? "", email);
    } else if (email !== snap.email) {
      set({ email });
    }
  }));
  addEventListener("online", () => void send());
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - lastPull > 30_000) { lastPull = 0; void send(); } });
}

async function open(id: string, provider: string, email: string) {
  user = id;
  lastPull = 0;
  let data = load(localStorage, place());
  const before = load(localStorage, DEVICE);
  if (Object.keys(before.recs).length) {
    data = absorb(data, before, true);
    if (keep(data)) localStorage.removeItem(DEVICE);
  }
  const known = Object.keys(data.recs).length > 0;
  const how = provider === "google" ? "Google" : provider;
  set({ data, how, email, status: known ? "account" : "loading" });
  await send();
  if (user === id) set({ status: "account" });
}

/** Sends waiting changes, then brings in newer ones from other devices. */
async function send(): Promise<void> {
  if (!db || !user) return;
  if (sending) { again = true; return; }
  sending = true;
  clearTimeout(retry);
  const id = user;
  try {
    set({ sync: "saving" });
    const waiting = takeUnsent(snap.data);
    await push(db, id, waiting);
    if (id !== user) return;
    let data = markSent(snap.data, waiting);
    set({ data });
    if (!lastPull) {
      const remote = await pull(db);
      if (id !== user) return;
      lastPull = Date.now();
      data = merge(snap.data, remote);
    }
    set({ data, sync: keep(data) ? "saved" : "full" });
  } catch {
    if (id !== user) return;
    set({ sync: "failed" });
    retry = setTimeout(() => void send(), 15_000);
  } finally {
    sending = false;
    if (again || (id !== user && user)) { again = false; void send(); }
  }
}

export function change(key: string, values: Record<string, unknown>) {
  if (snap.status !== "account" && snap.status !== "device") return;
  const data = setFields(snap.data, key, values), kept = keep(data);
  if (snap.status === "device") return set({ data, sync: kept ? "saved" : "full" });
  set({ data, sync: "saving" });
  clearTimeout(soon);
  soon = setTimeout(() => void send(), 800);
}

export const tryAgain = () => void send();

export async function signIn() {
  set({ signInError: "" });
  const { error } = await db!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin } });
  if (error) set({ signInError: "Sign-in couldn't start. Check your connection and try again." });
}

/** False when some changes could not be sent yet. Nothing is removed in that case. */
export async function signOut(): Promise<boolean> {
  clearTimeout(soon);
  await send();
  if (takeUnsent(snap.data).length) return false;
  const name = place();
  const { error } = await db!.auth.signOut({ scope: "local" });
  if (error) return false;
  localStorage.removeItem(name);
  return true;
}
