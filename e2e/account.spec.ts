import { expect, test, type Browser, type BrowserContext } from "@playwright/test";

const SITE = "http://localhost:3101", NOTE = "Notes for this lesson";
type Row = Record<string, unknown>;
type Cloud = { rows: Record<string, Row>; down: boolean };
const b64 = (x: unknown) => Buffer.from(JSON.stringify(x)).toString("base64url");
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };

/** A browser that is signed in, talking to a shared pretend database. */
async function device(browser: Browser, cloud: Cloud, user: string | null, before?: object, email?: string): Promise<BrowserContext> {
  const context = await browser.newContext({ baseURL: SITE });
  await context.route("http://standin.test/**", async (route) => {
    const req = route.request(), url = new URL(req.url());
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    if (cloud.down) return route.abort();
    if (url.pathname.startsWith("/auth")) return route.fulfill({ status: 204, headers: cors });
    const table = url.pathname.split("/").pop()!, owner = JSON.parse(Buffer.from(req.headers().authorization.split(".")[1], "base64url").toString()).sub;
    if (req.method() === "GET") return route.fulfill({ json: Object.entries(cloud.rows).filter(([k, r]) => k.startsWith(table + "|") && r.user_id === owner).map(([, r]) => r), headers: cors });
    const row = req.postDataJSON() as Row;
    const id = [table, row.user_id, row.lesson ?? row.id ?? row.week ?? row.item].join("|"), old = cloud.rows[id];
    cloud.rows[id] = { ...old, ...row, changed_at: { ...(old?.changed_at as object), ...(row.changed_at as object) } };
    return route.fulfill({ status: 201, headers: cors });
  });
  const exp = Math.floor(Date.now() / 1000) + 36000;
  const session = user && { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user, exp })}.x`, refresh_token: "r", token_type: "bearer", expires_in: 36000, expires_at: exp, user: { id: user, email, app_metadata: { provider: "google" }, user_metadata: {}, aud: "authenticated", created_at: "" } };
  await context.addInitScript(([session, before]) => {
    if (localStorage.getItem("test-ready")) return;
    localStorage.setItem("test-ready", "1");
    if (session) localStorage.setItem("sb-standin-auth-token", JSON.stringify(session));
    if (before) localStorage.setItem("learn:device", JSON.stringify(before));
  }, [session, before] as const);
  return context;
}

test("Account shows the current Google email and clears it on sign-out", async ({ browser }) => {
  const email = "learner.with.a.long.address+course@example.com";
  const page = await (await device(browser, { rows: {}, down: false }, "user-a", undefined, email)).newPage();
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto("/account");
  await expect(page.getByText(`Signed in with Google as ${email}`)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.reload();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByText(email)).toHaveCount(0);
});

test("a new visitor sees the sign-in page, and a failed sign-in is explained", async ({ browser }) => {
  const page = await (await device(browser, { rows: {}, down: false }, null)).newPage();
  await page.goto("/lesson/1?error=access_denied");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByText("Google didn't let this account in.")).toBeVisible();
  await page.goto("/?error=server_error");
  await expect(page.getByText("Sign-in didn't finish. Try again.")).toBeVisible();
  await page.screenshot({ path: "test-results/shots/sign-in.png" });
});

test("notes move from laptop to phone, survive being offline, and stay private", async ({ browser }) => {
  const cloud: Cloud = { rows: {}, down: false };
  const laptop = await (await device(browser, cloud, "user-a")).newPage();
  await laptop.goto("/lesson/1");
  await laptop.getByRole("button",{name:"Notes",exact:true}).click();
  await laptop.getByLabel(NOTE).fill("from the laptop");
  await expect(laptop.getByText("Saved to your account", { exact: true })).toBeAttached();
  const phone = await (await device(browser, cloud, "user-a")).newPage();
  await phone.goto("/lesson/1");
  await phone.getByRole("button",{name:"Notes",exact:true}).click();
  await expect(phone.getByLabel(NOTE)).toHaveValue("from the laptop");

  cloud.down = true;
  await phone.getByLabel(NOTE).fill("written offline");
  await expect(phone.getByText("Not saved to your account yet.")).toBeVisible({ timeout: 30_000 });
  await phone.goto("/account");
  await expect(phone.getByText("Signed in with Google", { exact: true })).toBeVisible();
  await phone.getByRole("button", { name: "Sign out" }).click();
  await expect(phone.getByText("you are still signed in")).toBeVisible({ timeout: 30_000 });
  cloud.down = false;
  await phone.getByRole("button", { name: "Try again" }).click();
  await expect(phone.getByText("Saved to your account", { exact: true })).toBeAttached();
  await laptop.reload();
  await laptop.getByRole("button",{name:"Notes",exact:true}).click();
  await expect(laptop.getByLabel(NOTE)).toHaveValue("written offline");

  const other = await (await device(browser, cloud, "user-b")).newPage();
  await other.goto("/lesson/1");
  await other.getByRole("button",{name:"Notes",exact:true}).click();
  await expect(other.getByLabel(NOTE)).toHaveValue("");

  await phone.getByRole("button", { name: "Sign out" }).click();
  await expect(phone.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  expect(await phone.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("learn:")))).toEqual([]);
});

test("work done before accounts existed moves into the account", async ({ browser }) => {
  const cloud: Cloud = { rows: {}, down: false }, at = "2026-12-01T10:00:00.000Z";
  const page = await (await device(browser, cloud, "user-a", { recs: { "lesson_progress|1": { v: { note: "early work" }, at: { note: at } } }, unsent: {} })).newPage();
  await page.goto("/lesson/1");
  await page.getByRole("button",{name:"Notes",exact:true}).click();
  await expect(page.getByLabel(NOTE)).toHaveValue("early work");
  await expect.poll(() => cloud.rows["lesson_progress|user-a|1"]?.note).toBe("early work");
  expect(await page.evaluate(() => localStorage.getItem("learn:device"))).toBeNull();
});
