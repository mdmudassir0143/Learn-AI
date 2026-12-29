import { expect, test, type Page } from "@playwright/test";
import { lesson as one } from "../src/content/lessons/001";

const shot = (page: Page, name: string) => page.screenshot({ path: `test-results/shots/${name}.png`, fullPage: true });
const option = (page: Page, ask: string, text: string) => page.getByRole("group", { name: ask, exact: true }).getByRole("button", { name: text, exact: true });

test("do lesson 1 from start to finish, with real Python, and find it saved", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  page.on("pageerror", (e) => problems.push(String(e)));
  await page.goto("/");
  await shot(page, "home");
  await page.getByRole("link", { name: "Start lesson" }).click();
  for (const [i, t] of one.topics.entries()) {
    await expect(page.getByRole("heading", { name: t.head })).toBeVisible();
    await page.getByRole("button", { name: "Show next step" }).click();
    await option(page, t.q.ask, t.q.options[(t.q.right + 1) % t.q.options.length]).click();
    await expect(page.getByText("Not quite. Try another answer.")).toBeVisible();
    await option(page, t.q.ask, t.q.options[t.q.right]).click();
    if (i === 2) await shot(page, "learn");
    await page.getByRole("button", { name: i < 2 ? "Next topic" : "Next: recap" }).click();
  }
  await page.getByRole("button", { name: "Add these to my notes" }).click();
  await shot(page, "recap");
  await page.getByRole("button", { name: "Next: Code" }).click();

  const box = page.getByLabel("payment.py");
  await page.getByRole("button", { name: "Run program" }).click();
  await expect(page.getByText("Create a variable named total.")).toBeVisible({ timeout: 90_000 });
  await box.fill("price = 450\nfee = 15\nwhile True:\n    pass");
  await page.getByRole("button", { name: "Run program" }).click();
  await expect(page.getByText("Stopped after 10 seconds")).toBeVisible({ timeout: 60_000 });
  await box.fill("price = 450\nfee = 15\ntotal = price + fee");
  await box.press("End"); await box.press("Enter"); await box.pressSequentially("print(total)");
  await page.getByRole("button", { name: "Run program" }).click();
  await expect(page.getByText("Correct.", { exact: true })).toBeVisible({ timeout: 60_000 });
  await shot(page, "code");
  await page.getByRole("button", { name: "Next: Build" }).click();
  for (const t of one.build.tasks) await page.getByLabel(t).check();
  await page.getByLabel("Paste what your terminal printed").fill("Tea 20");
  await shot(page, "build");
  await page.getByRole("button", { name: "Next: Check" }).click();
  await option(page, one.check[0].ask, one.check[0].options[one.check[0].right]).click();
  await page.getByRole("button", { name: "Next: Finish" }).click();
  await page.getByLabel(one.explain).fill("Each project keeps its own packages.");
  await expect(page.getByRole("button", { name: "Finish lesson" })).toBeDisabled();
  await page.getByRole("button", { name: "Check is not finished" }).click();
  await option(page, one.check[1].ask, one.check[1].options[one.check[1].right]).click();
  await page.getByRole("button", { name: "Next: Finish" }).click();
  await page.getByRole("button", { name: "Finish lesson" }).click();
  await expect(page.getByRole("heading", { name: "Lesson 1 is done" })).toBeVisible();

  await page.reload();
  await page.getByRole("button", {name:"Menu", exact:true}).click();
  await expect(page.getByText("1 of 130 lessons")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Start lesson 2" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Conditions, loops and reading user input" })).toBeVisible();
  await page.getByRole("button", {name:"Menu", exact:true}).click();
  await expect(page.getByLabel("3 questions due")).toBeVisible();
  await page.getByRole("link", { name: "Practice" }).first().click();
  await expect(page.getByRole("heading", { name: "3 questions are waiting" })).toBeVisible();
  await expect(page.getByText("From Python setup.")).toBeVisible();
  await shot(page, "practice-start");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByText("Question 1 of 3", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "From lesson 1" })).toBeVisible();
  const [first, ...rest] = one.practice;
  const buttons = page.getByRole("group", { name: first.ask }).getByRole("button");
  const pos = (await buttons.allTextContents()).findIndex(t => t.includes(first.options[first.right]));
  expect(pos).toBeGreaterThanOrEqual(0);
  await page.keyboard.press(String(pos + 1));
  await expect(page.getByText(`Correct. ${first.why}`)).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  for (const q of rest) { await option(page, q.ask, q.options[q.right]).click(); await page.getByRole("button", { name: /Next question|See results/ }).click(); }
  await expect(page.getByRole("heading", { name: "3 of 3 right" })).toBeVisible();
  await expect(page.getByText("Stays Proficient")).toBeVisible();
  await expect(page.getByRole("button", { name: /I missed|Keep going/ })).toHaveCount(0);
  await expect(page.locator(".navigation .due")).toHaveCount(0);
  await expect(page.locator(".skill", { hasText: "Python setup" })).toContainText("Proficient");
  await shot(page, "practice");
  await page.getByRole("button", { name: "Practise Python setup" }).click();
  const miss = one.practice[0];
  await option(page, miss.ask, miss.options[(miss.right + 1) % miss.options.length]).click();
  await expect(page.getByRole("link", { name: "Reread lesson 1" })).toBeVisible();
  await shot(page, "practice-question");
  for (let i = 1; i < one.practice.length; i++) { await page.getByRole("button", { name: /Next question/ }).click(); const q = one.practice[i]; await option(page, q.ask, q.options[q.right]).click(); }
  await page.getByRole("button", { name: "See results" }).click();
  await expect(page.getByText(`Answer: ${miss.options[miss.right]}`)).toBeVisible();
  await expect(page.getByRole("button", { name: "Redo the one I missed" })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("heading", { name: "You're up to date" })).toBeVisible();
  await expect(page.getByText(/The next questions come back tomorrow/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Practise 3 questions" })).toBeVisible();
  await shot(page, "practice-up-to-date");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, "practice-up-to-date-phone");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", {name:"More", exact:true}).click();
  await page.getByRole("link", { name: "Notes" }).first().click();
  await expect(page.getByText("Each project keeps its own packages.")).toBeVisible();
  expect(problems).toEqual([]);
});

