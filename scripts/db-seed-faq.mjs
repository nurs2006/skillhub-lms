#!/usr/bin/env node
// US-19: стартовое наполнение FAQ (20 статей). Составлено командой по типовым вопросам курса и платформы;
// это НЕ список наставников (зависимость D-05, задача #32) — наставники проверяют и дополняют через /faq.
// Повторный запуск не дублирует статьи (по тексту вопроса).
import pg from "pg";

import fs from "node:fs";
import path from "node:path";

// Набор хранится в data/faq-seed.json — его же читает проверка ИИ-помощника (evals/eval_answers.mjs).
const FAQ = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "faq-seed.json"), "utf-8")).map((f) => [f.lang, f.question, f.answer]);

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL не задан"); process.exit(1); }
const client = new pg.Client({ connectionString: url });
await client.connect();
let added = 0;
for (const [lang, question, answer] of FAQ) {
  const { rowCount } = await client.query(
    "INSERT INTO faq (question, answer, lang) SELECT $1, $2, $3 WHERE NOT EXISTS (SELECT 1 FROM faq WHERE question = $1)",
    [question, answer, lang]
  );
  added += rowCount;
}
await client.end();
console.log(`faq: добавлено ${added}, всего в наборе ${FAQ.length}`);
