// Оценка ИИ-помощника «ответ по материалам курса» (evals/answer-qa.jsonl).
// 1) Поиск (без модели): найден ли нужный урок/FAQ среди источников и молчит ли поиск, когда ответа в материалах нет.
// 2) С моделью (OLLAMA_URL задан): ответил / отказался, валидны ли ссылки [n]; тексты ответов — в файл для ручной проверки.
// Запуск: node --experimental-strip-types evals/eval_answers.mjs [--min-score 3] [--out evals/answers-results.json]
import fs from "node:fs";
const { Bm25, buildAnswerPrompt, parseAnswer } = await import("../src/lib/assistant.ts");

const arg = (name, def) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : def; };
const minScore = Number(arg("--min-score", 3));
const out = arg("--out", null);
const rows = fs.readFileSync("evals/answer-qa.jsonl", "utf-8").trim().split("\n").map((l) => JSON.parse(l));
const lessons = JSON.parse(fs.readFileSync("data/knowledge.json", "utf-8")).map((r) => ({ id: r.id, kind: r.kind, text: r.text, title: r.lessonTitle, lessonId: r.lessonId }));
const faq = JSON.parse(fs.readFileSync("data/faq-seed.json", "utf-8")).map((f, i) => ({ id: `faq:${i + 1}`, kind: "faq", title: f.question, text: f.answer, faqId: i + 1 }));
const index = new Bm25([...lessons, ...faq]);
const tag = (d) => (d.kind === "faq" ? "faq" : d.lessonId);

const results = [];
for (const r of rows) {
  const hits = index.search(r.question, 4).filter((h) => h.score >= minScore);
  const found = hits.map((h) => tag(h.doc));
  const retrievalOk = r.expect.length ? found.some((f) => r.expect.includes(f)) : hits.length === 0;
  const res = { id: r.id, lang: r.lang, question: r.question, expect: r.expect, found, top: hits[0]?.score ?? 0, retrievalOk };
  if (process.env.OLLAMA_URL && hits.length) {
    const t = performance.now();
    const resp = await fetch(process.env.OLLAMA_URL.replace(/\/$/, "") + "/api/generate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OLLAMA_MODEL ?? "qwen2.5:7b", prompt: buildAnswerPrompt(r.question, hits), stream: false, options: { temperature: 0, num_predict: 350 } }),
    }).then((x) => x.json());
    const parsed = parseAnswer(resp.response ?? "", hits.length);
    Object.assign(res, { raw: resp.response, answered: Boolean(parsed), cited: parsed?.cited ?? [], ms: Math.round(performance.now() - t) });
  }
  results.push(res);
}
const ans = results.filter((r) => r.expect.length), none = results.filter((r) => !r.expect.length);
const pct = (a, b) => `${a}/${b} (${Math.round((100 * a) / b)} %)`;
const summary = {
  minScore,
  retrieval_hit_answerable: pct(ans.filter((r) => r.retrievalOk).length, ans.length),
  retrieval_hit_kz: pct(ans.filter((r) => r.retrievalOk && r.lang === "kz").length, ans.filter((r) => r.lang === "kz").length),
  retrieval_hit_ru: pct(ans.filter((r) => r.retrievalOk && r.lang === "ru").length, ans.filter((r) => r.lang === "ru").length),
  silent_on_unanswerable: pct(none.filter((r) => r.retrievalOk).length, none.length),
};
if (process.env.OLLAMA_URL) {
  summary.llm_answered_when_answerable = pct(ans.filter((r) => r.answered).length, ans.length);
  summary.llm_answered_when_unanswerable = pct(none.filter((r) => r.answered).length, none.length);
  summary.avg_ms = Math.round(results.filter((r) => r.ms).reduce((s, r) => s + r.ms, 0) / Math.max(1, results.filter((r) => r.ms).length));
}
console.log(JSON.stringify(summary, null, 1));
for (const r of results.filter((x) => !x.retrievalOk)) console.log("MISS", r.id, r.question, "expect", r.expect, "found", r.found, r.top.toFixed(2));
if (out) fs.writeFileSync(out, JSON.stringify({ summary, results }, null, 1));
