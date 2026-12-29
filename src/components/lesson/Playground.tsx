"use client";
import { useEffect, useRef, useState } from "react";
import { runPython, stopPython } from "@/lib/python";
import type { Lesson, Progress } from "@/lib/types";
import { saveLesson } from "@/lib/learn";

type EditorProps = {source:string; alternate?:string; broken?:string; target?:string; name:string; project?:boolean; onRecord?:(s:string)=>void};
export function Playground({source,alternate,broken,target,name,project,onRecord}:EditorProps) {
  const [code,setCode]=useState(source), [text,setText]=useState(""),[busy,setBusy]=useState(false);
  const [ran,setRan]=useState(false), [saved,setSaved]=useState(false);
  const mounted=useRef(true);
  useEffect(()=>{ mounted.current=true; return ()=>{mounted.current=false;stopPython()}; },[]);
  const change=(s:string)=>{setCode(s);setText("");setRan(false);setSaved(false);};
  async function run(){
    setBusy(true);setRan(false);setSaved(false);setText("Opening Python…");
    try {
      const result=await runPython({kind:"code",title:name,text:"",file:"scratch.py",mode:"script",starter:"",answer:"",runLabel:"Run",hints:[],runs:[{checks:[]}]},code,
        s=>{if(mounted.current && s==="running") setText("Running…")});
      if(mounted.current){
        setText((result.ok ? result.output || "Finished without output. Add print() to inspect a value." : result.output || result.message).slice(0,5000));
        setRan(result.ok && !!result.output);
      }
    }catch{if(mounted.current)setText("Python could not load. Check the connection and try again.")}
    finally{if(mounted.current)setBusy(false)}
  }
  const exportFile=()=>{
    const url=URL.createObjectURL(new Blob([code],{type:"text/plain"}));
    const link=document.createElement("a");link.href=url;link.download="lesson-experiment.py";link.click();URL.revokeObjectURL(url);
  };
  return <div className="card col">
    <h3>{name}</h3>
    <p className="read small">Python runs in this browser. Use sample data only. Save a copy before leaving the page.</p>
    <textarea className="editor" style={{minHeight:project?330:145,height:project?370:175}} value={code} onChange={e=>change(e.target.value)} aria-label={name+" editor"} spellCheck={false} autoCapitalize="off" disabled={busy} maxLength={50000}/>
    <div className="row">
      <button className="btn dark" disabled={busy} onClick={run}>{busy?"Running…":"Run Python"}</button>
      {alternate && <button className="btn" disabled={busy} onClick={()=>change(alternate)}>Second case</button>}
      {broken && <button className="btn" disabled={busy} onClick={()=>change(broken)}>Try the bug</button>}
      <button className="link" disabled={busy} onClick={()=>change(source)}>Reset example</button>
      {project && <><button className="link" disabled={busy} onClick={()=>change("")}>Blank file</button><button className="link" onClick={exportFile}>Save .py</button></>}
    </div>
    <div role="status" className="col">{text && <pre tabIndex={0}>{text}</pre>}
      {ran && target && <p>Original example expected <code>{target}</code>. {text.trim()===target?"Your output matches.":"What changed?"}</p>}</div>
    {ran && onRecord && <button className="btn" disabled={saved} onClick={()=>{onRecord(text);setSaved(true)}}>{saved?"Output added":"Add output to evidence"}</button>}
  </div>
}

export function Workshop({lesson,p}:{lesson:Lesson;p:Progress}){
  const w=lesson.workshop;
  if(!w)return null;
  return <>
    <Playground source={w.source} name="Project workspace" project onRecord={out=>saveLesson(lesson.n,{proof:[p.proof,"Browser simulation\n"+out].filter(Boolean).join("\n\n").slice(0,20000)})}/>
    <div className="card col"><h3>Full project</h3><p className="read">{w.experiment}</p><p className="read">{w.project}</p>
      <p className="read"><strong>Save for your portfolio</strong> &nbsp;{w.proof}</p>
      <p className="small read">Real deployments and provider calls require your own environment. Keep keys outside this page. Label practice results as simulations.</p>
      {(lesson.n===57||lesson.n===74) && <><a href="/invoice_lab.py" download>Download the invoice benchmark generator</a><pre>python3 invoice_lab.py {lesson.n===57?"dev":"test"}</pre><p>Index only documents/. Keep labels separate. Freeze your pipeline before opening the test split in lesson 74.</p></>}
    </div>
  </>;
}
