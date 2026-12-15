import type { Question } from "@/lib/types";

/** With `once`, the first answer counts, the right one is shown, and the options are numbered for the keys 1 to 4. Otherwise the learner can try again. */
export function Quiz({ q, picked, pick, once }: { q: Question; picked: number | undefined; pick: (i: number) => void; once?: boolean }) {
  const answered = picked !== undefined, right = picked === q.right;
  return (
    <div className={once ? "card quiz once" : "card quiz"} role="group" aria-label={q.ask}>
      <h3>{q.ask}</h3>
      {q.options.map((text, i) => (
        <button key={text} aria-pressed={picked === i} className={once && answered && i === q.right ? "answer" : undefined} disabled={once && answered} style={{ color: "var(--ink)" }} onClick={() => pick(i)}>
          {once && <span className="key" aria-hidden>{i + 1}</span>}
          <span className="text">{text}</span>
          {once && answered && (i === q.right ? <span className="mark">Right answer</span> : picked === i ? <span className="mark">Your answer</span> : null)}
        </button>
      ))}
      <p role="status">{!answered ? "" : right ? `Correct. ${q.why}` : once ? `Not this time. The answer is ${q.options[q.right]}. ${q.why}` : "Not quite. Try another answer."}</p>
    </div>
  );
}
