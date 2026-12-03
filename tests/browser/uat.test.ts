// ЛЗ 11: сценарии UAT (docs/qa/uat.md) в браузере. Запуск против работающего сервера с демо-данными:
// APP_URL=http://localhost:3000 SEED_DEMO_PASSWORD=... npm run test:uat
// Также закрывает действие из postmortem: «вход каждой ролью → своя домашняя страница».
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type Page } from "playwright";
import fs from "fs";
import path from "path";

const BASE = process.env.APP_URL;
const PW = process.env.SEED_DEMO_PASSWORD ?? "";
const d = BASE ? describe : describe.skip;
let browser: Browser;
const stamp = Date.now().toString(36);

async function login(page: Page, email: string, password = PW) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.click("button[type=submit]");
}

d("UAT (браузер)", () => {
  beforeAll(async () => {
    browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  }, 60000); // первый запуск Chrome на раннере CI дольше 10 с
  afterAll(async () => {
    await browser?.close();
  });

  it("вход каждой ролью ведёт на свою страницу", async () => {
    for (const [email, home] of [
      ["employee1@demo.local", "/dashboard"],
      ["mentor@demo.local", "/mentor"],
    ] as const) {
      const page = await browser.newPage();
      await login(page, email);
      await page.waitForURL(`**${home}`, { timeout: 15000 });
      expect(new URL(page.url()).pathname).toBe(home);
      await page.close();
    }
  }, 60000);

  it("UAT-1, 2, 5: наставник добавляет сотрудника, назначает курс и видит его в панели", async () => {
    const page = await browser.newPage();
    await login(page, "mentor@demo.local");
    await page.waitForURL("**/mentor");
    const email = `uat-${stamp}@demo.local`;
    await page.getByPlaceholder("email@company.kz").fill(email);
    await page.locator('input[type=password]').fill(PW);
    await page.locator('form input:not([type])').first().fill(`UAT ${stamp}`);
    await page.locator("form button[type=submit]").last().click();
    await page.getByText(email).waitFor({ timeout: 10000 });
    await page.getByRole("checkbox", { name: `UAT ${stamp}` }).check();
    await page.locator("select").first().selectOption("course-excel");
    await page.locator("button", { hasText: "(1)" }).click();
    await page.getByRole("row", { name: new RegExp(email) }).getByText(/0\/8/).waitFor({ timeout: 10000 });
    await page.close();
  }, 60000);

  it("UAT-3, 4: сотрудник отмечает урок, на другом «устройстве» урок отмечен и «Продолжить» ведёт на него", async () => {
    const ctxA = await browser.newContext();
    const a = await ctxA.newPage();
    await login(a, "employee5@demo.local");
    await a.waitForURL("**/dashboard");
    await a.goto(`${BASE}/courses/excel-from-scratch/lessons/excel-interface`, { waitUntil: "networkidle" });
    // Кнопка «Аяқталды деп белгілеу» / «Отметить как пройденный»; при повторном прогоне урок уже отмечен.
    const btn = a.locator("button", { hasText: /белгілеу|Отметить как|Аяқталды|Пройден/i }).first();
    await btn.waitFor({ timeout: 15000 });
    if (await btn.isEnabled()) await btn.click();
    await a.waitForTimeout(1000);
    await ctxA.close();

    const ctxB = await browser.newContext({ viewport: { width: 360, height: 800 } });
    const b = await ctxB.newPage();
    await login(b, "employee5@demo.local");
    await b.waitForURL("**/dashboard");
    const progress = await (await b.request.get(`${BASE}/api/progress`)).json();
    expect(progress.courses["course-excel"].completedLessonIds).toContain("lesson-2");
    const cont = b.locator('a[href*="/lessons/excel-interface"]').first();
    await cont.waitFor({ timeout: 10000 });
    expect(await b.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    await ctxB.close();
  }, 60000);

  it("UAT-8: язык сохраняется в профиле", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await login(p, "employee2@demo.local");
    await p.waitForURL("**/dashboard");
    await p.getByRole("button", { name: /Русский/ }).first().click();
    await p.waitForTimeout(1000);
    await ctx.close();
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await login(p2, "employee2@demo.local");
    await p2.waitForURL("**/dashboard");
    await p2.waitForTimeout(1000);
    expect(await p2.evaluate(() => document.documentElement.lang)).toBe("ru");
    await p2.getByRole("button", { name: /Қазақша/ }).first().click();
    await p2.waitForTimeout(800);
    await ctx2.close();
  }, 60000);

  it("UAT-9 (−): неверный пароль — остаёмся на входе с ошибкой", async () => {
    const page = await browser.newPage();
    await login(page, "employee1@demo.local", "wrong-password-1");
    await page.locator(".text-red-700, .text-red-200").first().waitFor({ timeout: 10000 });
    expect(new URL(page.url()).pathname).toBe("/login");
    await page.close();
  }, 30000);

  it("UAT-10 (−): сотрудник не попадает в админку и панель наставника", async () => {
    const page = await browser.newPage();
    await login(page, "employee1@demo.local");
    await page.waitForURL("**/dashboard");
    for (const url of ["/admin", "/mentor"]) {
      await page.goto(`${BASE}${url}`);
      expect(new URL(page.url()).pathname).toBe("/dashboard");
    }
    await page.close();
  }, 30000);

  it("UAT-11 (−): администратор не может загрузить exe под видом PDF", async () => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await login(page, process.env.ADMIN_EMAIL ?? "admin@demo.local", process.env.ADMIN_PASSWORD ?? "");
    await page.waitForURL("**/admin");
    const res = await page.request.post(`${BASE}/api/upload`, {
      multipart: { type: "pdf", file: { name: "evil.pdf", mimeType: "application/pdf", buffer: Buffer.from("MZ\x90\x00fake") } },
    });
    expect(res.status()).toBe(400);
    await ctx.close();
  }, 30000);

  it("ЛЗ 12: сотрудник задаёт вопрос на странице урока и видит подсказку", async () => {
    const page = await browser.newPage();
    await login(page, "employee1@demo.local");
    await page.waitForURL("**/dashboard");
    await page.goto(`${BASE}/courses/excel-from-scratch/lessons/introduction-to-excel`, { waitUntil: "networkidle" });
    await page.getByPlaceholder(/ВПР/).fill("Как построить круговую диаграмму?");
    await page.getByPlaceholder(/ВПР/).press("Enter");
    await page.locator('[data-testid=question] a[href*="charts-and-visualization"]').first().waitFor({ timeout: 15000 });
    const dir = process.env.UAT_SCREENSHOTS;
    if (dir) {
      fs.mkdirSync(dir, { recursive: true });
      await page.locator('[data-testid=question]').first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(dir, "ask-question.png") });
    }
    await page.close();
  }, 30000);

  it("US-19: FAQ — поиск находит ответ, при пустом результате сразу предлагается вопрос наставнику", async () => {
    const page = await browser.newPage();
    await login(page, "employee3@demo.local");
    await page.waitForURL("**/dashboard");
    await page.goto(`${BASE}/faq`, { waitUntil: "networkidle" });
    await page.getByTestId("faq-search").fill("ВПР");
    // поиск срабатывает с задержкой 250 мс — ждём, пока первым станет результат запроса
    await page.getByTestId("faq-item").first().filter({ hasText: "ВПР" }).waitFor({ timeout: 10000 });
    const dir = process.env.UAT_SCREENSHOTS;
    if (dir) await page.screenshot({ path: path.join(dir, "faq-search.png") });
    await page.getByTestId("faq-search").fill("zzzqqq");
    await page.getByTestId("faq-empty").waitFor({ timeout: 10000 });
    await page.close();
  }, 30000);

  it("US-18: анонимный вопрос — наставник видит «Аноним», а не имя", async () => {
    const stamp2 = Date.now().toString(36);
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await login(page, "employee4@demo.local");
    await page.waitForURL("**/dashboard");
    await page.goto(`${BASE}/courses/excel-from-scratch/lessons/introduction-to-excel`, { waitUntil: "networkidle" });
    await page.getByRole("checkbox", { name: /анонимн/i }).check();
    await page.getByPlaceholder(/ВПР/).fill(`Можно перенести дедлайн? ${stamp2}`);
    await page.getByPlaceholder(/ВПР/).press("Enter");
    await page.getByTestId("question").filter({ hasText: stamp2 }).waitFor({ timeout: 10000 });
    await ctx.close();

    const ctx2 = await browser.newContext();
    const m = await ctx2.newPage();
    await login(m, "mentor@demo.local");
    await m.waitForURL("**/mentor");
    const item = m.locator("li").filter({ hasText: stamp2 });
    await item.waitFor({ timeout: 10000 });
    const text = await item.innerText();
    expect(text).toMatch(/Аноним/);
    expect(text).not.toMatch(/Ерлан/); // employee4 — Ерлан
    await ctx2.close();
  }, 60000);

  it("US-20: наставник берёт новичка под крыло, новичок видит имя наставника", async () => {
    const stamp3 = Date.now().toString(36);
    const email = `wing-ui-${stamp3}@demo.local`;
    const ctx = await browser.newContext();
    const a = await ctx.newPage();
    await login(a, process.env.ADMIN_EMAIL ?? "admin@demo.local", process.env.ADMIN_PASSWORD ?? "");
    await a.waitForURL("**/admin");
    const res = await a.request.post(`${BASE}/api/admin/users`, {
      data: { name: `Новичок ${stamp3}`, email, password: PW, role: "employee" },
    });
    expect(res.status()).toBe(201);
    await ctx.close();

    const ctx2 = await browser.newContext();
    const m = await ctx2.newPage();
    await login(m, "mentor@demo.local");
    await m.waitForURL("**/mentor");
    await m.locator("li").filter({ hasText: `Новичок ${stamp3}` }).getByRole("button").click();
    await m.getByRole("cell", { name: new RegExp(email) }).or(m.getByText(email)).first().waitFor({ timeout: 10000 });
    await ctx2.close();

    const ctx3 = await browser.newContext();
    const n = await ctx3.newPage();
    await login(n, email);
    await n.waitForURL("**/dashboard");
    await n.getByTestId("my-mentor").filter({ hasText: "Демо наставник" }).waitFor({ timeout: 10000 });
    await ctx3.close();
  }, 60000);
});
