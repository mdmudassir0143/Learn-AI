"use client";
import { PageTitle } from "./Grove";
import Link from "next/link";
import { useEffect, useState } from "react";
import { saveEvidence, savePractice, useLearn } from "@/lib/learn";
import { daysUntilNext, LEVELS, shuffleQuestion, practiceQueue, skillLevels, type PracticeItem } from "@/lib/rules";
import { Quiz } from "./Quiz";
import s from "./Practice.module.css";

type Round = { items: PracticeItem[]; picks: number[]; before: Record<string, number> };

const list = (names: string[]) => names.length <= 3 ? names.join(", ").replace(/, ([^,]*)$/, " and $1") : `${names.slice(0, 3).join(", ")} and ${names.length - 3} more`;
const days = (n: number) => n === 1 ? "tomorrow" : `in ${n} days`;

export function Practice() {
  const L = useLearn();
  return <PracticeView L={L} />;
}

export function PracticeView({L, base="", prefix=""}: {
  L:Pick<ReturnType<typeof useLearn>, "written" | "progress" | "answers" | "evidence">;
  base?:string; prefix?:string
}) {
  const queue = practiceQueue(L.written, L.progress, L.answers), due = queue.filter((i) => i.due);
  const levels = skillLevels(L.written, L.progress, L.answers, L.evidence);
  const [size, setSize] = useState(4), [skill, setSkill] = useState("");
  const [round, setRound] = useState<Round | null>(null), [at, setAt] = useState(0);

  const begin = (items: PracticeItem[]) => {
    setRound({ items: items.map(x => ({ ...x, q: shuffleQuestion(x.q) })), picks: [], before: Object.fromEntries(levels.map((l) => [l.name, l.level])) });
    setAt(0);
  };
  const item = round?.items[at], picked = round && item ? round.picks[at] : undefined;
  const pick = (i: number) => {
    if (!round || !item || picked !== undefined) return;
    const picks = [...round.picks]; picks[at] = i;
    setRound({ ...round, picks });
    savePractice({ question: prefix + item.id, correct: i === item.q.right, answered_at: new Date().toISOString() });
  };

  // Keys 1 to 4 answer the question on screen, unless the learner is typing somewhere.
  useEffect(() => {
    if (!item || picked !== undefined) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= item.q.options.length) pick(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const intro = <div><PageTitle stage={4}>Practice</PageTitle><p className="read" style={{ marginTop: 8 }}>Questions from lessons you finished come back a few days after you answer them, so they stick.</p></div>;

  return (
    <div className="col gap">
      {intro}
      {!queue.length ? empty() : !round ? start() : item ? asking() : results()}
      {skills()}
    </div>
  );

  function empty() {
    return <section className={s.panel}><p>Practice opens when you finish your first lesson.</p><div className={s.actions}><Link className="btn go" href={base || "/"}>Back to your path</Link></div></section>;
  }

  function start() {
    const pool = queue.filter((i) => !skill || i.skill === skill), dueHere = pool.filter((i) => i.due);
    const all = dueHere.length || pool.length;
    const choices = [...new Set([...[4, 10].filter((n) => n < all), all])].sort((a, b) => a - b);
    const count = choices.includes(size) ? size : choices[0], mins = Math.max(1, Math.round(count / 2)), wait = daysUntilNext(L.written, L.progress, L.answers);
    const names = [...new Set(queue.map((i) => i.skill))];
    const n = (k: number) => `${k} ${k === 1 ? "question" : "questions"}`;
    return (
      <section className={due.length ? s.panel : `${s.panel} ${s.calm}`} aria-labelledby="start-h">
        <div className={s.head}>
          {!due.length && <svg className={s.ok} aria-hidden viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
          <div>
            <h2 id="start-h" className={s.big}>{due.length ? `${n(due.length)} ${due.length === 1 ? "is" : "are"} waiting` : "You're up to date"}</h2>
            <p className={s.soft}>{due.length ? `From ${list([...new Set(due.map((i) => i.skill))])}.` : `${wait ? `The next questions come back ${days(wait)}. ` : ""}You can still practise now if you like.`}</p>
          </div>
        </div>
        <div className={s.setup}>
          {choices.length > 1 && (
            <fieldset className={s.seg}>
              <legend>Questions</legend>
              <div>
                {choices.map((k) => (
                  <label key={k}>
                    <input type="radio" name="size" value={k} checked={count === k} onChange={() => setSize(k)} />
                    <span>{k === all ? `All ${k}` : k}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div className={s.pick}>
            <label htmlFor="practice-skill">Skill</label>
            <select id="practice-skill" value={skill} onChange={(e) => setSkill(e.target.value)}>
              <option value="">All skills, mixed</option>
              {names.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className={s.go}>
            <button className={due.length ? "btn go" : "btn dark"} onClick={() => begin(pool.slice(0, count))}>{due.length ? `Start ${n(count)}` : `Practise ${n(count)}`}</button>
            <span>About {mins} {mins === 1 ? "minute" : "minutes"}</span>
          </div>
        </div>
      </section>
    );
  }

  function asking() {
    const r = round!, it = item!, wrong = picked !== undefined && picked !== it.q.right, last = at + 1 === r.items.length;
    return (
      <section className={s.panel} aria-label="Question">
        <div className={s.dots} role="img" aria-label={`Question ${at + 1} of ${r.items.length}`}>
          {r.items.map((x, i) => <i key={x.id} className={r.picks[i] === undefined ? (i === at ? s.now : undefined) : r.picks[i] === x.q.right ? s.right : s.wrong} />)}
        </div>
        <div className={s.meta}>
          <p><strong>Question {at + 1} of {r.items.length}</strong><span className={s.chip}>{it.skill}</span></p>
          <Link href={`${base}/lesson/${it.lesson}`}>From lesson {it.lesson}</Link>
        </div>
        <Quiz key={it.id} q={it.q} picked={picked} pick={pick} once />
        {wrong && <p className={s.reread}><Link href={`${base}/lesson/${it.lesson}`}>Reread lesson {it.lesson}</Link> to go over it again.</p>}
        <div className={s.actions}>
          <span className={s.soft}>{picked === undefined ? `Tip: press 1 to ${it.q.options.length} to answer.` : ""}</span>
          <button className="btn go" disabled={picked === undefined} onClick={() => setAt(at + 1)}>{last ? "See results" : "Next question"}</button>
        </div>
      </section>
    );
  }

  function results() {
    const r = round!, missed = r.items.filter((x, i) => r.picks[i] !== x.q.right), right = r.items.length - missed.length;
    const names = [...new Set(r.items.map((x) => x.skill))];
    const after = Object.fromEntries(levels.map((l) => [l.name, l.level]));
    return (
      <section className={s.panel} aria-labelledby="done-h">
        <div role="status"><h2 id="done-h" className={s.big}>{right} of {r.items.length} right</h2></div>
        <div className={s.two}>
          <div className={s.box}>
            <h3>What you answered</h3>
            <ol className={s.review}>
              {r.items.map((x, i) => {
                const ok = r.picks[i] === x.q.right;
                return <li key={x.id}><span className={ok ? s.tick : s.cross} aria-label={ok ? "Right" : "Wrong"}>{ok ? "✓" : "✗"}</span><span>{x.q.ask}{!ok && <><br /><span className={s.soft}>Answer: {x.q.options[x.q.right]}</span></>}</span></li>;
              })}
            </ol>
          </div>
          <div className={s.box}>
            <h3>Your skills</h3>
            {names.map((n) => {
              const was = r.before[n] ?? 0, now = after[n] ?? 0;
              return <p key={n} className={s.moved}><strong>{n}</strong><span className={now > was ? s.up : now < was ? s.down : s.soft}>{now === was ? `Stays ${LEVELS[now]}` : `${LEVELS[was]} → ${LEVELS[now]}`}</span></p>;
            })}
            <p className={s.soft}>Missed questions return tomorrow. Correct reviews return after 3, 7, 14 and then 30 days.</p>
          </div>
        </div>
        <div className={s.actions}>
          {missed.length ? <button className="btn go" onClick={() => begin(missed)}>Redo the {missed.length === 1 ? "one" : missed.length} I missed</button>
            : due.length ? <button className="btn go" onClick={() => begin(due.slice(0, size))}>Keep going, {due.length} waiting</button> : null}
          <button className="btn" onClick={() => setRound(null)}>Done</button>
          <Link className="btn" href={base || "/"}>Back to your path</Link>
        </div>
      </section>
    );
  }

  function skills() {
    const reached = levels.filter((l) => l.level > 0).sort((a, b) => a.level - b.level), later = levels.filter((l) => l.level === 0);
    return (
      <section aria-labelledby="skills-h">
        <h2 id="skills-h">Your skills</h2>
        <p className={s.soft} style={{ margin: "4px 0 8px" }}>For Mastered, complete the skill, record an independent rebuild and pass every question on three scheduled rounds. Early repeats do not count. A miss resets that question.</p>
        {!reached.length && <p>Skills show here once you start a lesson.</p>}
        {reached.map((l) => {
          const mine = queue.filter((i) => i.skill === l.name), waiting = mine.filter((i) => i.due).length;
          const record = L.evidence[l.rebuild];
          return (
            <div key={l.name}><div className="skill">
              <strong>{l.name}<small className={s.sub}>{!mine.length ? "Finish a lesson to practise it" : waiting ? `${waiting} waiting` : "Nothing waiting"}</small></strong>
              <span>{LEVELS[l.level]}</span>
              <div aria-hidden>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= l.level ? "on" : undefined} />)}</div>
              {mine.length ? <button className={`btn ${s.practise}`} onClick={() => { begin(mine.slice(0, 10)); window.scrollTo({ top: 0 }); }} aria-label={`Practise ${l.name}`}>Practise</button> : null}
            </div>
            {l.complete && <details style={{padding:"8px 0 16px"}}>
              <summary>Independent work for {l.name}</summary>
              <div className="col">
                <p>Use 20 minutes of a review block. Rebuild one task from this skill with a changed input, without hints or AI. For a design task, defend a new constraint. Record a test, commit or concrete result.</p>
                <label>Evidence for {l.name}
                  <input className="field" maxLength={2000} value={record?.link ?? ""} onChange={e=>saveEvidence(prefix + l.rebuild,{link:e.target.value,done:false})}/>
                </label>
                <label className="tick"><input type="checkbox" disabled={!record?.link.trim()} checked={!!record?.done} onChange={e=>saveEvidence(prefix + l.rebuild,{done:e.target.checked})}/>I checked this work independently.</label>
              </div>
            </details>}</div>
          );
        })}
        {later.length > 0 && (
          <details className={s.later}>
            <summary>The {later.length} skills you haven&apos;t reached yet</summary>
            <p>{later.map((l) => l.name).join(" · ")}</p>
          </details>
        )}
      </section>
    );
  }
}
