import { expect, test, type Page } from "@playwright/test";
import { GUIDED } from "../src/content/guided";
import type { Question } from "../src/lib/types";

const answer = (page:Page,q:Question)=>page.getByRole("group",{name:q.ask,exact:true}).getByRole("button",{name:q.options[q.right],exact:true}).click();
const button = (page:Page,name:string|RegExp)=>page.getByRole("button",{name,exact:true});

test("lesson 50 saves all five steps and opens the next lesson",async ({page})=>{
  await page.addInitScript(()=>{
    if(localStorage.getItem("learn:device")) return;
    const at="2026-12-01T00:00:00.000Z";
    const recs=Object.fromEntries(Array.from({length:49},(_,i)=>["lesson_progress|"+(i+1),{v:{finished_at:at},at:{finished_at:at}}]));
    localStorage.setItem("learn:device",JSON.stringify({recs,unsent:{}}));
  });
  const lesson=GUIDED[0];
  await page.goto("/lesson/50");
  await page.getByText("Try it in Python", {exact:true}).click();
  await button(page,"Try the bug").click();
  await button(page,"Run Python").click();
  await expect(page.getByText(/What changed\?/)).toBeVisible({timeout:60000});
  for(const [i,topic] of lesson.topics.entries()){
    await answer(page,topic.q);
    await button(page,i===2?"Next: recap":"Next topic").click();
  }
  await button(page,"Add these to my notes").click();
  await button(page,"Next: Code").click();
  await page.getByLabel("experiment.py").fill("def mix(weights, values):\n    return sum(w*x for w,x in zip(weights, values))");
  await button(page,"Run checks").click();
  await expect(page.getByText("Correct.",{exact:true})).toBeVisible({timeout:60000});
  await button(page,"Next: Build").click();
  await button(page,"Run Python").click();
  await button(page,"Add output to evidence").click();
  await expect(page.locator("#proof")).toHaveValue(/Browser simulation/);
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await button(page,"Next: Check").click();
  for (const q of lesson.check) await answer(page,q);
  await button(page,"Next: Finish").click();
  await page.locator("#explain").fill("Changing the weights favours the larger input.");
  await page.reload();
  await button(page,"Finish lesson").click();
  await page.getByRole("link",{name:"Start lesson 51"}).click();
  await expect(page.getByRole("heading",{level:1})).toHaveText("Context engineering for summaries");
  await page.setViewportSize({width:375,height:812});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("search and try a later debugging exercise while preserving the completion order",async({page})=>{
  await page.goto("/course");
  await page.getByLabel("Find a lesson").fill("96");
  await page.getByRole("link",{name:/^96\. /}).click();
  await expect(page.getByText(/Preview mode/)).toBeVisible();
  await button(page,/^Code,/).click();
  await button(page,"Run checks").click();
  await expect(page.getByRole("status").filter({hasText:"Expected"})).toBeVisible({timeout:60000});
  for(const label of ["Give me a hint","Another hint","Another hint","Show me the answer"]) await button(page,label).click();
  await button(page,"Run checks").click();
  await expect(page.getByText("Correct.",{exact:true})).toBeVisible();
  await button(page,/^Finish,/).click();
  await expect(button(page,"Finish lesson")).toBeDisabled();
});

test("the early course can be practised in the browser",async({page})=>{
  await page.goto("/lesson/49");
  await button(page,/^Build,/).click();
  await button(page,"Browser practice").click();
  await button(page,"Run Python").click();
  await button(page,"Add output to evidence").click();
  for(const box of await page.getByRole("checkbox").all()) await box.check();
  await page.reload();
  await expect(button(page,"Build, done")).toBeVisible();
  await button(page,"Full project").click();
  await expect(button(page,"Build, Your project")).toBeVisible();
});
