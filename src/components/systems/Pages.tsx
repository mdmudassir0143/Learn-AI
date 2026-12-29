"use client";
import Link from "next/link";
import { useState } from "react";
import { base, drills, offset, projects, reviewOffset, systems, weekLessons, weekNames, weekOfDesign } from "@/content/systems";
import { NO_REVIEW, saveEvidence, saveLesson, saveReview } from "@/lib/learn";
import { started } from "@/lib/rules";
import { Meadow, PageTitle } from "../Grove";
import s from "../Home.module.css";
import { PracticeView } from "../Practice";
import { useSystems } from "./state";

export function DesignHome(){
  const {finished,next,review,reviews,progress}=useSystems();
  const lesson=systems[next-1];
  const current=review || (lesson?weekOfDesign(next):12);
  const [expanded,expand]=useState<number|null>(null);
  const [query,search]=useState("");
  const term=query.trim().toLowerCase();
  const title=review?"Review week "+review:lesson?.title??"Your design portfolio";
  const url=review?base+"/review/"+review:lesson?base+"/lesson/"+next:base+"/projects";
  const action=review?"Start review":!lesson?"View projects":started(progress[next])?"Continue":"Start lesson";
  const results=systems.filter(l=>!term||l.n===Number(term)||[l.title,l.skill,...l.topics.map(t=>t.name)].join(" ").toLowerCase().includes(term));
  return <div className={s.page}>
    <div className="courseChoice"><Link href="/">AI Engineering</Link><strong>System Design</strong></div>
    <Meadow where={review?"Week "+review+" · Independent practice":lesson?`Week ${current} · Lesson ${next}`:"All 36 lessons complete"} title={title}>
      <Link className="btn go" href={url}>{action}<span aria-hidden>→</span></Link>
    </Meadow>
    <section className="col">
      <div className="row between">
        <div className="col"><h2>System Design</h2><span className="small soft">{finished.size} of 36 lessons complete · 12 weeks · 3 projects</span></div>
        <input type="search" className="field designSearch" placeholder="Find a lesson" aria-label="Find a lesson" value={query} onChange={e=>search(e.target.value)}/>
      </div>
      <details className="expand"><summary>How to study · 4¼ hours a week</summary>
        <div className="col read"><p>Plan three 75-minute sessions and a 30-minute independent review each week. You’ll build progress sync, a ticket booking service and an AI tutor. Basic Python helps. Code runs here in your browser.</p>
        <p>Trace a request, test code, then defend a decision when the requirements change. Quizzes and Python checks give automatic feedback. Compare your designs with worked examples and keep your own evidence in <Link href={base+"/projects"}>Projects</Link>.</p>
        <p>Preview any lesson. Complete them in order to unlock weekly reviews. Revisit earlier decisions with <Link href={base+"/practice"}>Practice</Link>.</p></div>
      </details>
      {!results.length&&<p role="status">No lessons found. Try a topic or lesson number.</p>}
      {weekNames.map((name,i)=>{
        const w=i+1, list=weekLessons(w), visible=list.filter(l=>results.includes(l));
        if(!visible.length)return null;
        const open=!!term || (expanded??current)===w, count=list.filter(l=>finished.has(l.n)).length;
        return <div className="phase designWeek" key={w}>
          <button aria-expanded={open} disabled={!!term} onClick={()=>expand(open?0:w)}>
            <span><small>Week {w} · {projects[Math.floor(i/4)][0]}</small><strong>{name}</strong></span>
            <span className="small soft">{count} / 3 <span aria-hidden>{open?"−":"+"}</span></span>
          </button>
          {open&&<ol className={s.lessons}>
            {visible.map(l=><li key={l.n}><Link href={base+"/lesson/"+l.n} aria-current={next===l.n?"step":undefined}>
              <span className={finished.has(l.n)?s.done:s.number}>{finished.has(l.n)?<><span className="sr">Completed </span>✓</>:l.n}</span>
              <span>{l.title}</span><span aria-hidden className={s.chevron}>→</span>
            </Link></li>)}
            {!term&&<li>{count===3?<Link href={base+"/review/"+w}><span className={s.done}>{reviews[w]?.finished_at?"✓":"☆"}</span>Week {w} review</Link>:
              <div className={s.locked}>Week {w} review <small>Opens after lesson {w*3}</small></div>}</li>}
          </ol>}
        </div>;
      })}
    </section>
  </div>;
}

export function DesignPractice(){
  const L=useSystems();
  return <PracticeView L={L} base={base} prefix="sd-"/>;
}

