// ЛЗ 11: тест доступности интерфейса (accessibility) — axe-core по WCAG 2.1 A/AA на ключевых страницах.
// Блокирует критичные и серьёзные нарушения (critical, serious); остальные выводятся как предупреждения.
// Запуск: APP_URL=http://localhost:3000 SEED_DEMO_PASSWORD=... npm run test:uat
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type Page } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const BASE = process.env.APP_URL;
const PW = process.env.SEED_DEMO_PASSWORD ?? "";
const d = BASE ? describe : describe.skip;
let browser: Browser;

async function login(page: Page, email: string) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill("#email", email);
  await page.fill("#password", PW);
  await page.click("button[type=submit]");
  // после входа идёт полная навигация на домашнюю страницу роли — дожидаемся её, иначе следующий goto прервётся
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 });
  await page.waitForLoadState("networkidle");
}

async function audit(page: Page, url: string) {
  await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800); // анимации появления (Framer Motion)
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const blocking = res.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  for (const v of res.violations) {
    console.log(`[a11y] ${url} ${v.impact} ${v.id}: ${v.help} (${v.nodes.length})`);
  }
  return blocking.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`);
}

d("Доступность интерфейса (WCAG 2.1 AA, axe-core)", () => {
  beforeAll(async () => {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  }, 60000);
  afterAll(async () => {
    await browser?.close();
  });

  it("страница входа", async () => {
    const page = await (await browser.newContext()).newPage();
    expect(await audit(page, "/login")).toEqual([]);
    await page.close();
  }, 60000);

  it("сотрудник: кабинет, урок с формой вопроса, FAQ", async () => {
    const page = await (await browser.newContext()).newPage();
    await login(page, "employee1@demo.local");
    for (const url of ["/dashboard", "/courses/excel-from-scratch/lessons/introduction-to-excel", "/faq"]) {
      expect(await audit(page, url), url).toEqual([]);
    }
    await page.close();
  }, 90000);

  it("наставник: панель наставника", async () => {
    const page = await (await browser.newContext()).newPage();
    await login(page, "mentor@demo.local");
    expect(await audit(page, "/mentor")).toEqual([]);
    await page.close();
  }, 60000);
});
