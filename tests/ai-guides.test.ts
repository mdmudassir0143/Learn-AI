import {test,expect} from "vitest";
import {LESSONS} from "@/content";
import guides from "@/content/ai-guides.json";
import cases from "@/content/cases.json";
import {foundations} from "@/content/foundation-demos";
import {script} from "./python";

test("all AI topics have individual analogies, explanations and a complete lesson diagram",()=>{
  expect(guides.map(g=>g.n)).toEqual(LESSONS.map(l=>l.n));
  const topics=guides.flatMap(g=>g.topics);
  expect(new Set(topics.map(t=>t.analogy)).size).toBe(390);
  expect(new Set(topics.map(t=>t.explain)).size).toBe(390);
  for(const [i,g] of guides.entries()){
    expect(g.topics).toHaveLength(LESSONS[i].topics.length);
    expect(g.nodes).toHaveLength(4);
    expect(g.events).toHaveLength(3);
    expect(g.events.every(t=>t.length>20)).toBe(true);
    expect(g.arrows).toHaveLength(g.layout==="parallel"?4:3);
    expect(g.trace).toHaveLength(3);
    expect([...new Set(g.trace.flat())].sort()).toEqual(g.arrows.map((_,i)=>i));
    expect(g.icons).toMatch(/^[csdi]{4}$/);
    expect(g.topics.every(t=>t.analogy.length>25 && t.explain.length>100)).toBe(true);
  }
});

test("the first 49 lessons have responsive models with valid controls",()=>{
  expect(Object.keys(foundations)).toHaveLength(49);
  for(let n=1;n<=49;n++){
    const {run,input:[,min,max,initial]}=foundations[n];
    expect(initial).toBeGreaterThanOrEqual(min);
    expect(initial).toBeLessThanOrEqual(max);
    const outcomes=new Set<string>();
    let changes=false;
    for(let v=min;v<=max;v++){
      const a=run(v,false).join(" "), b=run(v,true).join(" ");
      expect(a+b).not.toMatch(/undefined|NaN|Infinity/);
      if(a!==b)changes=true;
      outcomes.add(a);
    }
    expect(outcomes.size,String(n)).toBeGreaterThan(1);
    expect(changes,String(n)).toBe(true);
  }
});

test("every comparison matches both Python expressions for both examples",async()=>{
  expect(Object.keys(cases)).toHaveLength(81);
  const code:string[]=[];
  for(const [key,group] of Object.entries(cases)){
    expect(group.map(c=>c.label)).toEqual(LESSONS[+key-1].topics.map(t=>t.short));
    for(const c of group){
      const samples=c.examples.slice(0,2);
      expect(samples.some(t=>t.out!==t.bad)).toBe(true);
      for(const [expr,result] of [[c.expr,"out"],[c.bug,"bad"]] as const){
        code.push("def check("+c.args+"):", "    return "+expr);
        for(const x of samples) code.push("assert repr(check("+x.call+")) == "+JSON.stringify(x[result])+", "+JSON.stringify(c.label));
      }
    }
  }
  const [,err]=await script({"main.py":code.join("\n")},"main.py");
  expect(err).toBeNull();
});
