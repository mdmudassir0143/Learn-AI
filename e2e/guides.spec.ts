import {expect,test} from "@playwright/test";
import guides from "../src/content/systems/guides.json";
import {experiments} from "../src/content/systems/demos";

test("each topic teaches before the quiz and the experiment can be reset",async({page})=>{
  await page.goto("/system-design/lesson/16");
  const diagram=page.getByRole("img",{name:/Architecture diagram/});
  await expect(diagram).toBeVisible();
  await expect(diagram).toHaveAccessibleName(/Catalog API.*Cache.*Origin/);
  const demo=page.getByRole("region",{name:"Interactive demo"});
  await expect(demo.getByRole("status")).toContainText("50 origin reads");
  await demo.getByRole("checkbox").check();
  await expect(demo.getByRole("status")).toContainText("1 origin read");
  await demo.getByRole("slider").press("End");
  await expect(demo.getByRole("status")).toContainText("99 others");
  await demo.getByText("Reset").click();
  await expect(demo.getByRole("slider")).toHaveValue("50");
  await expect(demo.getByRole("checkbox")).not.toBeChecked();
  for(const [i,topic] of guides[15].topics.entries()){
    if(i)await page.getByText("Next topic",{exact:true}).click();
    await expect(page.getByText(topic.analogy)).toBeVisible();
    await expect(page.getByText(topic.explain)).toBeVisible();
    await expect(page.locator(".quiz")).toBeVisible();
  }
});

test("all 36 interactive diagrams and controls fit narrow screens",async({page})=>{
  test.setTimeout(150000);
  await page.setViewportSize({width:320,height:720});
  for(const {n,nodes} of guides){
    await page.goto("/system-design/lesson/"+n);
    const diagram=page.getByRole("img",{name:/Architecture diagram/});
    await expect(diagram).toBeVisible();
    for(const node of nodes)await expect(diagram).toContainText(node);
    const demo=page.getByRole("region",{name:"Interactive demo"});
    await demo.getByRole("slider").press("End");
    await demo.getByRole("checkbox").check();
    const m=experiments[n];
    await expect(demo.getByRole("status")).toContainText(m.run(m.input[2],true)[0]);
    await page.getByText("Next event →",{exact:true}).click();
    await expect(page.getByRole("button",{name:/Event 2 ·/})).toHaveAttribute("aria-pressed","true");
    expect(await page.locator(".learn").evaluate(el=>el.scrollWidth<=el.clientWidth+2*parseInt(getComputedStyle(el.closest(".panel")!).paddingLeft)+1)).toBe(true);
  }
});
