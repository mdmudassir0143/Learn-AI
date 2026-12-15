"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { weekOf } from "@/lib/course";
import { saveLesson, useLearn } from "@/lib/learn";
import { canFinish, EMPTY, isOpen, stepDone, STEPS } from "@/lib/rules";
import type { Lesson, Progress } from "@/lib/types";
import { Quiz } from "../Quiz";
import { Code } from "./Code";
import { Learn } from "./Learn";

const LOOK = [["Read and answer", "#5ba3e6", "#e1effc"], ["Write and run", "#2f55d4", "#e4eafc"], ["Your project", "#ee8f43", "#fdebdb"], ["2 questions", "#e284ab", "#fce8ef"], ["Explain it", "#1b1f3b", "#eef0f7"]];

export function LessonView({ lesson }: { lesson: Lesson }) {
  const { progress, finished, previews, isWritten } = useLearn();
  const p = progress[lesson.n] ?? EMPTY, n = lesson.n, step = p.step, week = weekOf(n), first = week.lessons[0].n;
  const top = useRef<HTMLElement>(null), moved = useRef(false);
  useEffect(() => { if (moved.current) { moved.current = false; top.current?.scrollIntoView({ block: "start" }); } }, [step, p.topic]);
  const preview = previews.includes(n), open = isOpen(n, finished);
  if (!open && !preview) return (
    <div className="col gap start"><h1>{lesson.title}</h1><p>This lesson opens when you finish lesson {n - 1}.</p><Link className="btn go" href="/">Back to your path</Link></div>
  );

  const go = (values: Partial<Progress>) => { moved.current = true; saveLesson(n, values); };
  const pages = lesson.topics.length, inLearn = step === 0 && p.topic < pages, done = !!p.finished_at, lastOfWeek = n === first + week.lessons.length - 1;
  const missing = [0, 1, 2, 3].filter((i) => !stepDone(lesson, p, i));
  const next = () => (inLearn ? go({ topic: p.topic + 1 }) : step < 4 ? go({ step: step + 1 }) : go({ finished_at: new Date().toISOString() }));
  const back = () => (step === 0 ? go({ topic: Math.min(p.topic, pages) - 1 }) : go({ step: step - 1 }));

  return (
    <div className="col gap">
      <div>
        <Link className="back" href="/"><svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>Back to your path</Link>
        <p className="soft" style={{ marginTop: 10 }}>Week {week.n}, lesson {n - first + 1} of {week.lessons.length}</p>
        <h1 style={{ marginTop: 4 }}>{lesson.title}</h1>
        {!open && <p className="read" style={{ marginTop: 10 }}>This is a preview. You can read and try everything, and finish it after lesson {n - 1}.</p>}
      </div>
      <nav className="steps" ref={top} aria-label="Lesson steps">
        {STEPS.map((name, i) => {
          const ready = i < 4 ? stepDone(lesson, p, i) : done;
          return <button key={name} aria-current={i === step ? "step" : undefined} aria-label={`${name}, ${ready ? "done" : LOOK[i][0]}`} style={{ "--tone": LOOK[i][1], "--tint": LOOK[i][2] } as React.CSSProperties} onClick={() => go({ step: i })}>
            <i style={ready || i === step ? { background: LOOK[i][1] } : undefined} /><span>{name}</span><small>{ready ? "Done" : LOOK[i][0]}</small></button>;
        })}
      </nav>
      <section className="panel" style={{ background: LOOK[step][2] }} aria-label={STEPS[step]}>
        {step === 0 && <Learn lesson={lesson} p={p} toTopic={(topic) => go({ topic })} />}
        {step === 1 && <Code lesson={lesson} p={p} />}
        {step === 2 && <Build lesson={lesson} p={p} />}
        {step === 3 && <div className="col gap"><h2>Check what stayed with you</h2>{lesson.check.map((q, i) => <Quiz key={q.ask} q={q} picked={p.answers["c" + i]} pick={(a) => saveLesson(n, { answers: { ...p.answers, ["c" + i]: a } })} />)}</div>}
        {step === 4 && !done && (
          <div className="col"><h2>Explain it in your own words</h2><label className="read" htmlFor="explain">{lesson.explain}</label>
            <textarea id="explain" className="field" rows={6} maxLength={20000} value={p.explanation} onChange={(e) => saveLesson(n, { explanation: e.target.value })} />
            {missing.map((i) => <button key={i} className="link" onClick={() => go({ step: i })}>{STEPS[i]} is not finished. Go back to it</button>)}</div>
        )}
        {step === 4 && done && (
          <div className="col gap" role="status"><h2>Lesson {n} is done</h2>
            <p className="read">{lesson.skill} {p.answer_shown ? "starts at Familiar, because you used the answer. Practice can raise it." : "starts at Proficient. Practice will bring it back later, so you remember it."}</p>
            <div className="card col"><h3>In your own words</h3><p style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{p.explanation}</p></div>
            <p className="read">This is a good place to stop. You&apos;ll come back to exactly this point.</p></div>
        )}
        <footer>
          {(step > 0 || p.topic > 0) && <button className="btn" onClick={back}>Back</button>}
          {step === 4 && done
            ? lastOfWeek ? <Link className="btn go" href={`/review/${week.n}`}>Review week {week.n}</Link> : isWritten(n + 1) ? <Link className="btn go" href={`/lesson/${n + 1}`}>Start lesson {n + 1}</Link> : <Link className="btn go" href="/">Back to your path</Link>
            : <button className="btn go" disabled={step === 4 && !canFinish(lesson, p, finished)} onClick={next}>{inLearn ? (p.topic === pages - 1 ? "Next: recap" : "Next topic") : step < 4 ? `Next: ${STEPS[step + 1]}` : "Finish lesson"}</button>}
        </footer>
      </section>
      <div className="col"><label htmlFor="note">Notes for this lesson</label><textarea id="note" className="field" rows={4} maxLength={20000} value={p.note} placeholder="Write anything you want to find later" onChange={(e) => saveLesson(n, { note: e.target.value })} /></div>
    </div>
  );
}

function Build({ lesson, p }: { lesson: Lesson; p: Progress }) {
  const { build: b, n } = lesson;
  return (
    <div className="col gap">
      <div className="col"><h2>{b.title}</h2><p className="read">{b.text}</p>{b.needsComputer && <p className="read"><strong>You need a computer for this step.</strong> On a phone, do Check first and come back to this later.</p>}</div>
      {b.steps && <div className="col"><p className="label">Commands you will need</p><pre tabIndex={0}>{b.steps}</pre></div>}
      <div className="card">{b.tasks.map((t, i) => <label key={t} className="tick"><input type="checkbox" checked={!!p.tasks[i]} onChange={(e) => saveLesson(n, { tasks: { ...p.tasks, [i]: e.target.checked } })} /><span>{t}</span></label>)}</div>
      {b.proof && <div className="col"><label htmlFor="proof">{b.proof.label}</label><p className="small">{b.proof.help} Remove anything private first.</p><textarea id="proof" className="field" rows={4} maxLength={20000} value={p.proof} onChange={(e) => saveLesson(n, { proof: e.target.value })} /></div>}
    </div>
  );
}
