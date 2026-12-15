import { expect, test, type Page } from "@playwright/test";

const seed = (page: Page) => page.addInitScript(() => {
  if (localStorage.getItem("learn:device")) return;
  const at = "2026-12-01T10:00:00.000Z", recs: Record<string, unknown> = {};
  for (let i = 1; i <= 4; i++) recs[`lesson_progress|${i}`] = { v: { finished_at: at, explanation: `Explained lesson ${i}`, note: i === 1 ? "python3 -m venv .venv" : "" }, at: { finished_at: at, explanation: at, note: at } };
  localStorage.setItem("learn:device", JSON.stringify({ recs, unsent: {} }));
});

test("projects: tick evidence, add a link, and see the totals move", async ({ page }) => {
  await seed(page);
  await page.goto("/projects");
  await expect(page.getByText("Your project now, weeks 1 to 4")).toBeVisible();
  await expect(page.getByRole("button", { name: /Python expense tracker/ })).toHaveAttribute("aria-expanded", "true");
  await page.getByLabel("Tests", { exact: true }).check();
  await page.getByLabel("Link for Tests").fill("https://github.com/me/expenses/actions");
  await expect(page.getByRole("link", { name: "Open" })).toBeVisible();
  await expect(page.getByLabel("Summary")).toContainText("1 of 22");
  await expect(page.getByLabel("Summary")).toContainText("1 of 1");
  await page.getByRole("button", { name: /Enterprise agent system/ }).click();
  await expect(page.getByLabel("Traces", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Open the checklist" }).click();
  await expect(page.getByLabel("Tests", { exact: true })).toBeChecked();
});

test("notes: filter and search what you wrote", async ({ page }) => {
  await seed(page);
  await page.goto("/notes");
  await expect(page.getByRole("heading", { name: /Week 1/ })).toBeVisible();
  await expect(page.locator("article")).toHaveCount(4);
  await page.getByRole("button", { name: "My notes" }).click();
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.getByText("python3 -m venv .venv")).toBeVisible();
  await page.getByRole("button", { name: "Everything" }).click();
  await page.getByPlaceholder("Find a note").fill("lesson 3");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByPlaceholder("Find a note").fill("nothing like this");
  await expect(page.getByText("No notes match.")).toBeVisible();
});

test("library: group by topic, filter and search", async ({ page }) => {
  await page.goto("/library");
  await expect(page.getByRole("heading", { name: /Python and tools/ })).toBeVisible();
  await page.getByRole("button", { name: "Agents" }).click();
  await expect(page.getByText("3 resources", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Model Context Protocol/ })).toBeVisible();
  await page.getByRole("button", { name: "All" }).click();
  await page.getByPlaceholder(/Find a resource/).fill("sql");
  await expect(page.getByRole("link", { name: /SQLBolt/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /LangGraph/ })).toHaveCount(0);
});
