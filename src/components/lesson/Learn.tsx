"use client";
import { useState } from "react";
import { saveLesson, useLearn } from "@/lib/learn";
import type { Lesson, Progress, Topic } from "@/lib/types";
import { Playground } from "./Playground";
import { ModelDemo } from "./ModelDemos";
import { Quiz } from "../Quiz";

export function Learn({ lesson, p, toTopic }: { lesson: Lesson; p: Progress; toTopic: (i: number) => void }) {
  const count = lesson.topics.length, at = Math.min(p.topic, count), topic = lesson.topics[at];
  const known = (i: number) => p.answers["t" + i] === lesson.topics[i].q.right;
  return (
    <div className="learn">
      <nav className="topics" aria-label="Topics in this lesson">
        {lesson.topics.map((t, i) => (
          <button key={t.short} aria-current={i === at ? "true" : undefined} onClick={() => toTopic(i)}><i>{known(i) ? "✓" : i + 1}</i><span>{lesson.n === 50 ? ["Tokens","Attention","Prediction"][i] : t.short}</span></button>
        ))}
        <button aria-current={at === count ? "true" : undefined} onClick={() => toTopic(count)}><i aria-hidden>☰</i><span>Recap</span></button>
      </nav>
      <div className="body col wide">
        {topic
          ? <TopicView demo={lesson.n === 50 ? at : undefined} key={at} t={topic} place={`Topic ${at + 1} of ${count}`} picked={p.answers["t" + at]} pick={(i) => saveLesson(lesson.n, { answers: { ...p.answers, ["t" + at]: i } })} />
          : <Recap lesson={lesson} p={p} />}
      </div>
    </div>
  );
}

function TopicView({ demo, t, place, picked, pick }: { demo?: number; t: Topic; place: string; picked: number | undefined; pick: (i: number) => void }) {
  return (
    <>
      {demo !== undefined && <ModelDemo at={demo} />}
      <div className="topicGrid">
        <section className="col">
          <p className="eyebrow">{demo !== undefined ? "In Python" : place}</p>
          <h2>{t.head}</h2>
          {t.concept.map(c => <p key={c} className="read">{c}</p>)}
        </section>
        <section className="col example"><h3>Step through the example</h3><Walk code={t.example} walk={t.walk} /></section>
      </div>
      <div className="resources">
      <details className="expand">
        <summary>Examples, common mistakes & reading</summary>
        <div className="col gap">
      <section className="col"><h3>Why you need it</h3><p className="read">{t.why}</p><pre className="light" tabIndex={0}>{t.whyCode}</pre></section>
      <section className="col">
        <h3>In a real app: {t.realTitle}</h3><p className="read">{t.real}</p><pre tabIndex={0}>{t.realCode}</pre><p className="read">{t.realNote}</p>
        <p className="label">{t.interactive ? "Try these variations" : "You would also use it for"}</p><ul>{t.uses.map((u) => <li key={u}>{u}</li>)}</ul>
      </section>
      <section className="col">
        <h3>A common mistake</h3><p className="read">{t.slip}</p><pre className="light" tabIndex={0}>{t.slipCode}</pre>
        <p className="see"><strong>What you see:</strong> {t.slipSee}</p><p className="read"><strong>Fix:</strong> {t.slipFix}</p>
      </section>
      <section className="col"><h3>Remember</h3><p className="read">{t.remember}</p>
        {t.link && <p>Read <a href={t.link.url} target="_blank" rel="noopener">{t.link.name}</a>, about {t.link.time}.</p>}
      </section>
        </div>
      </details>
      {t.interactive && <details className="expand">
        <summary>Try it in Python</summary>
        <Playground {...t.interactive} name={"Try " + t.short.toLowerCase()} />
      </details>}
      </div>
      <Quiz q={t.q} picked={picked} pick={pick} />
    </>
  );
}

function Walk({ code, walk }: { code: string; walk: Topic["walk"] }) {
  const [at, setAt] = useState(0), last = at === walk.length - 1;
  return (
    <>
      <div className="walk" tabIndex={0} role="group" aria-label="Code"><div>
        {code.split("\n").map((line, i) => <p key={i} className={walk[at][0].includes(i) ? "on" : undefined}>{line}</p>)}
      </div></div>
      <div className="card col">
        <div className="walk-text" role="status"><p className="soft">Step {at + 1} of {walk.length}</p><p>{walk[at][1]}</p></div>
        <div className="row">
          <button className="btn" onClick={() => setAt(last ? 0 : at + 1)}>{last ? "Watch again" : "Show next step"}</button>
          {at > 0 && <button className="link" onClick={() => setAt(at - 1)}>Previous step</button>}
        </div>
      </div>
    </>
  );
}

function Recap({ lesson, p }: { lesson: Lesson; p: Progress }) {
  const {named} = useLearn();
  const points = lesson.topics.map((t) => t.remember), text = points.join("\n"), added = p.note.includes(text);
  return (
    <>
      <section className="col start">
        <p className="soft">Last page of Learn</p><h2>What you learned</h2>
        <ul className="read">{points.map((x) => <li key={x}>{x}</li>)}</ul>
        <button className="btn" disabled={added} onClick={() => saveLesson(lesson.n, { note: (p.note.trim() ? p.note.trim() + "\n" : "") + text })}>{added ? "Added to your notes" : "Add these to my notes"}</button>
      </section>
      <section className="col gap">
        <div className="col"><h2>You can leave the rest</h2><p className="read">{lesson.restText}</p></div>
        {lesson.later.length > 0 && <div className="card col"><h3>Comes back when you need it</h3>
          {lesson.later.map((x) => <div key={x.name} className="row between"><p><strong>{named(x.name)}</strong><br />{named(x.why)}</p><span className="soft">{x.when}</span></div>)}</div>}
        <div className="card col"><h3>{lesson.workshop ? "Skip this week" : "Skip for this course"}</h3>{lesson.skip.map((x) => <p key={x.name}><strong>{named(x.name)}</strong><br />{named(x.why)}</p>)}</div>
      </section>
    </>
  );
}
