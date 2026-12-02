// Оценка запасного классификатора приложения (src/lib/question-router.ts) на наборе.
// Запуск: node --experimental-strip-types evals/eval_app_rules.mjs evals/question-routing-holdout2.jsonl
import fs from "node:fs";
const { classifyByRules, TOPICS } = await import("../src/lib/question-router.ts");
const rows = fs.readFileSync(process.argv[2], "utf-8").trim().split("\n").map((l) => JSON.parse(l));
const pred = rows.map((r) => classifyByRules(r.question));
const acc = pred.filter((p, i) => p === rows[i].label).length / rows.length;
const f1 = TOPICS.map((c) => {
  const tp = pred.filter((p, i) => p === c && rows[i].label === c).length;
  const fp = pred.filter((p, i) => p === c && rows[i].label !== c).length;
  const fn = pred.filter((p, i) => p !== c && rows[i].label === c).length;
  const pr = tp + fp ? tp / (tp + fp) : 0, rc = tp + fn ? tp / (tp + fn) : 0;
  return pr + rc ? (2 * pr * rc) / (pr + rc) : 0;
});
const dangerous = rows.filter((r, i) => r.label === "mentor" && pred[i] !== "mentor").length;
const errors = rows.map((r, i) => ({ id: r.id, q: r.question, gold: r.label, pred: pred[i] })).filter((e) => e.gold !== e.pred);
console.log(JSON.stringify({ n: rows.length, accuracy: +acc.toFixed(3), macro_f1: +(f1.reduce((a, b) => a + b) / f1.length).toFixed(3), dangerous_org_to_lesson: dangerous, errors }, null, 2));
