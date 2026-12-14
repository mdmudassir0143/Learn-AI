"use client";
import Link from "next/link";
import { useState } from "react";
import { LIBRARY, PROJECTS, REVIEW_QUESTIONS, WEEKS, planned } from "@/lib/course";
import { NO_REVIEW, saveEvidence, saveProduct, saveReview, useLearn, useSnapshot } from "@/lib/learn";
import { signOut } from "@/lib/session";

const safeLink = (text: string) => (/^https?:\/\/\S+$/i.test(text.trim()) ? text.trim() : null);

export function Projects() {
  const L = useLearn();
  return (
    <div className="col gap">
      <div><h1>Projects</h1><p className="read" style={{ marginTop: 8 }}>Tick evidence only when someone else could open it and check. Then add the link.</p></div>
      {PROJECTS.map((p) => (
        <section key={p.id} className="project">
          <div><h2 style={{ fontSize: 22 }}>{L.named(p.title)}</h2><p className="soft" style={{ margin: "4px 0 8px" }}>{p.when}</p><p>{p.why}</p></div>
          <div><p className="label">{p.evidence.filter((_, i) => L.evidence[`${p.id}-${i}`]?.done).length} of {p.evidence.length} pieces of evidence</p>
            {p.evidence.map((text, i) => {
              const id = `${p.id}-${i}`, e = L.evidence[id], url = safeLink(e?.link ?? "");
              return <div key={id}><label className="tick"><input type="checkbox" checked={!!e?.done} onChange={(ev) => saveEvidence(id, { done: ev.target.checked })} /><span>{text}</span></label>
                {e?.done && <div className="row" style={{ paddingLeft: 36, marginBottom: 8 }}><input className="field" style={{ flex: "1 1 160px" }} aria-label={`Link for ${text}`} placeholder="https://" maxLength={2000} value={e.link} onChange={(ev) => saveEvidence(id, { link: ev.target.value })} />{url && <a href={url} target="_blank" rel="noopener noreferrer">Open</a>}</div>}</div>;
            })}</div>
        </section>
      ))}
    </div>
  );
}

export function Notes() {
  const { progress, named } = useLearn(), [find, setFind] = useState("");
  const all = Object.entries(progress).filter(([, p]) => p.note.trim() || p.explanation.trim()).map(([n, p]) => ({ n: +n, title: named(planned(+n)?.title ?? ""), note: p.note.trim(), words: p.explanation.trim() })).sort((a, b) => b.n - a.n);
  const notes = all.filter((x) => `${x.title} ${x.note} ${x.words}`.toLowerCase().includes(find.trim().toLowerCase()));
  return (
    <div className="col gap">
      <h1>Notes</h1>
      <div className="col" style={{ maxWidth: 460 }}><label htmlFor="find">Find a note</label><input id="find" className="field" type="search" value={find} onChange={(e) => setFind(e.target.value)} /></div>
      {notes.map((x) => <section key={x.n} className="col" style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}><h2 style={{ fontSize: 20 }}><Link href={`/lesson/${x.n}`}>Lesson {x.n}: {x.title}</Link></h2>
        {x.note && <p className="read" style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{x.note}</p>}{x.words && <p className="read" style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}><strong>In your own words:</strong> {x.words}</p>}</section>)}
      <p role="status">{notes.length ? "" : all.length ? "No notes match. Try another word." : "Your lesson notes and explanations will appear here."}</p>
    </div>
  );
}

export function Library() {
  const { named } = useLearn(), [find, setFind] = useState(""), q = find.trim().toLowerCase();
  const list = LIBRARY.filter((r) => `${r.name} ${r.use}`.toLowerCase().includes(q));
  return (
    <div className="col gap">
      <div><h1>Library</h1><p className="read" style={{ marginTop: 8 }}>For looking things up. You never need to read these from start to finish, because each lesson links to the exact section it uses.</p></div>
      <div className="col" style={{ maxWidth: 460 }}><label htmlFor="find">Find a resource</label><input id="find" className="field" type="search" placeholder="Try SQL or agents" value={find} onChange={(e) => setFind(e.target.value)} /></div>
      <div className="grid">{list.map((r) => <div key={r.url}><a href={r.url} target="_blank" rel="noopener"><strong>{r.name}</strong></a><p>{named(r.use)}</p></div>)}</div>
      <p role="status">{list.length ? "" : "No match. Try a shorter word."}</p>
    </div>
  );
}

