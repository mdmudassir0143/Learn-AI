import { expect, test } from "vitest";
import { LESSONS } from "@/content";
import { LABS } from "@/content/labs";
import { TOTAL, WEEKS } from "@/lib/course";
import { EMPTY, stepDone, practiceQueue, shuffledIndices, shuffleQuestion, skillLevels } from "@/lib/rules";
import activities from "@/content/browser-builds.json";
import { exercise } from "./python";

test("the six-month course has a continuous set of working sessions", () => {
  const sessions = LESSONS;
  expect(sessions.map(l=>l.n)).toEqual(Array.from({length:130},(_,i)=>i+1));
  expect(TOTAL*4).toBe(520);
  expect(sessions.map(l=>l.title)).toEqual(WEEKS.flatMap(w=>w.lessons.map(l=>l.title)));
  for (const l of LABS) {
    expect(l.resource.url).toMatch(/^https:/);
    expect(l.practice[0].options[l.practice[0].right]).toBeTruthy();
    const lesson = sessions[l.n-1];
    expect(lesson.workshop?.reference.code.trim()).toBeTruthy();
    expect(stepDone(lesson, EMPTY, 2)).toBe(false);
    const full = {...EMPTY,proof:"test",tasks:{0:true,1:true,2:true}};
    expect(stepDone(lesson,full,2)).toBe(true);
    expect(stepDone(lesson,{...full,proof:"  "},2)).toBe(false);
  }
});

test("online practice is distinct from real project tasks",()=>{
  expect(activities).toHaveLength(49);
  const tasks={online:true,recorded:true,compared:true,reflected:true};
  const full={...EMPTY,proof:"run",tasks};
  expect(stepDone(LESSONS[0],full,2)).toBe(true);
  expect(stepDone(LESSONS[0],{...full,tasks:{...tasks,online:false}},2)).toBe(false);
  expect(stepDone(LESSONS[0],{...full,proof:""},2)).toBe(false);
  expect(stepDone(LESSONS[49],full,2)).toBe(false);
});
for (const l of LESSONS) test("lesson "+l.n+" workspace runs",async()=>{
  const source = l.workshop?.source ?? activities[l.n-1].source;
  const result = await exercise({runs:[{checks:[]}]},source);
  expect(result.ok,result.message).toBe(true);
  expect(result.output.trim()).toBeTruthy();
});

for (const lab of LABS) {
  const e = lab.exercise;
  if (e) test("lab " + lab.n + " checks the answer and rejects the starter", async () => {
    expect(await exercise(e,e.answer)).toMatchObject({ok:true});
    expect((await exercise(e,e.starter)).ok).toBe(false);
  });
}

test("shuffling preserves the saved answer and its meaning",()=>{
  expect(shuffledIndices(3,()=>0)).toEqual([1,2,0]);
  for (const q of [...LESSONS,...LABS].flatMap(l=>l.practice)) {
    const displayed=shuffleQuestion(q);
    expect(displayed.options[displayed.right]).toBe(q.options[q.right]);
  }
});

test("mastery requires distinct scheduled passes, all lessons and independent evidence",()=>{
  const ls=LESSONS.slice(0,1), progress={1:{...EMPTY,finished_at:"2026-01-01"}};
  const evidence={"rebuild-1":{done:true,link:"recorded a fresh test"}};
  const answer=(day:number,correct=true)=>ls[0].practice.map((_,i)=>({question:"1-"+i,correct,answered_at:new Date(Date.UTC(2026,0,day)).toISOString()}));
  const history=[1,4,11].flatMap(d=>answer(d));
  const level=(days:number[])=>skillLevels(ls,progress,days.flatMap(d=>answer(d)),evidence)[0].level;
  expect(level([1,1,2])).toBe(3);
  expect(level([1,4,11])).toBe(4);
  expect(skillLevels(ls,progress,history)[0].level).toBe(3);
  expect(skillLevels([...ls,{...ls[0],n:2}],progress,history,evidence)[0].level).toBeLessThan(4);
  expect(skillLevels(ls,progress,[...history,...answer(12,false)],evidence)[0].level).toBe(2);
  expect(practiceQueue(ls,progress,history)[0].dueAt).toBe(Date.UTC(2026,0,25));
  expect(practiceQueue(ls,progress,[...history,...answer(25)])[0].dueAt).toBe(Date.UTC(2026,0,55));
});
