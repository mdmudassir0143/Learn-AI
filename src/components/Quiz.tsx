import { useState } from "react";
import { shuffledIndices } from "@/lib/rules";
import type { Question } from "@/lib/types";

/** With `once`, the first answer counts, the right one is shown, and the options are numbered for the keys 1 to 4. Otherwise the learner can try again. */
export function Quiz({ q, picked, pick, once }: { q: Question; picked: number | undefined; pick: (i: number) => void; once?: boolean }) {
  // Saved answers keep their canonical indices. Practice has already shuffled
  // the round so its keyboard shortcuts match the displayed positions.
  const [order] = useState(() => once ? q.options.map((_, i) => i) : shuffledIndices(q.options.length));
  const compact = !once && q.options.length <= 4 && q.options.every(option => option.length <= 14);
  const answered = picked !== undefined, right = picked === q.right;
  return (
    <div className={once ? "card quiz once" : compact ? "card quiz compact" : "card quiz"} role="group" aria-label={q.ask}>
      <h3>{q.ask}</h3>
      {order.map(i => (
        <button key={i} aria-pressed={picked === i} className={once && answered && i === q.right ? "answer" : undefined} disabled={once && answered} style={{ color: "var(--ink)" }} onClick={() => pick(i)}>
          {once && <span className="key" aria-hidden>{i + 1}</span>}
          <span className="text">{q.options[i]}</span>
          {once && answered && (i === q.right ? <span className="mark">Right answer</span> : picked === i ? <span className="mark">Your answer</span> : null)}
        </button>
      ))}
      <p role="status">{!answered ? "" : right ? `Correct. ${q.why}` : once ? `Not this time. The answer is ${q.options[q.right]}. ${q.why}` : "Not quite. Try another answer."}</p>
    </div>
  );
}
