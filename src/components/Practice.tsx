"use client";
import Link from "next/link";
import { useState } from "react";
import { savePractice, useLearn } from "@/lib/learn";
import { LEVELS, pickPractice, skillLevels } from "@/lib/rules";
import { Quiz } from "./Quiz";

export function Practice() {
  const L = useLearn();
  const fresh = () => pickPractice(L.written, L.progress, L.answers);
  const [round, setRound] = useState(fresh), [at, setAt] = useState(0), [picked, setPicked] = useState<number>(), [right, setRight] = useState(0);
  const item = round[at];
  const pick = (i: number) => {
    if (picked !== undefined) return;
    const correct = i === item.q.right;
    setPicked(i); if (correct) setRight(right + 1);
    savePractice({ question: item.id, correct, answered_at: new Date().toISOString() });
  };
  return (
    <div className="col gap">
      <div><h1>Practice</h1><p className="read" style={{ marginTop: 8 }}>Short questions on lessons you finished. Two right answers in a row raise a skill one level, and two wrong answers in a row lower it.</p></div>
      <section className="panel" style={{ background: "#fce8ef", minHeight: 0 }}>
        {!round.length ? <><p>Practice opens when you finish your first lesson.</p><footer><Link className="btn go" href="/">Back to your path</Link></footer></>
          : item ? <><p>Question {at + 1} of {round.length}: {item.skill}</p><Quiz key={item.id} q={item.q} picked={picked} pick={pick} once /><footer><button className="btn go" disabled={picked === undefined} onClick={() => { setAt(at + 1); setPicked(undefined); }}>{at + 1 === round.length ? "See results" : "Next question"}</button></footer></>
          : <><h2 role="status">{right} of {round.length} correct</h2><p>Your skill levels below are up to date.</p><footer><button className="btn" onClick={() => { setRound(fresh()); setAt(0); setRight(0); }}>Practice again</button><Link className="btn go" href="/">Back to your path</Link></footer></>}
      </section>
      <section><h2 style={{ marginBottom: 8 }}>Your skills</h2>
        {skillLevels(L.written, L.progress, L.answers).map((s) => <div key={s.name} className="skill"><strong>{s.name}</strong><span>{LEVELS[s.level]}</span><div aria-hidden>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= s.level ? "on" : undefined} />)}</div></div>)}
      </section>
    </div>
  );
}
