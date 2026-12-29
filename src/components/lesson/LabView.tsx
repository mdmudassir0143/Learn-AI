"use client";
import { saveLesson } from "@/lib/learn";
import type { Progress } from "@/lib/types";
import activities from "@/content/browser-builds.json";
import { Playground } from "./Playground";

export function LabView({ n, p }: { n: number; p: Progress }) {
  const { prompt, source } = activities[n-1];
  return <div className="col gap">
    <h3>Browser practice</h3>
    <p className="read">{prompt}</p>
    <p className="read">Predict the output, run the example, then edit it and run again. Add the result to your evidence. This counts for the lesson only. Services and tools outside Python are simulated.</p>
    <Playground name="Practice workspace" project source={source} onRecord={output=>saveLesson(n,{
      tasks:{...p.tasks, recorded:true},
      proof:[p.proof,"Browser practice\n"+output].filter(Boolean).join("\n\n").slice(0,20000)
    })}/>
    <div className="card col">
      <p role="status">{p.tasks.recorded ? "Output added to evidence." : "Run Python and add your output to evidence."}</p>
      <label className="tick"><input type="checkbox" checked={!!p.tasks.compared} onChange={e=>saveLesson(n,{tasks:{...p.tasks,compared:e.target.checked}})}/>I changed the example and compared both results.</label>
      <label className="tick"><input type="checkbox" checked={!!p.tasks.reflected} onChange={e=>saveLesson(n,{tasks:{...p.tasks,reflected:e.target.checked}})}/>I explained my prediction and what I would check in the full project.</label>
    </div>
    <label htmlFor="practice-proof">Practice evidence and explanation</label>
    <textarea id="practice-proof" className="field" rows={6} value={p.proof} maxLength={20000} onChange={e=>saveLesson(n,{proof:e.target.value})}/>
  </div>;
}
