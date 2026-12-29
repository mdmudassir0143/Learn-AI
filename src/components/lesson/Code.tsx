"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { saveLesson } from "@/lib/learn";
import { runPython, stopPython, type RunResult, type RunStatus } from "@/lib/python";
import type { CodeExercise, Lesson, OrderExercise, Progress } from "@/lib/types";

type Props<E> = { n: number; e: E; p: Progress };

export function Code({ lesson, p }: { lesson: Lesson; p: Progress }) {
  return lesson.exercise.kind === "code" ? <Write n={lesson.n} e={lesson.exercise} p={p} /> : <Order n={lesson.n} e={lesson.exercise} p={p} />;
}

function Hints({ hints, shown, p, more, answer }: { hints: string[]; shown: number; p: Progress; more: () => void; answer: () => void }) {
  const all = shown >= hints.length;
  return (
    <>
      {hints.slice(0, shown).map((h, i) => <p key={h} className="card"><strong>Hint {i + 1}.</strong> {h}</p>)}
      <button className="btn" style={{ alignSelf: "flex-start" }} onClick={all ? answer : more}>{all ? "Show me the answer" : shown ? "Another hint" : "Give me a hint"}</button>
      {all && !p.answer_shown && !p.code_done && <p className="small soft">If you use the answer, this skill starts at Familiar. Practice can still raise it.</p>}
    </>
  );
}

export function Write({ n, e, p }: Props<CodeExercise>) {
  const code = p.code ?? e.starter;
  const [status, setStatus] = useState<RunStatus | "failed" | null>(null), [result, setResult] = useState<RunResult | null>(null), [shown, setShown] = useState(0);
  const box = useRef<HTMLTextAreaElement>(null), leave = useRef(false), here = useRef(true), cursor = useRef<number | null>(null);
  useEffect(() => { here.current = true; return () => { here.current = false; stopPython(); }; }, []);
  // Placed in the same update as the new text, so fast typing lands in the right spot.
  useLayoutEffect(() => { if (cursor.current !== null) { box.current?.setSelectionRange(cursor.current, cursor.current); cursor.current = null; } }, [code]);
  const busy = status === "loading" || status === "running";
  const write = (code: string) => { saveLesson(n, { code }); setResult(null); };

  async function run() {
    setResult(null); setStatus("loading");
    try {
      const r = await runPython(e, code, (s) => here.current && setStatus(s));
      if (!here.current) return;
      setResult(r); setStatus(null);
      if (r.ok && !p.code_done) saveLesson(n, { code_done: true });
    } catch { if (here.current) setStatus("failed"); }
  }

  function keys(ev: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (ev.key === "Escape") { leave.current = true; return; }
    if ((ev.metaKey || ev.ctrlKey) && ev.key === "Enter") { ev.preventDefault(); if (!busy) void run(); return; }
    const t = ev.currentTarget, before = t.value.slice(0, t.selectionStart), line = before.slice(before.lastIndexOf("\n") + 1);
    let add = "";
    if (ev.key === "Tab" && !ev.shiftKey && !leave.current) add = "    ";
    else if (ev.key === "Enter" && !ev.nativeEvent.isComposing) add = "\n" + line.match(/^ */)![0] + (line.trimEnd().endsWith(":") ? "    " : "");
    if (ev.key !== "Shift") leave.current = false;
    if (!add) return;
    ev.preventDefault();
    cursor.current = before.length + add.length;
    write(before + add + t.value.slice(t.selectionEnd));
  }

  return (
    <div className="two">
      <div className="col"><h2>{e.title}</h2><p>{e.text}</p>
        {e.files && Object.entries(e.files).map(([name, text]) => <details key={name}><summary>See {name}</summary><pre className="light" tabIndex={0}>{text}</pre></details>)}
        <Hints hints={e.hints} shown={shown} p={p} more={() => setShown(shown + 1)} answer={() => { saveLesson(n, { code: e.answer, ...(p.code_done ? {} : { answer_shown: true }) }); setResult(null); }} />
      </div>
      <div className="col">
        <label htmlFor="code">{e.file}</label>
        <textarea id="code" ref={box} className="editor" value={code} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="soft" maxLength={50000} aria-describedby="code-help" onKeyDown={keys} onChange={(ev) => write(ev.target.value)} />
        <p id="code-help" className="small soft">Tab adds spaces. To move on with the keyboard, press Escape, then Tab.</p>
        <div className="row"><button className="btn dark" disabled={busy} onClick={run}>{status === "failed" ? "Try again" : e.runLabel}</button><button className="link" onClick={() => { if (code !== e.starter) write(e.starter); }}>Start over</button></div>
        <div role="status" className="col">
          {status === "loading" && <p>Getting Python ready. The first time can take a minute on a slow connection.</p>}
          {status === "running" && <p>Running</p>}
          {status === "failed" && <p>Python could not be downloaded. Check your connection, then press Try again.</p>}
          {result ? <><p><strong>{result.message}</strong></p>{result.output && <pre className="out" tabIndex={0}>{result.output}</pre>}</>
            : !status && <p className="soft">{p.code_done ? "This exercise is done. You can keep trying things." : "Run your code to see the result here."}</p>}
        </div>
      </div>
    </div>
  );
}

function Order({ n, e, p }: Props<OrderExercise>) {
  const [checked, setChecked] = useState(false), [shown, setShown] = useState(0);
  const saved = (p.code ?? "").split(",").map(Number);
  const order = saved.length === e.items.length && e.items.every((_, i) => saved.includes(i)) ? saved : e.shown;
  const right = order.every((x, i) => x === i), good = order.findIndex((x, i) => x !== i);
  const put = (next: number[]) => { saveLesson(n, { code: next.join(",") }); setChecked(false); };
  const move = (i: number, by: number) => { const next = [...order]; [next[i], next[i + by]] = [next[i + by], next[i]]; put(next); };
  return (
    <div className="two">
      <div className="col"><h2>{e.title}</h2><p>{e.text}</p>
        <Hints hints={e.hints} shown={shown} p={p} more={() => setShown(shown + 1)} answer={() => { put(e.items.map((_, i) => i)); if (!p.code_done) saveLesson(n, { answer_shown: true }); }} /></div>
      <div className="col">
        <ol className="order">{order.map((x, i) => (
          <li key={x}><div><code>{e.items[x].code}</code><span className="small soft">{e.items[x].does}</span></div>
            <button aria-label={`Move up: ${e.items[x].code}`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
            <button aria-label={`Move down: ${e.items[x].code}`} disabled={i === order.length - 1} onClick={() => move(i, 1)}>↓</button></li>))}</ol>
        <button className="btn dark" style={{ alignSelf: "flex-start" }} onClick={() => { setChecked(true); if (right && !p.code_done) saveLesson(n, { code_done: true }); }}>Check the order</button>
        <p role="status"><strong>{checked ? right ? "Correct. This is the order teams use every day." : good === 0 ? "Not yet. Look at the first step." : `Not yet. The first ${good === 1 ? "step is" : good + " steps are"} right.` : p.code_done ? "This exercise is done." : ""}</strong></p>
      </div>
    </div>
  );
}