export function Review({ n }: { n: number }) {
  const L = useLearn(), week = WEEKS.find((w) => w.n === n), r = L.reviews[n] ?? NO_REVIEW;
  if (!week || !week.lessons.every((l) => L.finished.has(l.n))) return <div className="col gap start"><h1>Week {n} review</h1><p>This opens when you finish the last lesson of week {n}.</p><Link className="btn go" href="/">Back to your path</Link></div>;
  return (
    <div className="col gap">
      <div><h1>Week {n} review</h1><p className="read" style={{ marginTop: 8 }}>{L.named(week.title)}. This week&apos;s goal: {L.named(week.goal)}</p></div>
      <details><summary>What you wrote this week</summary><div className="col" style={{ marginTop: 12 }}>{week.lessons.map((l) => <p key={l.n} style={{ overflowWrap: "anywhere" }}><strong>{L.named(l.title)}</strong><br />{L.progress[l.n].explanation}</p>)}</div></details>
      <div className="grid big">{REVIEW_QUESTIONS.map((q, i) => <div key={q} className="col"><label htmlFor={`q${i}`}>{q}</label><textarea id={`q${i}`} className="field" rows={4} maxLength={5000} value={r.answers[i] ?? ""} onChange={(e) => saveReview(n, { answers: { ...r.answers, [i]: e.target.value } })} /></div>)}</div>
      <div className="tint row" style={{ background: "#fbe3ec", flexDirection: "row", alignItems: "center" }}><h2 style={{ flex: "1 1 280px" }}>How well could you do this week again without help?</h2>
        <div className="rate">{[1, 2, 3, 4, 5].map((x) => <button key={x} aria-pressed={r.rating === x} aria-label={`${x} out of 5`} onClick={() => saveReview(n, { rating: x })}>{x}</button>)}</div><p style={{ flex: "1 1 100%" }}>1 means not without help. 5 means easily.</p></div>
      <div className="row" style={{ justifyContent: "flex-end" }}><p role="status">{r.finished_at ? `Week ${n} is finished.` : r.rating ? "" : "Choose a rating to finish."}</p>
        {r.finished_at ? <Link className="btn go" href="/">Back to your path</Link> : <button className="btn go" disabled={!r.rating} onClick={() => saveReview(n, { finished_at: new Date().toISOString() })}>Finish week {n}</button>}</div>
    </div>
  );
}

export function Account() {
  const { status, how, data } = useSnapshot(), { product } = useLearn(), [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  const device = status === "device";
  const leave = async () => { setBusy(true); setMessage(""); if (!(await signOut())) setMessage("Some changes are not saved to your account yet, so you are still signed in. Check your connection and try again."); setBusy(false); };
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data.recs, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "my-learning.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="col wide" style={{ maxWidth: 680 }}>
      <h1>Your account</h1>
      {device ? <section className="col"><h2 style={{ fontSize: 24 }}>Sign-in</h2><p>Sign-in is not set up yet, so your work is saved in this browser only. Clearing the browser&apos;s data would delete it. When sign-in is ready, this work moves into your account.</p></section>
        : <section className="col start"><h2 style={{ fontSize: 24 }}>Sign-in</h2><p>You signed in with {how}. Sign in the same way on your phone to carry on from the same step.</p><button className="btn" disabled={busy} onClick={leave}>Sign out</button><p role="alert">{message}</p></section>}
      <section className="col"><h2 style={{ fontSize: 24 }}>Who can see your work</h2><p>{device ? "Anyone who uses this browser on this computer." : "Other learners can't see your progress, answers or notes."}</p></section>
      <section className="col"><h2 style={{ fontSize: 24 }}>Your real product</h2><label htmlFor="product" style={{ fontWeight: 400 }}>Weeks 24 and 25 are spent building for a real product. Which one is yours?</label><input id="product" className="field" style={{ maxWidth: 420 }} maxLength={100} value={product} onChange={(e) => saveProduct(e.target.value)} /><p className="soft">The course uses this name in your lessons and projects.</p></section>
      <section className="col start"><h2 style={{ fontSize: 24 }}>Your data</h2><p>Download everything you have written and finished, as one file.</p><button className="btn" onClick={download}>Download my data</button></section>
    </div>
  );
}
