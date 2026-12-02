// Интеграционные проверки против запущенного сервера: APP_URL=http://localhost:3000.
// Нужны демо-данные (SEED_DEMO=1) и пароль в SEED_DEMO_PASSWORD. Без APP_URL тесты пропускаются.
import { describe, expect, it } from "vitest";

const BASE = process.env.APP_URL;
const PW = process.env.SEED_DEMO_PASSWORD ?? "";
const d = BASE ? describe : describe.skip;

async function loginAs(email: string): Promise<string> {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: PW }),
  });
  expect(res.status).toBe(200);
  const cookie = res.headers.get("set-cookie") ?? "";
  return cookie.split(";")[0];
}

const PROTECTED_API = [
  ["GET", "/api/admin/courses"],
  ["GET", "/api/admin/users"],
  ["GET", "/api/admin/audit"],
  ["GET", "/api/uploads"],
  ["POST", "/api/upload"],
  ["GET", "/api/mentor/mentees"],
  ["GET", "/api/mentor/export"],
  ["GET", "/api/progress"],
  ["GET", "/api/me"],
  ["GET", "/api/me/mentor"],
  ["GET", "/api/faq"],
  ["GET", "/api/mentor/unassigned"],
] as const;

d("НФТ-06: закрытые маршруты без входа", () => {
  for (const [method, path] of PROTECTED_API) {
    it(`${method} ${path} → 401`, async () => {
      const res = await fetch(`${BASE}${path}`, { method, redirect: "manual" });
      expect(res.status).toBe(401);
    });
  }
  for (const page of ["/admin", "/admin/users", "/mentor", "/dashboard", "/faq"]) {
    it(`${page} → редирект на /login (US-03)`, async () => {
      const res = await fetch(`${BASE}${page}`, { redirect: "manual" });
      expect([302, 307, 308]).toContain(res.status);
      expect(res.headers.get("location") ?? "").toContain("/login");
    });
  }
});

d("US-02: сотрудник не видит панель наставника и админку", () => {
  it("403 на чужие API", async () => {
    const cookie = await loginAs("employee1@demo.local");
    for (const path of ["/api/mentor/mentees", "/api/admin/users", "/api/uploads"]) {
      const res = await fetch(`${BASE}${path}`, { headers: { cookie } });
      expect(res.status).toBe(403);
    }
  });
  it("неверный пароль → 401", async () => {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "employee2@demo.local", password: "wrong-password" }),
    });
    expect(res.status).toBe(401);
  });
});

d("US-04/US-05/НФТ-03: прогресс на сервере переживает смену устройства", () => {
  it("урок, отмеченный в одной сессии, виден в другой", async () => {
    const laptop = await loginAs("employee3@demo.local");
    const res = await fetch(`${BASE}/api/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: laptop },
      body: JSON.stringify({ action: "complete", courseId: "course-excel", lessonId: "lesson-3" }),
    });
    expect(res.status).toBe(200);

    const phone = await loginAs("employee3@demo.local"); // новая сессия = «другое устройство»
    const progress = await (await fetch(`${BASE}/api/progress`, { headers: { cookie: phone } })).json();
    expect(progress.courses["course-excel"].completedLessonIds).toContain("lesson-3");
    expect(progress.courses["course-excel"].lastLessonId).toBe("lesson-3");
  });

  it("наставник видит процент подопечного (US-07)", async () => {
    const cookie = await loginAs("mentor@demo.local");
    const data = await (await fetch(`${BASE}/api/mentor/mentees`, { headers: { cookie } })).json();
    const row = data.mentees.find((m: { email: string }) => m.email === "employee3@demo.local");
    expect(row.courses[0].completedLessons).toBeGreaterThanOrEqual(1);
    expect(data.mentees.length).toBeGreaterThanOrEqual(5); // UAT может добавить подопечных
  });
});

d("ЛЗ 12: вопрос сотрудника маршрутизируется и виден наставнику", () => {
  it("вопрос про диаграмму → урок; организационный → наставнику; наставник отвечает", async () => {
    const emp = await loginAs("employee4@demo.local");
    const post = (text: string) =>
      fetch(`${BASE}/api/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: emp },
        body: JSON.stringify({ courseId: "course-excel", lessonId: "lesson-1", text }),
      }).then((r) => r.json());
    const chart = await post("Как построить круговую диаграмму?");
    expect(chart.question.status).toBe("suggested");
    expect(chart.question.suggestion.lessonSlug).toBe("charts-and-visualization");
    const org = await post("Можно перенести дедлайн по курсу?");
    expect(org.question.status).toBe("open");

    const mentor = await loginAs("mentor@demo.local");
    const res = await fetch(`${BASE}/api/mentor/questions/${org.question.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: mentor },
      body: JSON.stringify({ answer: "Да, до пятницы." }),
    });
    expect(res.status).toBe(200);
    const mine = await (await fetch(`${BASE}/api/questions`, { headers: { cookie: emp } })).json();
    expect(mine.questions.find((q: { id: number }) => q.id === org.question.id).status).toBe("answered");
  });
  it("без входа — 401", async () => {
    const res = await fetch(`${BASE}/api/questions`);
    expect(res.status).toBe(401);
  });
});

d("US-20: наставник берёт новичка под крыло", () => {
  it("новичок без наставника виден в списке, закрепляется один раз, видит имя наставника", async () => {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
    });
    const admin = (res.headers.get("set-cookie") ?? "").split(";")[0];
    const email = `wing-${Date.now()}@demo.local`;
    const created = await fetch(`${BASE}/api/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: admin },
      body: JSON.stringify({ name: "Новичок без наставника", email, password: PW, role: "employee" }),
    });
    expect(created.status).toBe(201);
    const { id } = await created.json();

    const mentor = await loginAs("mentor@demo.local");
    const list = await (await fetch(`${BASE}/api/mentor/unassigned`, { headers: { cookie: mentor } })).json();
    expect(list.users.some((u: { id: number }) => u.id === id)).toBe(true);

    const take = () =>
      fetch(`${BASE}/api/mentor/take`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: mentor },
        body: JSON.stringify({ userId: id }),
      });
    expect((await take()).status).toBe(200);
    expect((await take()).status).toBe(409); // негатив: у новичка уже есть наставник

    const mentees = await (await fetch(`${BASE}/api/mentor/mentees`, { headers: { cookie: mentor } })).json();
    expect(mentees.mentees.some((m: { id: number }) => m.id === id)).toBe(true);

    const newbie = await loginAs(email);
    const me = await (await fetch(`${BASE}/api/me/mentor`, { headers: { cookie: newbie } })).json();
    expect(me.mentor.name).toBe("Демо наставник");
  });
  it("сотрудник не может брать под крыло (403)", async () => {
    const emp = await loginAs("employee1@demo.local");
    const res = await fetch(`${BASE}/api/mentor/take`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: emp },
      body: JSON.stringify({ userId: 1 }),
    });
    expect(res.status).toBe(403);
  });
});