test("lessons open in order, and a pytest exercise runs in the browser", async ({ page }) => {
  await page.goto("/lesson/3");
  await page.getByRole("button", {name:/^Finish,/}).click();
  await expect(page.getByText("Finish lesson 2")).toBeVisible();
  await page.goto("/lesson/18");
  await page.getByRole("button", {name:/^Finish,/}).click();
  await expect(page.getByText("Finish lesson 17")).toBeVisible();
  await page.evaluate(() => {
    const at = "2026-12-10T10:00:00Z", recs: Record<string, unknown> = {};
    for (let i = 1; i <= 17; i++) recs[`lesson_progress|${i}`] = { v: { finished_at: at, explanation: "x" }, at: { finished_at: at, explanation: at } };
    localStorage.setItem("learn:device", JSON.stringify({ recs, unsent: {} }));
  });
  await page.reload();
  await page.getByRole("button", { name: /^Code/ }).click();
  for (const name of ["Give me a hint", "Another hint", "Another hint", "Show me the answer"]) await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Run test" }).click();
  await expect(page.getByText("1 passed")).toBeVisible({ timeout: 90_000 });
  await page.getByRole("button", { name: /^Finish/ }).click();
  await expect(page.getByRole("button", { name: "Finish lesson" })).toBeDisabled();
});

test("fits a phone, with no sideways scrolling", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true, baseURL: "http://localhost:3100" })).newPage();
  for (const path of ["/", "/lesson/1", "/lesson/18", "/course", "/practice", "/projects", "/certifications", "/notes", "/library", "/account"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375);
    await shot(page, "phone" + path.replaceAll("/", "-"));
  }
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Notes" })).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await shot(page, "phone-profile-menu");
  await page.locator("#course-menu").getByRole("link", { name: "Notes" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Notes" })).toBeVisible();
  await expect(page.locator("#course-menu")).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("#course-menu").getByRole("link", { name: "Account" }).click();
  await expect(page).toHaveURL(/\/account$/);
});
