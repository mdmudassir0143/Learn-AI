import {test,expect} from "@playwright/test";
import guides from "../src/content/ai-guides.json";
import cases from "../src/content/cases.json";

test("explore the project environment and diagram without changing progress",async({page})=>{
  await page.goto("/lesson/1");
  const walk=page.getByRole("region",{name:"Architecture walkthrough"});
  await expect(walk.getByRole("img")).toHaveAccessibleName(/Highlighted. Terminal selects Environment/);
  await walk.getByRole("button",{name:"Next event →"}).click();
  await expect(walk.getByRole("img")).toHaveAccessibleName(/Highlighted. Environment runs Script/);
  await expect(walk.getByText(guides[0].events[1])).toBeVisible();
  const demo=page.getByRole("region",{name:"Interactive demo"});
  await demo.getByRole("slider").press("End");
  await expect(demo.getByRole("status")).toContainText("version 5");
  await demo.getByRole("checkbox").check();
  await expect(demo.getByRole("status")).toContainText("version 2");
  await demo.getByText("Reset").click();
  await expect(demo.getByRole("slider")).toHaveValue("3");
  await expect(page.getByText(guides[0].topics[0].analogy)).toBeVisible();
  await page.getByRole("button",{name:"Show next step"}).click();
  await page.reload();
  await expect(page.getByText("Topic 1 of 3",{exact:true})).toBeVisible();
});

test("switch inputs and compare extraction scores on a phone",async({page})=>{
  await page.setViewportSize({width:320,height:740});
  await page.goto("/lesson/58");
  const demo=page.getByRole("region",{name:"Interactive demo"});
  for(const [i,c] of cases["58"].entries()){
    if(i)await page.getByRole("button",{name:"Next topic"}).click();
    await expect(page.getByText(guides[57].topics[i].explain)).toBeVisible();
    await demo.getByText("Input 2").click();
    await expect(demo.getByRole("status")).toContainText(c.examples[1].out);
    await demo.getByRole("checkbox").check();
    await expect(demo.getByRole("status")).toContainText(c.examples[1].bad);
    await expect(page.getByText("Try it in Python",{exact:true})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
