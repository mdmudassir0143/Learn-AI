"use client";
import Link from "next/link";
import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { base, offset, systems, stageDone, weekOfDesign, type SystemLesson } from "@/content/systems";
import { saveLesson } from "@/lib/learn";
import { EMPTY, isOpen, STEPS } from "@/lib/rules";
import type { Progress } from "@/lib/types";
import { Meadow, StepSlot } from "../Grove";
import { Quiz } from "../Quiz";
import { Write } from "../lesson/Code";
import { TopicGuide, type Guide } from "./TopicGuide";
import { Lab } from "./Labs";
import { useSystems } from "./state";

type Update = (values:Partial<Progress>)=>void;
type Props = {lesson:SystemLesson;p:Progress;save:Update};

export function DesignLesson({n,guide}:{n:number;guide:Guide}){
  const {progress,finished}=useSystems();
  const lesson=systems[n-1], week=weekOfDesign(n), p=progress[n]??EMPTY, step=p.step;
  const save:Update=values=>saveLesson(n+offset,values);
  const slot=useContext(StepSlot);
  const open=isOpen(n,finished), done=!!p.finished_at;
  const missing=STEPS.map((_,i)=>i).filter(i=>!stageDone(lesson,p,i));
  const correct=lesson.practice.filter((q,i)=>p.answers["t"+i]===q.right).length;
  const count=done?7:correct+[1,2,3].filter(i=>stageDone(lesson,p,i)).length;
  const move:Update=change=>{save(change);window.scrollTo(0,0)};
  const back=()=>step===0?move({topic:p.topic-1}):move({step:step-1});
  const next=()=>{
    if(step===0 && p.topic<3) move({topic:p.topic+1});
    else if(step<4) move({step:step+1});
    else if(open&&!missing.length&&!done) move({finished_at:new Date().toISOString()});
  };
  const destination=n%3===0?base+"/review/"+week:base+"/lesson/"+(n+1);
  const label=step===0&&p.topic<3?p.topic===2?"Next: recap":"Next topic":step<4?"Next: "+STEPS[step+1]:"Finish lesson";
  return <div className="col gap">
    {slot&&createPortal(<nav className="steps" aria-label="Lesson steps">
      {STEPS.map((name,i)=><button key={name} aria-current={step===i?"step":undefined} onClick={()=>move({step:i})}>{name}{stageDone(lesson,p,i)&&<span aria-label="complete">✓</span>}</button>)}
    </nav>,slot)}
    <Meadow where={`System Design · Week ${week} · Lesson ${n}${open?"":" · Preview"}`} title={lesson.title}>
      <div className="growth" role="status"><div className="bar"><span style={{width:100*count/7+"%"}}/></div>{count} of 7 activities</div>
    </Meadow>
    <section className="panel" aria-label={STEPS[step]}>
      {step===0&&<LearnDesign guide={guide} lesson={lesson} p={p} save={save} choose={topic=>move({topic})}/>}
      {step===1&&<>
        <Write n={n+offset} e={lesson.exercise} p={p}/>
        <details className="expand"><summary>Test cases · {lesson.exercise.runs[0].checks.length} checks</summary><div className="col">
          {lesson.exercise.runs[0].checks.map(c=><pre className="light" key={c.test}>{c.test}</pre>)}
          <p>These examples test the function in isolation. For a deployed system, repeat the scenario with real storage, concurrent clients and controlled failures.</p>
        </div></details>
      </>}
      {step===2&&<BuildDesign lesson={lesson} p={p} save={save}/>}
      {step===3&&<div className="col gap"><h2>Check your reasoning</h2>{lesson.check.map((q,i)=><Quiz key={q.ask} q={q} picked={p.answers["c"+i]} pick={a=>save({answers:{...p.answers,["c"+i]:a}})}/>)}</div>}
      {step===4&&(done?<div className="col gap"><h2>Lesson {n} complete</h2><p className="read">{lesson.explain}</p><p className="card designText">{p.explanation}</p>
        <Link href={base+"/projects"}>View your design portfolio</Link></div>:<div className="col">
        <p className="eyebrow">Two-minute defense</p><h2>{lesson.explain}</h2>
        <label className="soft" htmlFor="defense">State your decision, the evidence and what would change your mind.</label>
        <textarea className="field" id="defense" rows={5} maxLength={20000} value={p.explanation} onChange={e=>save({explanation:e.target.value})}/>
        {!open&&<p>Preview work is saved. <Link href={base+"/lesson/"+(n-1)}>Finish lesson {n-1}</Link> to record completion.</p>}
        {missing.filter(i=>i<4).map(i=><button key={i} className="link" onClick={()=>move(i===0?{step:0,topic:lesson.practice.findIndex((q,j)=>p.answers["t"+j]!==q.right)}:{step:i})}>Return to {STEPS[i]} · {["answer every topic","pass the code checks","record and review your design","answer both questions"][i]}</button>)}
      </div>)}
      <footer>
        {(step>0||p.topic>0)&&<button className="btn" onClick={back}>Back</button>}
        {step===4&&done?<Link className="btn go" href={destination}>{n%3===0?"Review week "+week:"Start lesson "+(n+1)}</Link>:
          <button className="btn go" onClick={next} disabled={step===4&&(!open||!!missing.length)}>{label}</button>}
      </footer>
    </section>
    <dialog id="quick-note" aria-labelledby="note-title"><form method="dialog" className="col gap">
      <h2 id="note-title">Design lesson {n} notes</h2>
      <textarea aria-label="Notes for this lesson" className="field" rows={6} maxLength={20000} value={p.note} placeholder="Record a trade-off or a question…" onChange={e=>save({note:e.target.value})}/>
      <div className="row between"><Link href={base+"/notes"}>All notes</Link><button className="btn go">Done</button></div>
    </form></dialog>
  </div>;
}

