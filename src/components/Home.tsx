"use client";
import Link from "next/link";
import { Meadow } from "./Grove";
import { TOTAL } from "@/lib/course";
import { useLearn } from "@/lib/learn";
import { started } from "@/lib/rules";
import s from "./Home.module.css";

export function Home() {
  const { week, next, finished, toReview, progress, reviews, named } = useLearn();
  const count = week.lessons.filter(l => finished.has(l.n)).length;
  const reviewed = !!reviews[week.n]?.finished_at;
  const reviewOpen = reviewed || !!toReview;
  const current = week.lessons.find(l => l.n === next);
  const hero = toReview
    ? { where: `Week ${toReview.n} of 27`, title: "Review your week", href: `/review/${toReview.n}`, button: "Start review" }
    : next > TOTAL || !current
      ? { where: "All 27 weeks", title: "You finished the course", href: "/practice", button: "Practice" }
      : { where: `Week ${week.n}  ·  Lesson ${next}`, title: named(current.title), href: `/lesson/${next}`, button: started(progress[next]) ? "Continue" : "Start lesson" };
  return <div className={s.page}>
    <div className="courseChoice"><strong>AI Engineering</strong><Link href="/system-design">System Design</Link></div>
    <Meadow where={hero.where} title={hero.title}>
      <Link className="btn go" href={hero.href}>{hero.button}<svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></Link>
    </Meadow>
    <section aria-labelledby="week">
      <div className={s.heading}>
        <h2 id="week">Week {week.n}: {named(week.title)}</h2>
        <span>{count} of {week.lessons.length} complete</span>
      </div>
      <ol className={s.lessons}>
        {week.lessons.map(l => <li key={l.n}>
          <Link href={`/lesson/${l.n}`} aria-current={l.n === next ? "step" : undefined}>
            <span className={finished.has(l.n) ? s.done : s.number}>{finished.has(l.n) ? <><span className="sr">Completed </span>✓</> : l.n}</span>
            <span>{named(l.title)}</span>
            {l.n === next && <span className={s.current}>Up next</span>}
            <Chevron />
          </Link>
        </li>)}
        <li>{reviewOpen
          ? <Link href={`/review/${week.n}`}><span className={s.done}>{reviewed ? "✓" : "☆"}</span>Week {week.n} review<Chevron /></Link>
          : <div className={s.locked}>
            <svg width="18" height="18" aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
            Week {week.n} review <small>Opens after lesson {week.lessons.at(-1)?.n}</small>
          </div>}
        </li>
      </ol>
    </section>
  </div>;
}

function Chevron() {
  return <svg aria-hidden className={s.chevron} width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6" /></svg>;
}
