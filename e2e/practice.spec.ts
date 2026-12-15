import { expect, test, type Page } from "@playwright/test";

const at = "2026-12-01T10:00:00.000Z";
const finished = (page: Page, count: number) => page.addInitScript(([count, at]) => {
  if (localStorage.getItem("learn:device")) return;
  const recs = Object.fromEntries(Array.from({ length: count as number }, (_, i) => [`lesson_progress|${i + 1}`, { v: { finished_at: at, explanation: "I can explain it" }, at: { finished_at: at, explanation: at } }]));
  localStorage.setItem("learn:device", JSON.stringify({ recs, unsent: {} }));
}, [count, at] as const);

test("choose how many questions and which skill, then start", async ({ page }) => {
  await finished(page, 4);
  await page.goto("/practice");
  await expect(page.getByRole("heading", { name: /questions are waiting/ })).toBeVisible();
  await expect(page.getByRole("radio", { name: "4" })).toBeChecked();
  await expect(page.getByRole("button", { name: "Start 4 questions" })).toBeVisible();
  await page.getByRole("radio", { name: "10" }).check();
  await expect(page.getByRole("button", { name: "Start 10 questions" })).toBeVisible();
  await page.screenshot({ path: "test-results/shots/practice-setup.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/shots/practice-setup-phone.png" });
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.getByRole("combobox", { name: "Skill" }).selectOption("Python setup");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await page.getByRole("button", { name: "Start 3 questions" }).click();
  await expect(page.getByText("Question 1 of 3", { exact: true })).toBeVisible();
});
