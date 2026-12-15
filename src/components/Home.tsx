"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PROJECTS, TOTAL } from "@/lib/course";
import { useLearn } from "@/lib/learn";
import { duePractice, EMPTY, started, STEPS } from "@/lib/rules";
import s from "./Home.module.css";

/** The entrance plays on the first visit to Home in a tab, not on every return. */
let entered = false;
const SEEN = "home-seen-finished";

const Arrow = () => <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
const Chev = () => <svg aria-hidden className={s.chev} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>;

export function Home() {
  const L = useLearn(), { week, next, finished, toReview } = L, first = week.lessons[0].n;
  const p = L.progress[next] ?? EMPTY, questions = duePractice(L.written, L.progress, L.answers);
  const project = PROJECTS[week.n <= 4 ? 0 : week.n <= 10 ? 1 : week.n <= 17 ? 2 : week.n <= 21 ? 3 : 4];
  const got = project.evidence.filter((_, i) => L.evidence[`${project.id}-${i}`]?.done).length;
  const [enter] = useState(() => !entered);
  const [fresh, setFresh] = useState(0);
  useEffect(() => {
    entered = true;
    const seen = Number(localStorage.getItem(SEEN) ?? finished.size);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after mount: the count is only known in the browser
    if (finished.size > seen) setFresh(next - 1);
    localStorage.setItem(SEEN, String(finished.size));
  }, [finished.size, next]);

  const lesson = !toReview && next <= TOTAL && L.isWritten(next);
  const hero = toReview ? { where: `Week ${toReview.n} of 27`, title: "Review your week", text: "Every lesson this week is done. Look back once before you go on.", href: `/review/${toReview.n}`, button: "Start review" }
    : next > TOTAL ? { where: "All 27 weeks", title: "You finished the course", text: "Keep your skills fresh with practice.", href: "/practice", button: "Practice" }
    : !L.isWritten(next) ? { where: `Week ${week.n} of 27`, title: `Lesson ${next} is not written yet`, text: "You have finished everything that is ready. Practice what you know, or see what comes next.", href: "/course", button: "See the course" }
    : { where: `Week ${week.n}, lesson ${next - first + 1} of ${week.lessons.length}`, title: week.lessons[next - first].title, href: `/lesson/${next}`, button: started(p) ? "Continue" : "Start lesson",
        text: !started(p) ? "Three topics to learn, then you use them. Stop after any step." : `You stopped at ${STEPS[p.step]}, step ${p.step + 1} of 5.` };
  return (
    <div className={`col wide${enter ? " " + s.enter : ""}`}>
      <section className={s.hero}>
        <div className={s.copy}>
          <p className={s.where}>{hero.where}</p>
          <h1>{L.named(hero.title)}</h1>
          {lesson && (
            <ol className={s.steps} aria-label={`Step ${p.step + 1} of 5`}>
              {STEPS.map((step, i) => <li key={step} className={i < p.step ? s.past : i === p.step ? s.here : undefined}>{step}</li>)}
            </ol>
          )}
          <p className={s.text}>{hero.text}</p>
          <Link className={s.go} href={hero.href}>{hero.button}<Arrow /></Link>
        </div>
        <div className={s.map}>
          <div className={s.squares} role="img" aria-label={`${finished.size} of ${TOTAL} lessons done`}>
            {Array.from({ length: TOTAL }, (_, i) => {
              const n = i + 1, cls = finished.has(n) ? (n === fresh ? `${s.done} ${s.fresh}` : s.done) : n === next ? `${s.now}${fresh ? " " + s.ring : ""}` : undefined;
              return <span key={n} className={cls} style={enter ? { animationDelay: `${i * 6}ms` } : undefined} />;
            })}
          </div>
          <p className={s.key} aria-hidden><span>Done</span><span className={s.keyNow}>Next</span></p>
        </div>
      </section>
      <div className={s.home}>
        <section className={s.week}>
          <h2>Week {week.n}: {L.named(week.title)}</h2>
          <p className={s.skip}>Skip for now: {week.skip}</p>
          <ol className={s.path}>
            {week.lessons.map((l) => {
              const done = finished.has(l.n), now = l.n === next && L.isWritten(l.n);
              return <Stop key={l.n} state={done ? s.done : now ? s.now : ""} mark={done ? "✓" : l.n - first + 1} title={L.named(l.title)} href={done || now ? `/lesson/${l.n}` : undefined}
                note={done ? "Done" : now ? "Your next lesson" : !L.isWritten(l.n) ? "Not written yet" : `Opens after lesson ${l.n - 1}`} />;
            })}
            <Stop state={L.reviews[week.n]?.finished_at ? s.done : toReview ? s.now : ""} mark="R" title={`Week ${week.n} review`} href={toReview ? `/review/${week.n}` : undefined} note={toReview ? "Look back and rate your week" : `Opens after lesson ${first + week.lessons.length - 1}`} />
          </ol>
        </section>
        <aside className={s.aside}>
          <section className={`${s.card} ${s.check}`}>
            <div className={s.head}><span className={s.chip}><svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12a8 8 0 1 1-3-6.2M20 3v5h-5" /></svg></span><h2>Keep it fresh</h2></div>
            <p>{!finished.size ? "Practice opens when you finish your first lesson." : questions ? `${questions} quick ${questions === 1 ? "question is" : "questions are"} due on lessons you finished.` : "You're up to date. Questions come back a few days after you answer them."}</p>
            {questions > 0 && <Link className="btn dark" href="/practice">Practice now</Link>}
          </section>
          <section className={`${s.card} ${s.build}`}>
            <div className={s.head}><span className={s.chip}><svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h7l2 3h9v10H3z" /></svg></span><h2>You&apos;re building: {L.named(project.title)}</h2></div>
            <div className={s.meter} role="img" aria-label={`${got} of ${project.evidence.length} pieces of evidence ready`}>{project.evidence.map((_, i) => <span key={i} className={i < got ? s.got : undefined} />)}</div>
            <p>{got} of {project.evidence.length} pieces of evidence ready to show an employer.</p>
            <Link className="btn" href="/projects">Open project</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Stop({ state, mark, title, note, href }: { state: string; mark: React.ReactNode; title: string; note: string; href?: string }) {
  return (
    <li className={state || undefined}>
      <span className={s.rail} aria-hidden><span className={s.dot}>{mark}</span><span className={s.tail} /></span>
      <div className={s.what}>
        <div>{href ? <Link href={href}>{title}</Link> : <strong>{title}</strong>}<span>{note}</span></div>
        {href && <Chev />}
      </div>
    </li>
  );
}
