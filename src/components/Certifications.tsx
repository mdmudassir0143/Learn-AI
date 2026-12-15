"use client";
import { useState } from "react";
import { CERTS, NOT_LISTED, PRICES_CHECKED, nextCert, weeksDone, type Cert } from "@/lib/certs";
import { WEEKS } from "@/lib/course";
import { saveCert, useLearn } from "@/lib/learn";
import s from "./Certs.module.css";

const FILTERS = [["all", "All"], ["rec", "Recommended"], ["free", "Free"], ["paid", "Paid"]] as const;
type Filter = (typeof FILTERS)[number][0];
const fits = (c: Cert, f: Filter) => f === "all" || (f === "rec" ? c.tag !== "Optional" : f === "free" ? c.cost === 0 : c.cost > 0);
const TAG = { "Recommended": s.rec, "Optional": s.opt, "Top goal": s.top };

export function Certifications() {
  const { certs: status, finished } = useLearn();
  const [filter, setFilter] = useState<Filter>("all"), [open, setOpen] = useState<string>();
  const done = weeksDone(WEEKS, finished), next = nextCert(status);
  const kept = CERTS.filter((c) => status[c.id] !== "skipped"), skipped = CERTS.filter((c) => status[c.id] === "skipped");
  const shown = kept.filter((c) => fits(c, filter));
  const rec = kept.filter((c) => c.tag !== "Optional"), passed = kept.filter((c) => status[c.id] === "passed").length;
  const free = rec.filter((c) => !c.cost).length, cost = rec.reduce((sum, c) => sum + c.cost, 0);
  const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

  return (
    <div className="col gap">
      <div><h1>Certifications</h1><p className="read" style={{ marginTop: 8 }}>Exams and free certificates that match what you&apos;re learning. Each one fits after the week that prepares you for it. Your projects still matter more than any certificate, so take these alongside them.</p></div>

      {next && (
        <section className={s.hero} aria-label="Your next certification">
          <div className={s.heroText}>
            <p className={s.kicker}>{next.week <= done ? "Ready for you now" : `Coming up next, after week ${next.week}`}</p>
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
        <div style={{ background: "#e1effc" }}><span>Recommended</span><strong>{plural(rec.length, "certificate")}</strong><span>{free} free, {rec.length - free} paid</span></div>
        <div style={{ background: "#fdebdb" }}><span>Cost of the recommended ones</span><strong>${cost}</strong><span>With AWS&apos;s 50% voucher, plus tax</span></div>
        <div style={{ background: "#fce8ef" }}><span>Passed</span><strong>{passed} of {kept.length}</strong><span>Mark each one when you pass</span></div>
      </section>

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
                  <span className={s.price} data-free={!c.cost || undefined}>{c.price}</span>
                  <span className={s.status} data-passed={passedIt || undefined}>{passedIt ? "Passed" : ready ? "Ready now" : `${plural(c.week - done, "week")} away`}</span>
                  <svg aria-hidden className={s.chev} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                </button>
                {isOpen && (
                  <div className={s.body} id={`cert-${c.id}`}>
                    <div><h3>When to take it</h3><p>{c.when}</p></div>
                    <div><h3>Why it helps you</h3><p>{c.why}</p></div>
                    <div><h3>The exam</h3><p>{c.exam}</p></div>
                    <div><h3>How to prepare</h3><p>{c.prep}</p></div>
                    <div className={s.actions}>
                      <a className="btn go" href={c.link} target="_blank" rel="noopener noreferrer">Official page</a>
                      <button className={`btn ${passedIt ? s.passed : ""}`} aria-pressed={passedIt} onClick={() => saveCert(c.id, passedIt ? "" : "passed")}>{passedIt ? "Passed" : "I passed this"}</button>
                      <button className={`btn ${s.quiet}`} onClick={() => { saveCert(c.id, "skipped"); setOpen(undefined); }}>Skip</button>
                      <span className="soft">Price checked {PRICES_CHECKED}, in US dollars plus tax.</span>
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

      <section className={s.notListed} aria-label="Not on the list">
        <h2>Not on the list, and why</h2>
        <ul>{NOT_LISTED.map(([name, why]) => <li key={name}><strong>{name}:</strong> {why}</li>)}</ul>
      </section>
    </div>
  );
}