function LearnDesign({lesson,p,save,choose,guide}:Props & {guide:Guide;choose:(i:number)=>void}){
  const i=p.topic,t=lesson.topics[i];
  const recap=lesson.topics.map(t=>t.name+" — "+t.q.why).join("\n");
  return <div className="learn">
    <nav className="topics" aria-label="Topics in this lesson">
      {[...lesson.topics.map(t=>t.name),"Recap"].map((title,j)=><button key={j} aria-current={i===j?"true":undefined} onClick={()=>choose(j)}><i>{j===3?"≡":p.answers["t"+j]===lesson.topics[j].q.right?"✓":j+1}</i><span>{title}</span></button>)}
    </nav>
    {t?<TopicGuide key={i} lesson={lesson} guide={guide} i={i}>
      <Quiz q={t.q} picked={p.answers["t"+i]} pick={a=>save({answers:{...p.answers,["t"+i]:a}})}/>
    </TopicGuide>:<section className="col gap start"><h2>Take this into your design</h2>
      {lesson.topics.map((t,j)=><div key={j} className="col"><h3>{t.name}</h3><p>{t.q.why}</p>
        {p.answers["t"+j]!==t.q.right&&<button className="link" onClick={()=>choose(j)}>Revisit question {j+1}</button>}</div>)}
      <button className="btn" disabled={p.note.includes(recap)||p.note.length+recap.length+2>20000} onClick={()=>save({note:[p.note,recap].filter(Boolean).join("\n\n")})}>{p.note.includes(recap)?"Saved to notes":"Add recap to notes"}</button>
      <p className="read"><b>Coming up.</b> {lesson.project}</p>
    </section>}
  </div>;
}

function Timer({minutes}:{minutes:number}){
  const [remaining,set]=useState(minutes*60), [end,run]=useState(0);
  useEffect(()=>{
    if(!end)return;
    const interval=setInterval(()=>{
      const next=Math.max(0,Math.ceil((end-Date.now())/1000));
      set(next); if(!next)run(0);
    },250);
    return ()=>clearInterval(interval);
  },[end]);
  return <div className="row"><strong>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</strong>
    <button className="btn" disabled={!remaining} onClick={()=>run(end?0:Date.now()+remaining*1000)}>{end?"Pause timer":remaining===minutes*60?"Start timer":"Resume timer"}</button>
    <button className="link" onClick={()=>{run(0);set(minutes*60)}}>Reset timer</button>
    {!remaining&&<span role="status">Time to summarize.</span>}
  </div>;
}

function BuildDesign({lesson,p,save}:Props){
  const field=useRef<HTMLTextAreaElement>(null);
  const [reveal,set]=useState(!!p.tasks.twist);
  const setTask=(key:string,done:boolean)=>save({tasks:{...p.tasks,[key]:done}});
  const record=(line:string)=>{
    if(!p.proof.includes(line))save({proof:[p.proof,line].filter(Boolean).join("\n").slice(0,20000)});
    field.current?.focus();
  };
  return <div className="col gap">
    <section className="col"><p className="eyebrow">Design challenge · {lesson.skill}</p>
      <h2>{lesson.title}</h2><p className="read">{lesson.project}</p>
      {[12,24,32,33,34,35,36].includes(lesson.n)&&<Timer minutes={lesson.n===32?60:lesson.n===33?5:45}/>}
    </section>
    <Lab n={lesson.n} onRecord={record}/>
    <section className="col">
      <label htmlFor="design">Your design and evidence</label>
      <p className="small soft">Sketch the path with arrows, state the rule you protect and record a test. Label any simulated observations.</p>
      <textarea ref={field} id="design" className="field" rows={6} maxLength={20000} value={p.proof} onChange={e=>save({proof:e.target.value})} placeholder="Client → service → storage…"/>
      {!reveal?<button className="btn" onClick={()=>set(true)}>Reveal a new constraint</button>:<>
        <div className="designTwist"><p className="eyebrow">Change of plan</p><p>{lesson.twist}</p></div>
        <label className="tick"><input type="checkbox" checked={!!p.tasks.twist} onChange={e=>setTask("twist",e.target.checked)}/>I updated my design for the new constraint.</label>
        <details className="expand" onToggle={e=>{if(e.currentTarget.open&&!p.tasks.compared)setTask("compared",true)}}><summary>Compare with a worked design</summary>
          <div className="col"><p>{lesson.example}</p><p className="soft">Which assumption differs from yours? Add one reason to keep or change your solution.</p></div>
        </details>
        <label className="tick"><input type="checkbox" disabled={!p.tasks.compared} checked={!!p.tasks.reviewed} onChange={e=>setTask("reviewed",e.target.checked)}/>I compared the worked design with my own and checked a failure case.</label>
      </>}
    </section>
  </div>;
}