export function DesignNotes(){
  const {progress,next}=useSystems();
  const [query,search]=useState("");
  const list=systems.filter(l=>progress[l.n]?.note&&[l.title,progress[l.n].note,l.n].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="col gap"><PageTitle stage={3}>Design notes</PageTitle>
    <input type="search" className="field" aria-label="Search notes" placeholder="Search your notes" value={query} onChange={e=>search(e.target.value)}/>
    {!list.length&&<p>{query?"No matching notes.":"Open Notes in a lesson or save a topic recap to collect your ideas here."} <Link href={base+"/lesson/"+Math.min(next,36)}>Go to lesson</Link></p>}
    {list.map(l=><section className="card col" key={l.n}><h3><Link href={base+"/lesson/"+l.n}>{l.n}. {l.title}</Link></h3>
      <textarea className="field" aria-label={"Lesson "+l.n+" notes"} rows={6} maxLength={20000} value={progress[l.n].note} onChange={e=>saveLesson(offset+l.n,{note:e.target.value})}/>
    </section>)}
  </div>;
}

export function DesignProjects(){
  const {progress,evidence,finished}=useSystems();
  return <div className="col gap">
    <PageTitle stage={6}>Design projects</PageTitle>
    <p className="read">Each group of 12 lessons builds one case study. Save your design decisions and defenses in the lessons, then download your work here.</p>
    {projects.map(([name,goal,criteria],i)=>{
      const list=systems.slice(i*12,i*12+12), key="project-"+i, ev=evidence[key];
      const count=list.filter(l=>finished.has(l.n)).length;
      const entries=list.filter(l=>progress[l.n]?.proof.trim()||progress[l.n]?.explanation.trim());
      function download(){
        const text=entries.map(l=>{
          const p=progress[l.n];
          return ["## "+l.n+". "+l.title,l.project,"**New constraint** "+l.twist,p.proof,l.explain,p.explanation].join("\n\n");
        }).join("\n\n");
        const url=URL.createObjectURL(new Blob([["# "+name,goal,criteria,ev?.link,text].join("\n\n")],{type:"text/markdown"}));
        const a=document.createElement("a");
        a.href=url;a.download="grove-design-"+(i+1)+".md";a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      }
      return <section key={name} className="card col">
        <p className="eyebrow">Project {i+1} · {count} of 12 lessons</p><h2>{name}</h2><p>{goal}</p>
        <p className="soft">{criteria}</p>
        <div className="row"><Link href={base+"/lesson/"+(list.find(l=>!finished.has(l.n))??list[11]).n}>{count===12?"Revisit defense":count?"Continue project":"Start project"}</Link>
          {entries.length>0&&<button className="btn" onClick={download}>Download case study</button>}
        </div>
        <details className="expand"><summary>Decisions &amp; evidence · {entries.length} saved</summary>
          <div className="col gap">{list.map(l=><div className="col" key={l.n}>
            <Link href={base+"/lesson/"+l.n}>{l.n}. {l.title}</Link>
            {progress[l.n]?.proof&&<p className="designText">{progress[l.n].proof}</p>}
            {progress[l.n]?.explanation&&<p className="designText soft">{progress[l.n].explanation}</p>}
          </div>)}
          <label className="col">Portfolio link or private reference (optional)<input className="field" maxLength={2000} value={ev?.link??""} onChange={e=>saveEvidence("sd-"+key,{link:e.target.value})}/></label>
          <label className="tick"><input type="checkbox" checked={!!ev?.done} disabled={count<12} onChange={e=>saveEvidence("sd-"+key,{done:e.target.checked})}/>I reviewed all 12 decisions against the project criteria.</label>
          </div>
        </details>
      </section>;
    })}
  </div>;
}

export function DesignReview({n}:{n:number}){
  const {finished,reviews}=useSystems();
  const pending=weekLessons(n).find(l=>!finished.has(l.n));
  if(pending)return <section className="col gap"><PageTitle stage={2}>Week {n} review</PageTitle><p>Complete all three lessons to open this review.</p><Link href={base+"/lesson/"+pending.n}>Go to lesson {pending.n}</Link></section>;
  const [name,prompt,example,answer]=drills[n-1], r=reviews[n]??NO_REVIEW;
  const field=(key:string,label:string)=><label className="col">{label}<textarea className="field" rows={5} maxLength={5000} value={r.answers[key]??""} onChange={e=>saveReview(reviewOffset+n,{answers:{...r.answers,[key]:e.target.value}})}/></label>;
  return <div className="col gap">
    <PageTitle stage={5}>Week {n} review</PageTitle>
    <section className="panel">
      <p className="eyebrow">20 min · Independent coding</p><h2>{name}</h2>
      <p>{prompt}</p><pre className="light">{example}</pre>
      {field("0","Write code or pseudocode from memory. Include an edge case and the time cost.")}
      <details className="expand"><summary>Compare your approach</summary><div><p>{answer}</p></div></details>
      <p className="eyebrow">10 min · Design defense</p>
      {field("1","Revisit "+weekNames[n-1]+". Which decision would you change under a new constraint? How would you test it?")}
      <div className="col"><h3>Could you repeat this without help?</h3>
        <div className="rate">{[1,2,3,4,5].map(x=><button key={x} aria-pressed={r.rating===x} aria-label={x+" out of 5"} onClick={()=>saveReview(reviewOffset+n,{rating:x})}>{x}</button>)}</div>
        <p className="soft small">1 means you needed help. 5 means you could explain it independently.</p>
      </div>
      <div className="row">{r.finished_at?<Link className="btn go" href={n===12?base+"/projects":base+"/lesson/"+(n*3+1)}>{n===12?"View projects":"Start week "+(n+1)}</Link>:
        <button className="btn go" disabled={!r.rating||!r.answers[0]?.trim()||!r.answers[1]?.trim()} onClick={()=>saveReview(reviewOffset+n,{finished_at:new Date().toISOString()})}>Finish week {n}</button>}</div>
    </section>
  </div>;
}
