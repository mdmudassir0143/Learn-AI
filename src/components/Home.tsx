"use client";
import Link from "next/link";
import { PROJECTS, TOTAL } from "@/lib/course";
import { useLearn } from "@/lib/learn";
import { EMPTY, pickPractice, started, STEPS } from "@/lib/rules";

export function Home() {
  const L = useLearn(), { week, next, finished, toReview } = L, first = week.lessons[0].n;
  const p = L.progress[next] ?? EMPTY, questions = pickPractice(L.written, L.progress, L.answers).length;
  const project = PROJECTS[week.n <= 4 ? 0 : week.n <= 10 ? 1 : week.n <= 17 ? 2 : week.n <= 21 ? 3 : 4];
  const got = project.evidence.filter((_, i) => L.evidence[`${project.id}-${i}`]?.done).length;
  const hero = toReview ? { where: `Week ${toReview.n} of 27`, title: "Review your week", text: "Every lesson this week is done. Look back once before you go on.", href: `/review/${toReview.n}`, button: "Start review" }
    : next > TOTAL ? { where: "All 27 weeks", title: "You finished the course", text: "Keep your skills fresh with practice.", href: "/practice", button: "Practice" }
    : !L.isWritten(next) ? { where: `Week ${week.n} of 27`, title: `Lesson ${next} is not written yet`, text: "You have finished everything that is ready. Practice what you know, or see what comes next.", href: "/course", button: "See the course" }
    : { where: `Week ${week.n}, lesson ${next - first + 1} of ${week.lessons.length}`, title: week.lessons[next - first].title, href: `/lesson/${next}`, button: started(p) ? "Continue" : "Start lesson",
        text: !started(p) ? "Three topics to learn, then you use them. Stop after any step." : `You stopped at ${STEPS[p.step]}, step ${p.step + 1} of 5.` };
  return (
    <div className="col wide">
      <section className="hero">
        <div><p>{hero.where}</p><h1>{L.named(hero.title)}</h1><p className="read">{hero.text}</p><Link className="btn" href={hero.href}>{hero.button}</Link></div>
        <div className="squares" role="img" aria-label={`${finished.size} of ${TOTAL} lessons done`}>{Array.from({ length: TOTAL }, (_, i) => <span key={i} className={finished.has(i + 1) ? "done" : i + 1 === next ? "now" : undefined} />)}</div>
      </section>
      <div className="home">
        <section>
          <h2>Week {week.n}: {L.named(week.title)}</h2>
          <ol className="path">
            {week.lessons.map((l) => {
              const done = finished.has(l.n), now = l.n === next && L.isWritten(l.n);
              return <Stop key={l.n} state={done ? "done" : now ? "now" : ""} mark={done ? "✓" : l.n - first + 1} title={L.named(l.title)} href={done || now ? `/lesson/${l.n}` : undefined}
                note={done ? "Done" : now ? "Your next lesson" : !L.isWritten(l.n) ? "Not written yet" : `Opens after lesson ${l.n - 1}`} />;
            })}
            <Stop state={L.reviews[week.n]?.finished_at ? "done" : toReview ? "now" : ""} mark="R" title={`Week ${week.n} review`} href={toReview ? `/review/${week.n}` : undefined} note={toReview ? "Look back and rate your week" : `Opens after lesson ${first + week.lessons.length - 1}`} />
          </ol>
        </section>
        <aside>
          <section className="tint" style={{ background: "#fce8ef" }}><h2>Keep it fresh</h2><p>{questions ? `${questions} quick questions on lessons you finished.` : "Practice opens when you finish your first lesson."}</p>{questions > 0 && <Link className="btn" href="/practice">Practice now</Link>}</section>
          <section className="tint" style={{ background: "#fdebdb" }}><h2>You&apos;re building: {L.named(project.title)}</h2><p>{got} of {project.evidence.length} pieces of evidence ready to show an employer.</p><Link className="btn" href="/projects">Open project</Link></section>
        </aside>
      </div>
    </div>
  );
}

function Stop({ state, mark, title, note, href }: { state: string; mark: React.ReactNode; title: string; note: string; href?: string }) {
  return <li className={state}><span className="rail" aria-hidden><span className="dot">{mark}</span><span className="tail" /></span><div className="what">{href ? <Link href={href}>{title}</Link> : <strong>{title}</strong>}<span className="soft">{note}</span></div></li>;
}
