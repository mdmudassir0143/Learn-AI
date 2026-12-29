"use client";
import { PageTitle } from "./Grove";
import Link from "next/link";
import { useState } from "react";
import { CERTS, nextCert, weeksDone, type Cert } from "@/lib/certs";
import { WEEKS } from "@/lib/course";
import { saveCert, useLearn } from "@/lib/learn";
import s from "./Certs.module.css";

const FILTERS = [["all", "All"], ["rec", "Recommended"], ["free", "Free"], ["paid", "Paid"], ["ready", "Week complete"], ["passed", "Earned"]] as const;
type Filter = (typeof FILTERS)[number][0];
function fits(c:Cert, f:Filter, passed:boolean, done:number){
  switch(f){
    case "rec":return c.tag === "Recommended";
    case "free":return c.cost===0;
    case "paid":return c.cost!==0;
    case "ready":return c.week<=done && !passed;
    case "passed":return passed;
    default:return true;
  }
}
const TAG = { "Recommended": s.rec, "Optional": s.opt, "Top goal": s.top };

export function Certifications() {
  const { certs: status, finished } = useLearn();
  const [filter, setFilter] = useState<Filter>("all"), [open, setOpen] = useState<string>();
  const done = weeksDone(WEEKS, finished), next = nextCert(status);
  const kept = CERTS.filter((c) => status[c.id] !== "skipped"), skipped = CERTS.filter((c) => status[c.id] === "skipped");
  const [query, setQuery] = useState("");
  const shown = kept.filter(c => fits(c,filter,status[c.id]==="passed",done) &&
    [c.provider,c.name,c.tag].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const rec = kept.filter((c) => c.tag === "Recommended" && !status[c.id]), passed = kept.filter((c) => status[c.id] === "passed").length;
  const free = rec.filter((c) => c.cost===0).length, cost = rec.reduce((sum, c) => sum + (c.cost ?? 0), 0);
  const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

  return (
    <div className="col gap">
      <div><PageTitle stage={6}>Certifications</PageTitle><p className="read" style={{ marginTop: 8 }}>Choose credentials that fit your target role. Each is optional. The week tells you when to review the material. Check the provider’s requirements before booking.</p></div>

      {next && (
        <section className={s.hero} aria-label="Your next certification">
          <div className={s.heroText}>
            <p className={s.kicker}>{next.week <= done ? "Suggested week complete" : `Coming up next, after week ${next.week}`}</p>
            <h2>{next.name}</h2>
            <p>{next.when}</p>
          </div>
          <div className={s.heroActions}>
            <a className="btn" href={next.link} target="_blank" rel="noopener noreferrer">Official page</a>
            <button className={`btn ${s.ghost}`} onClick={() => saveCert(next.id, "skipped")}>Skip this one</button>
            <span>{next.price} · {next.tag}</span>
          </div>
        </section>
      )}

      <section className={s.stats} aria-label="Summary">
        <div style={{ background: "#e2f1e2" }}><span>Recommended remaining</span><strong>{plural(rec.length, "certificate")}</strong><span>{free} free, {rec.length - free} paid</span></div>
        <div style={{ background: "#fff0d5" }}><span>Estimated fees remaining</span><strong>${cost}</strong><span>Recommended only, before tax or vouchers</span></div>
        <div style={{ background: "#fbe7e1" }}><span>Passed</span><strong>{passed} of {kept.length}</strong><span>Of the credentials in your plan</span></div>
      </section>

      <input type="search" aria-label="Find a certification" className="field" placeholder="Search by provider or certificate" value={query} onChange={e=>setQuery(e.target.value)} />
      <div className={s.filters} role="group" aria-label="Show">
        {FILTERS.map(([id, label]) => <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
      </div>

      <ol className={s.list}>
        {shown.map((c) => {
          const isOpen = open === c.id, passedIt = status[c.id] === "passed", ready = c.week <= done;
          return (
            <li key={c.id}>
              <div className={s.when}><span>after</span><strong>Week {c.week}</strong></div>
              <div className={s.card} data-open={isOpen || undefined} data-ready={(ready && !passedIt) || undefined}>
                <button className={s.head} aria-expanded={isOpen} aria-controls={`cert-${c.id}`} onClick={() => setOpen(isOpen ? undefined : c.id)}>
                  <span className={s.title}><span>{c.provider}</span><strong>{c.name}</strong></span>
                  <span className={`${s.tag} ${TAG[c.tag]}`}>{c.tag}</span>
                  <span className={s.price} data-free={c.cost===0 || undefined}>{c.price}</span>
                  <span className={s.status} data-passed={passedIt || undefined}>{passedIt ? "Passed" : ready ? "Week complete" : `${plural(c.week - done, "week")} away`}</span>
                  <svg aria-hidden className={s.chev} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                </button>
                {isOpen && (
                  <div className={s.body} id={`cert-${c.id}`}>
                    <div><h3>When to take it</h3><p>{c.when}</p></div>
                    <div><h3>Why it helps you</h3><p>{c.why}</p></div>
                    <div><h3>{c.cost===0?"Course completion":"Assessment"}</h3><p>{c.exam}</p></div>
                    <div><h3>How to prepare</h3><p>{c.prep}</p></div>
                    <div><h3>Readiness check</h3><p>{c.target}</p><Link href={`/lesson/${c.lesson}`}>Review lesson {c.lesson}</Link></div>
                    <div className={s.actions}>
                      <a className="btn go" href={c.link} target="_blank" rel="noopener noreferrer">Official page</a>
                      <button className={`btn ${passedIt ? s.passed : ""}`} aria-pressed={passedIt} onClick={() => saveCert(c.id, passedIt ? "" : "passed")}>{passedIt ? "Passed" : "I passed this"}</button>
                      <button className={`btn ${s.quiet}`} onClick={() => { saveCert(c.id, "skipped"); setOpen(undefined); }}>Skip</button>
                      <span className="soft">Check the provider for current fees, taxes and exam versions.</span>
                    </div>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {!shown.length && <p role="status">Nothing here. Try another filter, or bring back one you skipped.</p>}

      {skipped.length > 0 && (
        <section className={s.skipped} aria-label="You skipped">
          <h2>You skipped {skipped.length}</h2>
          <p className="soft">These don&apos;t show above or in the blue box. Bring one back anytime.</p>
          <ul>{skipped.map((c) => <li key={c.id}><span><span className="soft">Week {c.week} · </span>{c.name}</span><button className="btn" onClick={() => saveCert(c.id, "")}>Bring back</button></li>)}</ul>
        </section>
      )}

      <section className={s.notListed} aria-label="Planning guidance">
        <h2>Plan your time and budget</h2>
        <p className="read">The six-month plan covers the projects. Schedule external exams separately. Estimates use US dollars and exclude optional credentials, the professional stretch goal, taxes and model usage. A provider may offer a discount at booking.</p>
        <a href="https://aws.amazon.com/certification/policies/before-testing/" target="_blank" rel="noopener noreferrer">Check AWS exam pricing</a>
      </section>
    </div>
  );
}
