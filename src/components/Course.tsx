"use client";
import { PageTitle } from "./Grove";
import Link from "next/link";
import { useState } from "react";
import { PHASES, TOTAL, WEEKS } from "@/lib/course";
import { useLearn } from "@/lib/learn";

export function Course() {
  const L = useLearn();
  const [query, search] = useState("");
  const term = query.trim().toLowerCase().replace(/^lesson +/, "");
  const matches = WEEKS.flatMap(w=>w.lessons.filter(l=>/^\d+$/.test(term) ? l.n === Number(term) :
    L.named([l.title,...l.know,w.title].join(" ")).toLowerCase().includes(term)));
  const [phase, setPhase] = useState(() => PHASES.findIndex((p) => L.week.n <= p.to)), [week, setWeek] = useState(L.week.n);
  return (
    <div className="col gap">
      <div className="row between">
        <div style={{ flex: "1 1 380px" }}><PageTitle stage={2}>Your course</PageTitle><p className="read" style={{ marginTop: 8 }}>Six months · {L.finished.size} of {TOTAL} lessons complete · Five projects</p></div>
        {L.isWritten(L.next) && !L.toReview && <Link className="btn go" href={`/lesson/${L.next}`}>Go to lesson {L.next}</Link>}
      </div>
      <div className="col">
        <label htmlFor="lesson-search">Find a lesson</label>
        <input id="lesson-search" className="field" type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Lesson number, topic or tool" />
        <details><summary className="small soft">Jump to a milestone</summary><div className="row small shortcuts">
          {[[19,"First AI experiment"],[50,"LLMs"],[64,"Reranking"],[86,"Agents"],[96,"MCP"],[125,"Portfolio"]].map(([n,label])=><Link key={n} href={`/lesson/${n}`}>{n} · {label}</Link>)}
        </div></details>
      </div>
      {term ? <div className="card col">
        <p role="status">{matches.length} {matches.length===1?"lesson":"lessons"} found</p>
        {matches.map(l=><div key={l.n} className="col lessonMatch" style={{paddingBlock:12,borderTop:"1px solid var(--line)"}}>
          <Link href={`/lesson/${l.n}`}><strong>{l.n}. {L.named(l.title)}</strong></Link>
          <p className="small soft">{L.named(l.know.join(" · "))}</p>
        </div>)}
        <button className="btn" onClick={()=>search("")}>Show all weeks</button>
      </div> : PHASES.map((p, i) => {
        const weeks = WEEKS.filter((w) => w.n >= p.from && w.n <= p.to), all = weeks.flatMap((w) => w.lessons), open = phase === i;
        return (
          <section key={p.title} className="phase">
            <button aria-expanded={open} onClick={() => setPhase(open ? -1 : i)}><span><strong>{L.named(p.title)}</strong><span className="soft">{L.named(p.about)}</span></span><span>{all.filter((l) => L.finished.has(l.n)).length} of {all.length} lessons</span></button>
            {open && weeks.map((w) => {
              const show = week === w.n;
              return (
                <div key={w.n} className="week">
                  <button aria-expanded={show} onClick={() => setWeek(show ? 0 : w.n)}>
                    <span className="n">Week {w.n}</span><span><strong>{L.named(w.title)}</strong>Goal: {L.named(w.goal)}</span>
                    <span className="days" role="img" aria-label={`${w.lessons.filter((l) => L.finished.has(l.n)).length} of ${w.lessons.length} lessons done`}>{w.lessons.map((l) => <i key={l.n} className={L.finished.has(l.n) ? "done" : l.n === L.next ? "now" : undefined} />)}</span>
                    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={show ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} /></svg>
                  </button>
                  {show && <>
                    {w.lessons.map((l) => {
                      const written = L.isWritten(l.n), done = L.finished.has(l.n), now = l.n === L.next, preview = L.previews.includes(l.n) && !done && !now;
                      const state = done ? "Done" : now && written ? "Your next lesson" : preview ? "Preview" : written ? `Opens after lesson ${l.n - 1}` : "Not written yet", title = `${l.n}. ${L.named(l.title)}`;
                      return <div key={l.n} className={now ? "plan now" : "plan"}><div>{written && (done || now || preview) ? <Link href={`/lesson/${l.n}`}><strong>{title}</strong></Link> : <strong>{title}</strong>}<span className="soft">{state}</span></div><ul>{l.know.map((k) => <li key={k}>{L.named(k)}</li>)}</ul></div>;
                    })}
                    <p className="skipped"><strong style={{ display: "inline" }}>Skip this week:</strong> {L.named(w.skip)}.</p>
                  </>}
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
