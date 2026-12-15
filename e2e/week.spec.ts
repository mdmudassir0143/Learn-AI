import { expect, test, type Page } from "@playwright/test";
import { lesson as three } from "../src/content/lessons/003";

const at = "2026-12-01T10:00:00.000Z";
const finished = (page: Page, count: number) => page.addInitScript(([count, at]) => {
  if (localStorage.getItem("learn:device")) return;
  const recs = Object.fromEntries(Array.from({ length: count as number }, (_, i) => [`lesson_progress|${i + 1}`, { v: { finished_at: at, explanation: "I can explain it" }, at: { finished_at: at, explanation: at } }]));
  localStorage.setItem("learn:device", JSON.stringify({ recs, unsent: {} }));
}, [count, at] as const);

test("put the Git steps in order", async ({ page }) => {
  await finished(page, 2);
  await page.goto("/lesson/3");
  await page.getByRole("button", { name: /^Code/ }).click();
  await page.getByRole("button", { name: "Check the order" }).click();
  await expect(page.getByText(/^Not yet\./)).toBeVisible();
  if (three.exercise.kind !== "order") throw new Error("expected the ordering exercise");
  const steps = three.exercise.items.map((i) => i.code);
  for (let place = 0; place < steps.length; place++) {
    const now = await page.locator(".order code").allTextContents();
    for (let from = now.indexOf(steps[place]); from > place; from--) await page.getByRole("button", { name: `Move up: ${steps[place]}`, exact: true }).click();
  }
  await page.getByRole("button", { name: "Check the order" }).click();
  await expect(page.getByText("Correct. This is the order teams use every day.")).toBeVisible();
});

test("review week 1, then go on to week 2", async ({ page }) => {
  await finished(page, 4);
  await page.goto("/");
  await page.getByRole("link", { name: "Start review" }).click();
  await page.getByRole("textbox").first().fill("Virtual environments");
  await page.getByRole("button", { name: "4 out of 5" }).click();
  await page.getByRole("button", { name: "Finish week 1" }).click();
  await page.getByRole("link", { name: "Back to your path" }).click();
  await expect(page.getByRole("heading", { name: "Lists, tuples and looping" })).toBeVisible();
  await expect(page.getByText("Week 2: Collections and functions")).toBeVisible();
  await page.getByRole("link", { name: "Start lesson" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Lists, tuples and looping" })).toBeVisible();
});

test("the week 2 exercises run and pass in the browser", async ({ page }) => {
  test.setTimeout(240_000);
  await finished(page, 8);
  for (const n of [5, 6, 7, 8, 9]) {
    await page.goto(`/lesson/${n}`);
    await page.getByRole("button", { name: /^Code/ }).click();
    for (const name of ["Give me a hint", "Another hint", "Another hint", "Show me the answer"]) await page.getByRole("button", { name }).click();
    await page.getByRole("button", { name: "Run program" }).click();
    await expect(page.getByText("Correct.", { exact: true })).toBeVisible({ timeout: 90_000 });
    if (n === 7) await page.screenshot({ path: "test-results/shots/lesson-7-code.png" });
  }
});
