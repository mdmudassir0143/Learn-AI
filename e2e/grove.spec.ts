import { expect, test } from "@playwright/test";

test("a lesson note can be edited without losing the current topic", async ({ page }) => {
  await page.goto("/lesson/1");
  await page.getByRole("button", { name: "Next topic" }).click();
  await page.getByRole("button", { name: "Notes", exact: true }).click();
  const note = page.getByRole("dialog");
  await note.getByRole("textbox").fill("Run this from a terminal.");
  await note.getByRole("button", {name:"Done"}).click();
  await expect(note).toBeHidden();
  await expect(page.getByLabel("Notes for this lesson")).toHaveValue("Run this from a terminal.");
  await page.reload();
  await expect(page.getByText("Topic 2 of 3")).toBeVisible();
  await page.getByRole("button", {name:"Notes", exact:true}).click();
  await expect(note.getByRole("textbox")).toHaveValue("Run this from a terminal.");
  await page.keyboard.press("Escape");
  await expect(note).toBeHidden();
});

test("explore token boundaries, attention, prediction and receipt checking on a phone", async ({page}) => {
  await page.setViewportSize({width:375,height:812});
  await page.goto("/lesson/50");
  const click = (name:string) => page.getByRole("button", {name, exact:true}).click();
  await click("Vocabulary B");
  await click("00");
  await expect(page.getByText("Token 4 of 5 · 2 characters")).toBeVisible();
  await click("A");
  await expect(page.getByText(/A keeps 007 together/)).toBeVisible();
  await click("Next topic");
  for (let i=0; i<5; i++) await click("Increase A");
  await expect(page.getByText(/A contributes 6/)).toBeVisible();
  await click("Next topic");
  await click("Swap scores");
  await click("due");
  await expect(page.getByText(/Exactly. Swap/)).toBeVisible();
  await click("Build, Your project");
  await click("Accept");
  await click("Next receipt");
  await click("Flag for review");
  await expect(page.getByText(/Correct. The model swapped/)).toBeVisible();
});

test("the course menu stays in the header and a lesson ends with navigation only", async ({page}) => {
  for (const width of [390,1280]) {
    await page.setViewportSize({width,height:800});
    await page.goto("/");
    const header = page.getByRole("banner");
    await expect(header).toBeVisible();
    await expect(header.getByRole("link")).toHaveCount(width < 680 ? 1 : 4);
    await expect(page.getByText("Your garden")).toHaveCount(0);
    await header.getByRole("button", {name:width < 680 ? "Menu" : "More"}).click();
    await expect(header.getByRole("link", {name:"Account"})).toBeVisible();
    await page.keyboard.press("Escape");
    await page.goto("/lesson/50");
    await expect(header.getByRole("navigation", {name:"Lesson steps"})).toBeVisible();
    await page.getByRole("button",{name:"Next topic"}).scrollIntoViewIfNeeded();
    await expect(page.locator("footer nav, footer a, footer textarea, .bottom")).toHaveCount(0);
    await expect(page.getByText("Your garden")).toHaveCount(0);
    await expect(header).toBeInViewport();
    await header.getByRole("button", {name:"Menu"}).click();
    await header.getByRole("link", {name:"Course",exact:true}).click();
    await expect(page).toHaveURL(/\/course$/);
  }
});
