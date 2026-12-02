#!/usr/bin/env node
// Применяет db/schema.sql (идемпотентно). Использование: npm run db:migrate
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL не задан");
  process.exit(1);
}
const sql = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf-8");
const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(sql);
await client.end();
console.log("schema applied");
