import type { Question } from "@/lib/types";

/** With `once`, the first answer counts and the right one is shown. Otherwise the learner can try again. */
export function Quiz({ q, picked, pick, once }: { q: Question; picked: number | undefined; pick: (i: number) => void; once?: boolean }) {
  const answered = picked !== undefined, right = picked === q.right;
  return (
    <div className="card quiz" role="group" aria-label={q.ask}>
      <h3>{q.ask}</h3>
      {q.options.map((text, i) => (
        <button key={text} aria-pressed={picked === i} className={once && answered && i === q.right ? "answer" : undefined} disabled={once && answered} style={{ color: "var(--ink)" }} onClick={() => pick(i)}>{text}</button>
      ))}
      <p role="status">{!answered ? "" : right ? `Correct. ${q.why}` : once ? `Not this time. The answer is ${q.options[q.right]}. ${q.why}` : "Not quite. Try another answer."}</p>
    </div>
  );
}
