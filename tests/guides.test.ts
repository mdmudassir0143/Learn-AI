import {expect, test} from "vitest";
import {systems} from "@/content/systems";
import guides from "@/content/systems/guides.json";
import {experiments} from "@/content/systems/demos";

test("every design topic has a distinct analogy, worked explanation and diagram",()=>{
  expect(guides.map(g=>g.n)).toEqual(systems.map(l=>l.n));
  const topics=guides.flatMap(g=>g.topics);
  expect(new Set(topics.map(t=>t.analogy)).size).toBe(108);
  expect(new Set(topics.map(t=>t.explain)).size).toBe(108);
  for(const g of guides){
    expect(g.topics).toHaveLength(3);
    expect(g.nodes).toHaveLength(4);
    expect(g.trace).toHaveLength(3);
    expect(g.trace.every(t=>t.length>0)).toBe(true);
    expect([...new Set(g.trace.flat())].sort()).toEqual(g.arrows.map((_,i)=>i));
    expect(g.icons).toMatch(/^[csid]{4}$/);
    expect(g.arrows).toHaveLength(g.layout==="parallel"?4:3);
    expect(g.topics.every(t=>t.explain.length>150 && t.analogy.length>40)).toBe(true);
  }
});

test("each experiment responds to both controls and handles its entire slider range",()=>{
  expect(new Set(Object.values(experiments).map(m=>m.title)).size).toBe(36);
  for(const {n} of systems){
    const {run,input:[,min,max,initial]}=experiments[n];
    expect(initial).toBeGreaterThanOrEqual(min);
    expect(initial).toBeLessThanOrEqual(max);
    const values=new Set<string>();
    let differs=false;
    for(let x=min;x<=max;x++){
      const off=run(x,false).join(" "), on=run(x,true).join(" ");
      expect(off+on).not.toMatch(/undefined|NaN|Infinity/);
      values.add(off);
      if(off!==on) differs=true;
    }
    expect(values.size,n.toString()).toBeGreaterThan(1);
    expect(differs,n.toString()).toBe(true);
  }
});

test("parallel reads, atomic holds and independent permission checks change outcomes",()=>{
  expect(experiments[28].run(160,true)[0]).toContain("800 ms");
  expect(experiments[28].run(160,false)[0]).toContain("890 ms");
  expect(experiments[17].run(7,true)[0]).toContain("6 declined");
  expect(experiments[36].run(20,true)[0]).toContain("Hold");
  expect(experiments[36].run(18,false)[0]).toContain("pilot");
});
