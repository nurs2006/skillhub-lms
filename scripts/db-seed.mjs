#!/usr/bin/env node
// Создаёт первого администратора из переменных окружения; при SEED_DEMO=1 — демо-наставника и 5 сотрудников.
// Пароли НЕ хранятся в репозитории (НФТ-05): берутся из ADMIN_PASSWORD / SEED_DEMO_PASSWORD.
import bcrypt from "bcryptjs";
import pg from "pg";

const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, SEED_DEMO, SEED_DEMO_PASSWORD } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Нужны DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD");
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 8) {
  console.error("ADMIN_PASSWORD должен быть не короче 8 символов");
  process.exit(1);
}

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();

async function upsertUser(email, name, password, role, mentorId = null, locale = "kz") {
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await client.query(
    `INSERT INTO users (email, name, password_hash, role, mentor_id, locale)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, role = EXCLUDED.role, mentor_id = EXCLUDED.mentor_id
     RETURNING id`,
    [email.toLowerCase(), name, hash, role, mentorId, locale]
  );
  return rows[0].id;
}

await upsertUser(ADMIN_EMAIL, "Administrator", ADMIN_PASSWORD, "admin");
console.log(`admin: ${ADMIN_EMAIL}`);

if (SEED_DEMO === "1") {
  const pw = SEED_DEMO_PASSWORD;
  if (!pw || pw.length < 8) {
    console.error("Для демо-данных задайте SEED_DEMO_PASSWORD (не короче 8 символов)");
    process.exit(1);
  }
  const mentorId = await upsertUser("mentor@demo.local", "Демо наставник", pw, "mentor", null, "ru");
  const names = ["Айгерим", "Данияр", "Мадина", "Ерлан", "Жанар"];
  for (let i = 0; i < names.length; i++) {
    const id = await upsertUser(`employee${i + 1}@demo.local`, names[i], pw, "employee", mentorId, i % 2 ? "ru" : "kz");
    await client.query(
      "INSERT INTO enrollments (user_id, course_id, assigned_by) VALUES ($1, 'course-excel', $2) ON CONFLICT DO NOTHING",
      [id, mentorId]
    );
  }
  console.log("demo: mentor@demo.local + employee1..5@demo.local");
}
await client.end();
