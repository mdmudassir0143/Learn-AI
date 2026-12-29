import { expect, test } from "@playwright/test";
import { base, systems } from "../src/content/systems";

test("switch courses, complete the first design lesson and keep independent progress",async({page})=>{
  const l=systems[0];
  const click=(name:string)=>page.getByRole("button",{name,exact:true}).click();
  const answer=(q:typeof l.practice[number])=>page.getByRole("group",{name:q.ask,exact:true}).getByRole("button",{name:q.options[q.right],exact:true}).click();
  await page.goto("/");
  await page.getByRole("main").getByRole("link",{name:"System Design"}).click();
  await page.getByRole("link",{name:"Start lesson"}).click();
  await click("Next event →");
  await expect(page.getByText(l.topics[1].example)).toBeVisible();
  for(const [i,t] of l.topics.entries()){
    await answer(t.q);
    await click(i<2?"Next topic":"Next: recap");
  }
  await click("Add recap to notes");
  await click("Next: Code");
  await page.getByLabel(l.exercise.file).fill(l.exercise.answer);
  await click(l.exercise.runLabel);
  await expect(page.getByText("Correct.",{exact:true})).toBeVisible({timeout:60000});
  await click("Next: Build");
  await page.getByRole("slider").first().press("Home");
  await click("Add result to design");
  await expect(page.getByLabel("Your design and evidence")).toHaveValue(/3 s worst-case/);
  await click("Reveal a new constraint");
  await page.getByRole("checkbox").first().check();
  await page.getByText("Compare with a worked design").click();
  await page.getByRole("checkbox").last().check();
  await click("Next: Check");
  for(const q of l.check)await answer(q);
  await click("Next: Finish");
  await expect(page.getByRole("button",{name:"Finish lesson"})).toBeDisabled();
  await page.locator("#defense").fill("Measure lag from reconnect to render.");
  await click("Finish lesson");
  await page.reload();
  await expect(page.getByRole("link",{name:"Start lesson 2"})).toBeVisible();
  await page.goto(base+"/notes");
  await expect(page.getByLabel("Lesson 1 notes")).toHaveValue(/.+/);
  await page.goto(base+"/projects");
  const download=page.waitForEvent("download");
  await click("Download case study");
  expect((await download).suggestedFilename()).toBe("grove-design-1.md");
  await page.goto(base);
  await expect(page.getByText(/1 of 36 lessons complete/)).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("link",{name:"Start lesson"})).toHaveAttribute("href","/lesson/1");
  await page.goto("/practice");
  await expect(page.getByText(/Practice opens/)).toBeVisible();
});

test("search and preview a later design challenge on a phone",async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto(base);
  await page.getByRole("searchbox").fill("36");
  await page.getByRole("link",{name:/Defend your architecture/}).click();
  await expect(page.getByText(/Lesson 36 · Preview/)).toBeVisible();
  await page.getByRole("button",{name:"Build",exact:true}).click();
  await page.getByRole("button",{name:"Start timer"}).click();
  await expect(page.getByRole("button",{name:"Pause timer"})).toBeVisible();
  await page.getByRole("button",{name:"Finish",exact:true}).click();
  await expect(page.getByRole("button",{name:"Finish lesson"})).toBeDisabled();
  expect(await page.evaluate(()=>document.body.scrollWidth<=innerWidth)).toBe(true);
});

test("a weekly drill opens after three lessons and saves separately",async({page})=>{
  await page.goto(base+"/review/1");
  await expect(page.getByText(/Complete all three/)).toBeVisible();
  await page.evaluate(()=>{
    const now=new Date().toISOString();
    const recs=Object.fromEntries([201,202,203].map(n=>["lesson_progress|"+n,{v:{finished_at:now},at:{finished_at:now}}]));
    localStorage.setItem("learn:device",JSON.stringify({recs,unsent:{}}));
  });
  await page.reload();
  await page.getByRole("textbox").first().fill("sorted(set(a)-set(b))");
  await page.getByRole("textbox").last().fill("Test offline edits.");
  await page.getByRole("button",{name:"4 out of 5"}).click();
  await page.getByRole("button",{name:"Finish week 1"}).click();
  await page.reload();
  await expect(page.getByRole("link",{name:"Start week 2"})).toHaveAttribute("href",base+"/lesson/4");
});

test("a completed course offers its portfolio and independent practice",async({page})=>{
  await page.goto(base);
  await page.getByRole("searchbox").waitFor();
  await page.evaluate(()=>{
    const now=new Date().toISOString();
    const done={v:{finished_at:now},at:{finished_at:now}};
    const recs=Object.fromEntries([
      ...Array.from({length:36},(_,i)=>["lesson_progress|"+(201+i),done]),
      ...Array.from({length:12},(_,i)=>["week_reviews|"+(41+i),done])
    ]);
    localStorage.setItem("learn:device",JSON.stringify({recs,unsent:{}}));
  });
  await page.reload();
  await expect(page.getByRole("link",{name:"View projects"})).toHaveAttribute("href",base+"/projects");
  await page.getByRole("link",{name:/Practice/}).click();
  await page.getByRole("button",{name:"Start 4 questions"}).click();
  for(let i=0;i<4;i++){
    await expect(page.getByRole("link",{name:/From lesson/})).toHaveAttribute("href",/^\/system-design\/lesson\//);
    await page.locator(".quiz button").first().click();
    await page.getByRole("button",{name:i===3?"See results":"Next question"}).click();
  }
  const saved=await page.evaluate(()=>Object.entries(JSON.parse(localStorage.getItem("learn:device")!).recs)
    .filter(([key])=>key.startsWith("practice_answers|")).map(([,rec])=>(rec as {v:{question:string}}).v.question));
  expect(saved).toHaveLength(4);
  expect(saved.every(id=>id.startsWith("sd-"))).toBe(true);
  await page.goto("/practice");
  await expect(page.getByText(/Practice opens/)).toBeVisible();
});
