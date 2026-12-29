import { expect, test } from "@playwright/test";

test("skip a certification, see the next one, bring it back, and mark one passed", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "More", exact:true }).click();
  await page.getByRole("link", { name: "Certifications" }).first().click();
  const hero = page.getByRole("region", { name: "Your next certification" });
  await expect(hero.getByRole("heading", { name: /PCEP/ })).toBeVisible();
  await expect(hero.getByText("Coming up next, after week 4")).toBeVisible();

  await hero.getByRole("button", { name: "Skip this one" }).click();
  await expect(hero.getByRole("heading", { name: "GitHub Foundations" })).toBeVisible();
  const skipped = page.getByRole("region", { name: "You skipped" });
  await expect(skipped).toContainText("PCEP");
  await expect(page.getByRole("button", { name: /PCEP/ })).toHaveCount(0);

  await page.getByRole("button", { name: /Building with the Claude API/ }).click();
  await expect(page.getByText("By then you've called an LLM")).toBeVisible();
  await page.getByRole("button", { name: "I passed this" }).click();
  await expect(page.getByRole("button", { name: "Passed", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(skipped).toContainText("Building with the Claude API");

  await page.getByRole("group", { name: "Show" }).getByRole("button", { name: "Free" }).click();
  await expect(page.getByRole("button", { name: /AWS Certified/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /AI Agents Course/ })).toBeVisible();

  await page.reload();
  await expect(skipped).toContainText("PCEP");
  await skipped.getByRole("listitem").filter({ hasText: "PCEP" }).getByRole("button", { name: "Bring back" }).click();
  await expect(hero.getByRole("heading", { name: /PCEP/ })).toBeVisible();
  await page.screenshot({ path: "test-results/shots/certifications.png", fullPage: true });
});
test("filter credentials and return to the recommended lesson",async({page})=>{
  await page.goto("/certifications");
  await page.getByLabel("Find a certification").fill("Claude API");
  await page.getByRole("button",{name:/Building with the Claude API/}).click();
  await expect(page.getByText("Readiness check")).toBeVisible();
  await page.getByRole("button",{name:"I passed this"}).click();
  await page.getByRole("group",{name:"Show"}).getByRole("button",{name:"Earned"}).click();
  await page.getByRole("link",{name:"Review lesson 55"}).click();
  await expect(page).toHaveURL(/lesson\/55$/);
});
