import { expect, test } from "vitest";
import { systems, weekNames, weekLessons, drills, stageDone } from "@/content/systems";
import { EMPTY } from "@/lib/rules";
import { systemState } from "@/components/systems/state";
import { emptyState, setFields } from "@/lib/records";
import { exercise } from "./python";

test("every design lesson has a trace, three topics, two checks and an independent challenge",()=>{
  expect(weekNames).toHaveLength(12);
  expect(drills).toHaveLength(12);
  expect(weekNames.flatMap((_,i)=>weekLessons(i+1).map(l=>l.n))).toEqual(Array.from({length:36},(_,i)=>i+1));
  expect(new Set(systems.map(l=>l.project)).size).toBe(36);
  for(const l of systems){
    expect(l.topics).toHaveLength(3);
    expect(l.path).toHaveLength(3);
    expect(l.check).toHaveLength(2);
    for(const q of [...l.practice,...l.check]){
      expect(q.options[q.right]).toBeTruthy();
      expect(q.why).toBeTruthy();
    }
    expect(stageDone(l,{...EMPTY,proof:"a",tasks:{twist:true}},2)).toBe(false);
    expect(stageDone(l,{...EMPTY,proof:"a",tasks:{twist:true,reviewed:true}},2)).toBe(true);
  }
});

test("design records and reviews have independent keys",()=>{
  let data=emptyState();
  const done={finished_at:new Date().toISOString()};
  for(const n of [1,2,3,201,202,203]) data=setFields(data,"lesson_progress|"+n,done);
  data=setFields(data,"week_reviews|1",done);
  data=setFields(data,"practice_answers|a",{question:"1-0"});
  data=setFields(data,"practice_answers|b",{question:"sd-1-0"});
  data=setFields(data,"project_evidence|rebuild-1",{done:true});
  const state=systemState(data);
  expect(Object.keys(state.progress)).toEqual(["1","2","3"]);
  expect(state.next).toBe(4);
  expect(state.answers).toEqual([{question:"1-0"}]);
  expect(state.evidence).toEqual({});
  expect(state.review).toBe(1);
  expect(systemState(setFields(data,"week_reviews|41",done)).review).toBe(0);
});

test("all 36 starters fail and all reference solutions pass in the browser Python runtime",async()=>{
  for(const l of systems){
    const e=l.exercise;
    expect((await exercise(e,e.starter)).ok,l.title).toBe(false);
    const result=await exercise(e,e.answer);
    expect(result.ok,l.title+" "+result.message).toBe(true);
  }
},120000);
