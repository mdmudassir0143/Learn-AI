"use client";
import { PageTitle } from "./Grove";
import Link from "next/link";
import { useState } from "react";
import { LIBRARY, PROJECTS, REVIEW_QUESTIONS, WEEKS, planned, weekOf } from "@/lib/course";
import { CERTS } from "@/lib/certs";
import { NO_REVIEW, saveEvidence, saveProduct, saveReview, useLearn, useSnapshot } from "@/lib/learn";
import { signOut } from "@/lib/session";
import { projectWeeks, TOPIC_ORDER, TOPICS } from "@/lib/shelf";
import c from "./Certs.module.css";
import s from "./Pages.module.css";

const safeLink = (text: string) => (/^https?:\/\/\S+$/i.test(text.trim()) ? text.trim() : null);

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const Chev = () => <svg aria-hidden className={c.chev} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>;

export function Projects() {
  const L = useLearn(), now = L.week.n;
  const rows = PROJECTS.map((p) => {
    const ids = p.evidence.map((_, i) => `${p.id}-${i}`), done = ids.filter((id) => L.evidence[id]?.done).length;
    const [from, to] = projectWeeks(p.when);
    return { ...p, ids, done, from, to, complete: done === ids.length, current: now >= from && now <= to };
  });
  const current = rows.find((r) => r.current && !r.complete) ?? rows.find((r) => !r.complete);
  const [open, setOpen] = useState<string | undefined>(current?.id);
  const ticked = rows.reduce((sum, r) => sum + r.done, 0), total = rows.reduce((sum, r) => sum + r.ids.length, 0);
  const linked = rows.flatMap((r) => r.ids).filter((id) => L.evidence[id]?.done && safeLink(L.evidence[id]?.link ?? "")).length;
  const show = (id: string) => { setOpen(id); requestAnimationFrame(() => document.getElementById(`project-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })); };

  return (
    <div className="col gap">
      <div><PageTitle stage={5}>Projects</PageTitle><p className="read" style={{ marginTop: 8 }}>Two foundation projects lead to three portfolio pieces. Show your document assistant, agent comparison and product feature. Tick a piece of evidence only when someone else could open it and check, then add the link.</p></div>

      {current && (
        <section className={c.hero} aria-label="Your project now">
          <div className={c.heroText}>
            <p className={c.kicker}>{current.current ? `Your project now, ${current.when.toLowerCase()}` : `Next up, ${current.when.toLowerCase()}`}</p>
            <h2>{L.named(current.title)}</h2>
            <p>{current.why}</p>
            <div className={s.heroBar} role="img" aria-label={`${current.done} of ${current.ids.length} pieces of evidence`}><i style={{ width: `${(100 * current.done) / current.ids.length}%` }} /></div>
          </div>
          <div className={c.heroActions}>
            <button className="btn" onClick={() => show(current.id)}>Open the checklist</button>
            <span>{current.done} of {plural(current.ids.length, "piece")} of evidence</span>
          </div>
        </section>
      )}

      <section className={`${c.stats} ${s.tight}`} aria-label="Summary">
        <div style={{ background: "#e2f1e2" }}><span>Evidence ticked</span><strong>{ticked} of {total}</strong><span>Across all five projects</span></div>
        <div style={{ background: "#fff0d5" }}><span>Links added</span><strong>{linked} of {ticked}</strong><span>So someone else can open them</span></div>
        <div style={{ background: "#fbe7e1" }}><span>Projects complete</span><strong>{rows.filter((r) => r.complete).length} of {rows.length}</strong><span>Every piece of evidence ticked</span></div>
      </section>

      <ol className={c.list}>
        {rows.map((p, n) => {
          const isOpen = open === p.id, status = p.complete ? "Done" : p.current ? "Now" : now > p.to ? "Behind" : "Coming up";
          return (
            <li key={p.id} id={`project-${p.id}`} className={s.anchor}>
              <div className={c.when}><span>weeks</span><strong>{p.from === p.to ? p.from : `${p.from}–${p.to}`}</strong></div>
              <div className={c.card} data-open={isOpen || undefined} data-ready={(p.current && !p.complete) || undefined}>
                <button className={c.head} aria-expanded={isOpen} aria-controls={`body-${p.id}`} onClick={() => setOpen(isOpen ? undefined : p.id)}>
                  <span className={c.title}><span>Project {n + 1}</span><strong>{L.named(p.title)}</strong></span>
                  <span className={`${c.tag} ${s[`st${status.replace(" ", "")}`]}`}>{status}</span>
                  <span className={s.mini}><span className={s.bar}><i style={{ width: `${(100 * p.done) / p.ids.length}%` }} /></span>{p.done} of {p.ids.length}</span>
                  <Chev />
                </button>
                {isOpen && (
                  <div className={s.projectBody} id={`body-${p.id}`}>
                    <div className="row"><strong>Project lessons</strong>
                      {WEEKS.filter(w=>w.n>=p.from && w.n<=p.to).map(w=><Link key={w.n} href={`/lesson/${w.lessons.find(l=>!L.finished.has(l.n))?.n ?? w.lessons[0].n}`}>Week {w.n}</Link>)}
                    </div>
                    <p className={s.why}>{p.why}{/^Weeks \d+ to \d+$/.test(p.when) ? "" : ` ${p.when}.`}</p>
                    <div>
                      {p.evidence.map((text, i) => {
                        const id = p.ids[i], e = L.evidence[id], url = safeLink(e?.link ?? "");
                        return (
                          <div key={id} className={s.evidence} data-done={e?.done || undefined}>
                            <label className="tick"><input type="checkbox" checked={!!e?.done} onChange={(ev) => saveEvidence(id, { done: ev.target.checked })} /><span>{text}</span></label>
                            {e?.done && <div className={s.link}><input className="field" aria-label={`Link for ${text}`} placeholder="Paste a link, like https://github.com/…" maxLength={2000} value={e.link} onChange={(ev) => saveEvidence(id, { link: ev.target.value })} />{url ? <a className="btn" href={url} target="_blank" rel="noopener noreferrer">Open</a> : <span className="soft">No link yet</span>}</div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

type NoteKind = "all" | "notes" | "words" | "proof";
const NOTE_FILTERS: [NoteKind, string][] = [["all", "Everything"], ["notes", "My notes"], ["words", "In my own words"], ["proof", "Evidence"]];

export function Notes() {
  const { progress, named, next } = useLearn(), [find, setFind] = useState(""), [kind, setKind] = useState<NoteKind>("all"), [copied, setCopied] = useState<number>();
  const all = Object.entries(progress).filter(([, p]) => p.note.trim() || p.explanation.trim() || p.proof.trim()).map(([n, p]) => ({ n: +n, week: weekOf(+n).n, title: named(planned(+n)?.title ?? ""), note: p.note.trim(), words: p.explanation.trim(), proof:p.proof.trim() })).sort((a, b) => b.n - a.n);
  const q = find.trim().toLowerCase();
  const notes = all.filter((x) => (kind === "all" || (kind === "notes" ? x.note : x[kind])) && `lesson ${x.n} ${x.title} ${x.note} ${x.words} ${x.proof}`.toLowerCase().includes(q));
  const weeks = [...new Set(notes.map((x) => x.week))];
  const exportNotes = () => {
    const md = notes.map(x => [`## Lesson ${x.n} — ${x.title}`, kind==="all"||kind==="notes"?x.note:"", (kind==="all"||kind==="words") && x.words && "### Explanation\n"+x.words, (kind==="all"||kind==="proof") && x.proof && "### Evidence\n"+x.proof].filter(Boolean).join("\n\n")).join("\n\n");
    const url = URL.createObjectURL(new Blob([md],{type:"text/markdown"}));
    const a = document.createElement("a"); a.href=url; a.download="my-course-notes.md"; a.click(); URL.revokeObjectURL(url);
  };
  const copy = async (x: (typeof all)[number]) => { await navigator.clipboard?.writeText([`Lesson ${x.n}: ${x.title}`, x.note, x.words && `In my own words: ${x.words}`,x.proof && `Evidence: ${x.proof}`].filter(Boolean).join("\n\n")); setCopied(x.n); setTimeout(() => setCopied(undefined), 1500); };

  return (
    <div className="col gap">
      <div><PageTitle stage={1}>Notes</PageTitle><p className="read" style={{ marginTop: 8 }}>Everything you wrote in your lessons, newest first. Search it when you need a command or an idea again.</p></div>
      {!all.length ? (
        <section className={s.empty}><h2>Your notes will collect here</h2><p>Each lesson has a notes box, and every lesson ends with you explaining it in your own words. Both show up on this page.</p><Link className="btn go" href={`/lesson/${Math.min(130,next)}`}>Go to lesson {Math.min(130,next)}</Link></section>
      ) : (
        <>
          <section className={`${c.stats} ${s.tight}`} aria-label="Summary">
            <div style={{ background: "#e2f1e2" }}><span>Lessons with writing</span><strong>{all.length}</strong><span>Out of {Object.values(progress).filter((p) => p.finished_at).length} finished</span></div>
            <div style={{ background: "#fff0d5" }}><span>Notes</span><strong>{all.filter((x) => x.note).length}</strong><span>From the notes box in each lesson</span></div>
            <div style={{ background: "#fbe7e1" }}><span>In your own words</span><strong>{all.filter((x) => x.words).length}</strong><span>Your explanation at the end of each lesson</span></div>
          </section>
          <div className={s.toolbar}>
            <div className={c.filters} role="group" aria-label="Show">{NOTE_FILTERS.map(([id, label]) => <button key={id} aria-pressed={kind === id} onClick={() => setKind(id)}>{label}</button>)}</div>
            <div className={s.search}><label htmlFor="find" className="sr">Find a note</label><input id="find" className="field" type="search" placeholder="Find a note" value={find} onChange={(e) => setFind(e.target.value)} /></div>
          </div>
          {notes.length>0 && <div className="row"><button className="btn" onClick={exportNotes}>Download matching notes</button><span className="soft small">Markdown file with the visible sections</span></div>}
          {weeks.map((w) => (
            <section key={w} className={s.week} aria-labelledby={`week-${w}`}>
              <h2 id={`week-${w}`}>Week {w}<span>{named(WEEKS.find((x) => x.n === w)?.title ?? "")}</span></h2>
              {notes.filter((x) => x.week === w).map((x) => (
                <article key={x.n} className={s.note}>
                  <header><span className="soft">Lesson {x.n}</span><h3><Link href={`/lesson/${x.n}`}>{x.title}</Link></h3>
                    <button className={`btn ${s.copy}`} onClick={() => copy(x)} aria-label={`Copy lesson ${x.n} notes`}>{copied === x.n ? "Copied" : "Copy"}</button></header>
                  {x.proof && (kind==="all"||kind==="proof") && <div className={s.words}><strong>Evidence</strong><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{x.proof}</p></div>}
                  {x.note && (kind==="all"||kind==="notes") && <p className={s.noteText}>{x.note}</p>}
                  {x.words && (kind==="all"||kind==="words") && <div className={s.words}><strong>In your own words</strong><p>{x.words}</p></div>}
                </article>
              ))}
            </section>
          ))}
          <p role="status">{notes.length ? "" : "No notes match. Try another word or show everything."}</p>
        </>
      )}
    </div>
  );
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export function Library() {
  const { named, written } = useLearn(), [find, setFind] = useState(""), [topic, setTopic] = useState("All"), q = find.trim().toLowerCase();
  const list = LIBRARY.filter((r) => (topic === "All" || TOPICS[r.name] === topic) && `${r.name} ${r.use}`.toLowerCase().includes(q));
  const groups = (topic === "All" && !q ? TOPIC_ORDER : ["All"]).map((t) => ({ t, items: t === "All" ? list : list.filter((r) => TOPICS[r.name] === t) })).filter((g) => g.items.length);
  const shelf = (items: typeof LIBRARY) => (
    <ul className={s.shelf}>
      {items.map((r) => (
        <li key={r.name}>
          <a href={r.url} target="_blank" rel="noopener noreferrer" className={s.book}>
            <span className={s.host}>{host(r.url)}<svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
            <strong>{r.name}</strong>
            <span className={s.use}>{named(r.use)}</span>
          </a>
          {written.some(l=>l.reading===r.name) && <details style={{padding:"8px 12px"}}>
            <summary>Related lessons</summary>
            {written.filter(l=>l.reading===r.name).map(l=><p key={l.n} style={{marginBlock:10}}><Link href={`/lesson/${l.n}`}>{l.n}. {named(l.title)}</Link></p>)}
          </details>}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="col gap">
      <div><PageTitle stage={3}>Library</PageTitle><p className="read" style={{ marginTop: 8 }}>For looking things up. You never need to read these from start to finish, because each lesson links to the exact section it uses.</p></div>
      <div className={s.toolbar}>
        <div className={c.filters} role="group" aria-label="Topic">{["All", ...TOPIC_ORDER].map((t) => <button key={t} aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>)}</div>
        <div className={s.search}><label htmlFor="find" className="sr">Find a resource</label><input id="find" className="field" type="search" placeholder="Find a resource, like SQL or agents" value={find} onChange={(e) => setFind(e.target.value)} /></div>
      </div>
      {groups.map((g) => g.t === "All" ? <div key="all">{shelf(g.items)}</div> : (
        <section key={g.t} className={s.week} aria-labelledby={`topic-${g.t}`}>
          <h2 id={`topic-${g.t}`}>{g.t}<span>{plural(g.items.length, "resource")}</span></h2>
          {shelf(g.items)}
        </section>
      ))}
      <p role="status">{list.length ? (groups.length > 1 ? "" : plural(list.length, "resource")) : "No match. Try a shorter word, or pick All."}</p>
    </div>
  );
}

export function Review({ n }: { n: number }) {
  const L = useLearn(), week = WEEKS.find((w) => w.n === n), r = L.reviews[n] ?? NO_REVIEW;
  if (!week || !week.lessons.every((l) => L.finished.has(l.n))) return <div className="col gap start"><PageTitle stage={7}>Week {n} review</PageTitle><p>This opens when you finish the last lesson of week {n}.</p><Link className="btn go" href="/">Back to your path</Link></div>;
  return (
    <div className="col gap">
      <div><PageTitle stage={7}>Week {n} review</PageTitle><p className="read" style={{ marginTop: 8 }}>{L.named(week.title)}. This week&apos;s goal: {L.named(week.goal)}</p></div>
      {CERTS.some(c=>c.week===n) && <Link href="/certifications">Explore optional credentials for week {n}</Link>}
      <details><summary>What you wrote this week</summary><div className="col" style={{ marginTop: 12 }}>{week.lessons.map((l) => <p key={l.n} style={{ overflowWrap: "anywhere" }}><strong>{L.named(l.title)}</strong><br />{L.progress[l.n].explanation}</p>)}</div></details>
      <div className="grid big">{REVIEW_QUESTIONS.map((q, i) => <div key={q} className="col"><label htmlFor={`q${i}`}>{q}</label><textarea id={`q${i}`} className="field" rows={4} maxLength={5000} value={r.answers[i] ?? ""} onChange={(e) => saveReview(n, { answers: { ...r.answers, [i]: e.target.value } })} /></div>)}</div>
      <div className="tint row" style={{ background: "#e2f1e2", flexDirection: "row", alignItems: "center" }}><h2 style={{ flex: "1 1 280px" }}>How well could you do this week again without help?</h2>
        <div className="rate">{[1, 2, 3, 4, 5].map((x) => <button key={x} aria-pressed={r.rating === x} aria-label={`${x} out of 5`} onClick={() => saveReview(n, { rating: x })}>{x}</button>)}</div><p style={{ flex: "1 1 100%" }}>1 means not without help. 5 means easily.</p></div>
      <div className="row" style={{ justifyContent: "flex-end" }}><p role="status">{r.finished_at ? `Week ${n} is finished.` : r.rating ? "" : "Choose a rating to finish."}</p>
        {r.finished_at ? <Link className="btn go" href="/">Back to your path</Link> : <button className="btn go" disabled={!r.rating} onClick={() => saveReview(n, { finished_at: new Date().toISOString() })}>Finish week {n}</button>}</div>
    </div>
  );
}

export function Account() {
  const { status, how, email, data } = useSnapshot(), { product } = useLearn(), [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  const device = status === "device";
  const leave = async () => { setBusy(true); setMessage(""); if (!(await signOut())) setMessage("Some changes are not saved to your account yet, so you are still signed in. Check your connection and try again."); setBusy(false); };
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data.recs, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "my-learning.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="col wide" style={{ maxWidth: 680 }}>
      <PageTitle stage={1}>Your account</PageTitle>
      {device ? <section className="col"><h2 style={{ fontSize: 24 }}>Sign-in</h2><p>Sign-in is not set up yet, so your work is saved in this browser only. Clearing the browser&apos;s data would delete it. When sign-in is ready, this work moves into your account.</p></section>
        : <section className="col start">
            <h2 style={{ fontSize: 24 }}>Sign-in</h2>
            <p style={{ maxWidth: "100%", overflowWrap: "anywhere" }}>
              Signed in{how && ` with ${how}`}{email && <> as <strong>{email}</strong></>}
            </p>
            <p className="soft">Use the same account on your phone to continue where you left off.</p>
            <button className="btn" disabled={busy} onClick={leave}>Sign out</button>
            {message && <p role="alert">{message}</p>}
          </section>}
      <section className="col"><h2 style={{ fontSize: 24 }}>Who can see your work</h2><p>{device ? "Anyone who uses this browser on this computer." : "Other learners can't see your progress, answers or notes."}</p></section>
      <section className="col"><h2 style={{ fontSize: 24 }}>Your real product</h2><label htmlFor="product" style={{ fontWeight: 400 }}>Weeks 24 and 25 are spent building for a real product. Which one is yours?</label><input id="product" className="field" style={{ maxWidth: 420 }} maxLength={100} value={product} onChange={(e) => saveProduct(e.target.value)} /><p className="soft">The course uses this name in your lessons and projects.</p></section>
      <section className="col start"><h2 style={{ fontSize: 24 }}>Your data</h2><p>Download everything you have written and finished, as one file.</p><button className="btn" onClick={download}>Download my data</button></section>
    </div>
  );
}
