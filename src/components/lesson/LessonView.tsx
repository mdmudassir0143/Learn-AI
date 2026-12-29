"use client";
import Link from "next/link";
import { createPortal } from "react-dom";
import { Meadow, StepSlot } from "../Grove";
import { ReceiptPractice } from "./ModelDemos";
import { useContext, useEffect, useRef } from "react";
import { weekOf } from "@/lib/course";
import { saveLesson, useLearn } from "@/lib/learn";
import { canFinish, EMPTY, isOpen, stepDone, STEPS } from "@/lib/rules";
import type { Lesson, Progress } from "@/lib/types";
import { Quiz } from "../Quiz";
import { LabView } from "./LabView";
import { Workshop } from "./Playground";
import { FieldNotes } from "./FieldNotes";
import { Code } from "./Code";
import { Learn, type AIGuide } from "./Learn";

const LOOK = [
  ["Read and answer", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"],
  ["Write and run", "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"],
  ["Your project", "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l10 5"],
  ["2 questions", "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6"],
  ["Explain it", "M5 21V4q3-2 8 0t7 0v10q-3 2-7 0t-8 0"]
];

export function LessonView({ lesson, guide }: { lesson: Lesson; guide:AIGuide }) {
  const { progress, finished, previews, isWritten, named } = useLearn();
  const p = progress[lesson.n] ?? EMPTY, n = lesson.n, step = p.step, week = weekOf(n), first = week.lessons[0].n;
  const slot = useContext(StepSlot);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) { moved.current = false; window.scrollTo(0, 0); } }, [step, p.topic]);
  const preview = previews.includes(n), open = isOpen(n, finished);
  if (!open && !preview) return (
    <div className="col gap start"><h1>{named(lesson.title)}</h1><p>This lesson opens when you finish lesson {n - 1}.</p><Link className="btn go" href="/">Back to your path</Link></div>
  );

  const go = (values: Partial<Progress>) => { moved.current = true; saveLesson(n, values); };
  const pages = lesson.topics.length, inLearn = step === 0 && p.topic < pages, done = !!p.finished_at, lastOfWeek = n === first + week.lessons.length - 1;
  const missing = [0, 1, 2, 3].filter((i) => !stepDone(lesson, p, i));
  const next = () => (inLearn ? go({ topic: p.topic + 1 }) : step < 4 ? go({ step: step + 1 }) : go({ finished_at: new Date().toISOString() }));
  const back = () => (step === 0 ? go({ topic: Math.min(p.topic, pages) - 1 }) : go({ step: step - 1 }));

  const activities = done ? pages + 4 : lesson.topics.filter((t,i) => p.answers["t"+i] === t.q.right).length
    + [1,2,3].filter(i => stepDone(lesson,p,i)).length;
  const steps = <nav className="steps" aria-label="Lesson steps">
    {STEPS.map((name, i) => {
      const ready = i < 4 ? stepDone(lesson, p, i) : done;
      return <button key={name} aria-current={i === step ? "step" : undefined} aria-label={`${name}, ${ready ? "done" : LOOK[i][0]}`} onClick={() => go({ step: i })}>
        <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={ready ? "M4 12l5 5L20 6" : LOOK[i][1]} /></svg>
        <span className={ready ? "checked" : ""}>{name}</span>
      </button>;
    })}
  </nav>;
  return (
    <div className="col gap">
      {slot && createPortal(steps, slot)}
      <Meadow where={`Week ${week.n}  ·  Lesson ${n}${open ? "" : "  ·  Preview mode"}`} title={n === 50 ? "How language models work" : named(lesson.title)}>
        <div className="growth" role="status"><div className="bar"><span style={{width:`${100 * activities / (pages+4)}%`}} /></div>{activities} of {pages + 4} activities</div>
      </Meadow>
      <section className="panel" aria-label={STEPS[step]}>
        {step === 0 && <Learn guide={guide} lesson={lesson} p={p} toTopic={(topic) => go({ topic })} />}
        {step === 1 && <>
          <Code lesson={lesson} p={p} />
          {lesson.workshop && <section className="card col">
            <p className="label">Project example</p>
            <h3>{lesson.workshop.reference.name}</h3>
            <p className="read">{lesson.workshop.reference.why}</p>
            <pre tabIndex={0}>{lesson.workshop.reference.code}</pre>
            <p className="small soft">Reference for the full project. The exercise above runs in your browser with sample data.</p>
          </section>}
        </>}
        {step === 2 && <Build lesson={lesson} p={p} />}
        {step === 3 && <div className="col gap"><h2>Check what stayed with you</h2>{lesson.check.map((q, i) => <Quiz key={q.ask} q={q} picked={p.answers["c" + i]} pick={(a) => saveLesson(n, { answers: { ...p.answers, ["c" + i]: a } })} />)}</div>}
        {step === 4 && !done && (
          <div className="col"><h2>Explain it in your own words</h2><label className="read" htmlFor="explain">{lesson.explain}</label>
            <textarea id="explain" className="field" rows={6} maxLength={20000} value={p.explanation} onChange={(e) => saveLesson(n, { explanation: e.target.value })} />
            {!open && <p><Link href={`/lesson/${n-1}`}>Finish lesson {n-1}</Link> to record completion. Your preview work is saved.</p>}
            {missing.map((i) => <button key={i} className="link" onClick={() => go({ step: i })}>{STEPS[i]} is not finished. Go back to it</button>)}</div>
        )}
        {step === 4 && done && (
          <div className="col gap" role="status"><h2>Lesson {n} is done</h2>
            <p className="read">{lesson.skill} {p.answer_shown ? "starts at Familiar, because you used the answer. Practice can raise it." : "is ready for spaced practice. Check your current level in Practice."}</p>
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
      <dialog id="quick-note" aria-labelledby="note-title">
        <form method="dialog" className="col gap">
          <h2 id="note-title">Lesson {n} notes</h2>
          <textarea aria-label="Notes for this lesson" className="field" rows={6} maxLength={20000} value={p.note} placeholder="Write an idea or a question…" onChange={e=>saveLesson(n,{note:e.target.value})} />
          <div className="row between">
            <Link href="/notes">All notes</Link>
            <button className="btn go">Done</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

function Build({ lesson, p }: { lesson: Lesson; p: Progress }) {
  const { build: b, n } = lesson;
  return (
    <div className="col gap">
      <div className="col"><h2>{b.title}</h2><p className="read">{b.text}</p>{b.needsComputer && <p className="read"><strong>Choose how to practise.</strong> Use the browser exercise below to test the idea, or follow the project instructions on your computer for real files and services.</p>}</div>
      {n === 50 && <ReceiptPractice />}
      {!lesson.workshop && <div className="row" role="group" aria-label="Build mode">
        {["Full project", "Browser practice"].map((label,i)=><button key={label} className={!!p.tasks.online===!!i ? "btn dark" : "btn"} aria-pressed={!!p.tasks.online===!!i} onClick={()=>saveLesson(n,{tasks:{...p.tasks,online:!!i}})}>{label}</button>)}
      </div>}
      {!lesson.workshop && p.tasks.online ? <LabView n={n} p={p} /> : <>
      <FieldNotes n={n} />
      {lesson.workshop && <Workshop lesson={lesson} p={p} />}
      {b.steps && <div className="col"><p className="label">Commands you will need</p><pre tabIndex={0}>{b.steps}</pre></div>}
      <div className="card">{b.tasks.map((t, i) => <label key={t} className="tick"><input type="checkbox" checked={!!p.tasks[i]} onChange={(e) => saveLesson(n, { tasks: { ...p.tasks, [i]: e.target.checked } })} /><span>{t}</span></label>)}</div>
      {b.proof && <div className="col"><label htmlFor="proof">{b.proof.label}</label><p className="small">{b.proof.help} Remove anything private first.</p><textarea id="proof" className="field" rows={4} maxLength={20000} value={p.proof} onChange={(e) => saveLesson(n, { proof: e.target.value })} /></div>}
      </>}
    </div>
  );
}
