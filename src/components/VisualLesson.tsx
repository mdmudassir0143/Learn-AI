"use client";
import { useState } from "react";
import type { Experiment as ExperimentModel } from "@/content/systems/demos";
import s from "./systems/TopicGuide.module.css";

type Diagram = {
  nodes:string[];
  arrows:string[];
  icons:string;
  layout:string;
  trace:number[][];
};

export function Walkthrough({guide,start,names,events,title="Trace the scenario"}:{
  guide:Diagram;start:number;names:string[];events:string[];title?:string
}){
  const [at,set]=useState(start);
  return (
      <section className={s.walk} aria-label="Architecture walkthrough">
        <div className="row between"><h3>{title}</h3><small>{at+1} / 3</small></div>
        <MapView guide={guide} at={at}/>
        <div role="status" className={s.event}><strong>{names[at]}</strong><p>{events[at]}</p></div>
        <div className={s.controls}>
          <div>{names.map((name,j)=><button key={j} aria-label={`Event ${j+1} · ${name}`} aria-pressed={at===j} onClick={()=>set(j)}>{j+1}</button>)}</div>
          <button className="btn" onClick={()=>set((at+1)%3)}>{at===2?"Replay":"Next event →"}</button>
        </div>
      </section>
  );
}

// Draw the icons on a 16-pixel grid to match Grove's garden artwork.
function Pixel({kind}:{kind:string}){
  return <svg viewBox="0 0 16 16" width="32" height="32" fill="#214737" shapeRendering="crispEdges" aria-hidden>
    {kind==="c"?<>
      <path d="M2 2h12v10h2v2H0v-2h2z"/>
      <path fill="#96cdb9" d="M3 3h10v8H3z"/>
      <path fill="#fffce5" d="M4 4h7v1H4zm0 2h4v1H4zM3 12h10v1H3z"/>
      <path d="M9 7h3v3H9z"/>
    </>:kind==="d"?<>
      <path d="M4 1h8v1h2v12h-2v1H4v-1H2V2h2z"/>
      <path fill="#f3b474" d="M4 2h8v1h1v1H3V3h1zM3 5h10v3H3zm0 4h10v4H3zm1 4h8v1H4z"/>
      <path fill="#fff1c4" d="M4 3h6v1H4zm0 3h2v2H4zm0 4h2v2H4z"/>
    </>:kind==="i"?<>
      <path d="M3 1h8v1h1v1h1v1h1v11H3z"/>
      <path fill="#fff2cb" d="M4 2h6v3h3v9H4z"/>
      <path fill="#d07a50" d="M5 4h4v1H5zm0 3h7v1H5zm0 2h7v1H5zm0 2h4v1H5z"/>
    </>:<>
      <path d="M2 2h12v12H2z"/>
      <path fill="#99c7df" d="M3 3h10v4H3zm0 5h10v5H3z"/>
      <path fill="#fff7cd" d="M4 4h2v2H4zm0 5h2v2H4z"/>
      <path d="M8 5h4v1H8zm0 5h4v1H8z"/>
    </>}
  </svg>;
}

function MapView({guide,at}:{guide:Diagram;at:number}){
  // Nodes are in reading order. A chain returns across the lower row.
  const chain=guide.layout==="chain", parallel=guide.layout==="parallel";
  const paths=chain?[[0,1],[1,2],[2,3]]:parallel?[[0,1],[0,2],[1,3],[2,3]]:[[0,1],[0,2],[2,3]];
  const places=chain?[s.top,s.right,s.reverse]:parallel?[s.top,s.left,s.right,s.bottom]:[s.top,s.left,s.bottom];
  const selected=(edge:number)=>guide.trace[at].includes(edge);
  const summary=paths.map(([a,b],i)=>(selected(i)?"Highlighted. ":"")+guide.nodes[a]+" "+guide.arrows[i]+" "+guide.nodes[b]).join(". ");
  return <div className={s.map} role="img" aria-label={"Architecture diagram. "+summary}>
    {(chain?[0,1,3,2]:[0,1,2,3]).map((j,k)=>
      <div key={j} className={s.node} data-lit={paths.some((pair,i)=>selected(i)&&pair.includes(j))}
        style={{gridArea:["1 / 1","1 / 3","3 / 1","3 / 3"][k]}}>
        <Pixel kind={guide.icons[j]}/>{guide.nodes[j]}
      </div>)}
    {places.map((place,i)=><span key={i} className={s.edge+" "+place} data-lit={selected(i)}>
      <b>{guide.arrows[i]}</b>
    </span>)}
  </div>;
}

export function Experiment({demo}:{demo:ExperimentModel}){
  const [label,min,max,initial]=demo.input;
  const [value,adjust]=useState(initial), [option,toggle]=useState(false);
  const [result,reason]=demo.run(value,option);
  return <section className={s.try} aria-label="Interactive demo">
    <div className="row between"><p className="eyebrow">Try it yourself</p>
      <button className={s.reset} onClick={()=>{adjust(initial);toggle(false)}} disabled={value===initial&&!option}>Reset</button>
    </div>
    <h3>{demo.title}</h3>
    <label className={s.dial}>
      <span>{label}</span><strong>{value}</strong>
      <input aria-label={label} type="range" min={min} max={max} value={value} onChange={e=>adjust(e.target.valueAsNumber)}/>
    </label>
    <label className={s.toggle}><input type="checkbox" checked={option} onChange={e=>toggle(e.target.checked)}/>{demo.option}</label>
    <div className={s.outcome} role="status" aria-atomic="true">
      <strong>{result}</strong><p>{reason}</p>
    </div>
  </section>;
}
