#!/usr/bin/env node
// НФТ-08: 100 % ключей интерфейса есть и в kz, и в ru.
import fs from "node:fs";
const load = (l) => JSON.parse(fs.readFileSync(`src/messages/${l}.json`, "utf-8"));
const keys = (o, p = "") =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
const kz = new Set(keys(load("kz")));
const ru = new Set(keys(load("ru")));
const missingRu = [...kz].filter((k) => !ru.has(k));
const missingKz = [...ru].filter((k) => !kz.has(k));
if (missingRu.length || missingKz.length) {
  console.error("Нет в ru:", missingRu);
  console.error("Нет в kz:", missingKz);
  process.exit(1);
}
console.log(`i18n OK: ${kz.size} ключей в kz и ru`);