d("US-18 / угроза № 4: анонимный вопрос не раскрывает автора наставнику", () => {
  it("наставник не получает имя и user_id, администратор — получает", async () => {
    const emp = await loginAs("employee2@demo.local");
    const created = await (
      await fetch(`${BASE}/api/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: emp },
        body: JSON.stringify({ courseId: "course-excel", lessonId: "lesson-1", text: "Можно перенести дедлайн? (анонимно)", anonymous: true }),
      })
    ).json();
    expect(created.question.isAnonymous).toBe(true);

    const mentor = await loginAs("mentor@demo.local");
    const forMentor = await (await fetch(`${BASE}/api/mentor/questions`, { headers: { cookie: mentor } })).json();
    const q = forMentor.questions.find((x: { id: number }) => x.id === created.question.id);
    expect(q).toBeTruthy();
    expect(q.userName).toBeNull();
    expect(q.userId).toBeNull();
    expect(JSON.stringify(q)).not.toContain("employee2");

    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const res = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
      });
      const admin = (res.headers.get("set-cookie") ?? "").split(";")[0];
      const forAdmin = await (await fetch(`${BASE}/api/mentor/questions`, { headers: { cookie: admin } })).json();
      const qa = forAdmin.questions.find((x: { id: number }) => x.id === created.question.id);
      expect(qa.userName).toBeTruthy();
    }
  });
});

d("US-19: FAQ с поиском", () => {
  it("поиск «ВПР» находит статью за ≤ 1 с; пустой результат — пустой список", async () => {
    const emp = await loginAs("employee1@demo.local");
    const t0 = Date.now();
    const res = await (await fetch(`${BASE}/api/faq?q=${encodeURIComponent("ВПР")}`, { headers: { cookie: emp } })).json();
    expect(Date.now() - t0).toBeLessThanOrEqual(1000);
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items[0].question).toMatch(/ВПР/);
    const none = await (await fetch(`${BASE}/api/faq?q=zzzqqq`, { headers: { cookie: emp } })).json();
    expect(none.items).toEqual([]);
  });
  it("сотрудник не может добавлять статьи (403), наставник — может (201)", async () => {
    const body = JSON.stringify({ question: `Тестовый вопрос ${Date.now()}`, answer: "Тестовый ответ", lang: "ru" });
    const emp = await loginAs("employee1@demo.local");
    const r1 = await fetch(`${BASE}/api/faq`, { method: "POST", headers: { "Content-Type": "application/json", cookie: emp }, body });
    expect(r1.status).toBe(403);
    const mentor = await loginAs("mentor@demo.local");
    const r2 = await fetch(`${BASE}/api/faq`, { method: "POST", headers: { "Content-Type": "application/json", cookie: mentor }, body });
    expect(r2.status).toBe(201);
    const { id } = await r2.json();
    const del = await fetch(`${BASE}/api/faq/${id}`, { method: "DELETE", headers: { cookie: mentor } });
    expect(del.status).toBe(200);
  });
});
