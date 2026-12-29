"use client";
import { useState, type ReactNode } from "react";
import type guides from "@/content/ai-guides.json";
import type { Topic } from "@/lib/types";
import { foundations } from "@/content/foundation-demos";
import { Experiment, Walkthrough } from "../VisualLesson";
import s from "../systems/TopicGuide.module.css";
import a from "./IllustratedTopic.module.css";

type Comparison = {
  args:string;
  expr:string;
  bug:string;
  fix:string;
  samples:{call:string;out:string;bad:string}[];
};
export type AIGuide = typeof guides[number] & {comparisons?:Comparison[]};

export function IllustratedTopic({guide,topics,at,place,children}:{
  guide:AIGuide;topics:Topic[];at:number;place:string;children:ReactNode
}){
  const current=topics[at], story=guide.topics[at];
  const comparison=guide.comparisons?.[at];
  return <div className={"topicGrid "+s.guide}>
    <section className={"col "+s.story}>
      <p className="eyebrow">{place}</p>
      <h2>{current.head}</h2>
      <div className={s.analogy}><strong>Picture this</strong><p>{story.analogy}</p></div>
      <p className="read">{story.explain}</p>
      <div className="col">
        <h3>In practice</h3>
        {current.concept.map((text,i)=><p className="read" key={i}>{text}</p>)}
      </div>
    </section>
    <div className={s.side}>
      <Walkthrough guide={guide} start={at} title="Trace the flow"
        names={topics.map(t=>t.short)} events={guide.events}/>
      {comparison?<Compare c={comparison}/>:<Experiment demo={foundations[guide.n]}/>}
    </div>
    <section className={"col example "+s.quiz+" "+a.code}>
      <h3>Step through the example</h3>
      {children}
    </section>
  </div>;
}

function Compare({c}:{c:Comparison}){
  const [index,select]=useState(0), [bug,change]=useState(false);
  const sample=c.samples[index], changed=sample.out!==sample.bad;
  return <section className={s.try} aria-label="Interactive demo">
    <div className="row between">
      <p className="eyebrow">Try it yourself</p>
      <button className={s.reset} disabled={!index&&!bug} onClick={()=>{select(0);change(false)}}>Reset</button>
    </div>
    <h3>Which input reveals the bug?</h3>
    <div className={a.buttons} role="group" aria-label="Sample inputs">
      {c.samples.map((_,j)=><button key={j} aria-pressed={index===j} onClick={()=>select(j)}>Input {j+1}</button>)}
    </div>
    <div className={a.snippet}>
      <code>{c.args.replaceAll(",",", ")} = {sample.call}</code>
      <code>result = {bug?c.bug:c.expr}</code>
    </div>
    <label className={s.toggle}><input type="checkbox" checked={bug} onChange={e=>change(e.target.checked)}/>Use the buggy rule</label>
    <div className={s.outcome+" "+a.result} data-error={bug&&changed} role="status" aria-atomic="true">
      <strong>Result · <code>{bug?sample.bad:sample.out}</code></strong>
      {bug?changed?<p>Expected <code>{sample.out}</code>. {c.fix}</p>
        :<p>Both rules agree on this input. Switch inputs to find a case that exposes the bug.</p>
        :<p>Predict what will change when you switch rules. You can edit and run the Python example below.</p>}
    </div>
  </section>;
}
