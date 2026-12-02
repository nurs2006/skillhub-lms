import "server-only";
import { query } from "./db";

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  lang: "kz" | "ru";
}

/**
 * US-19: поиск по вопросу и ответу без учёта регистра. Совпадения в вопросе выше совпадений в ответе,
 * затем — статьи на языке пользователя. Пустой запрос — последние 50 статей.
 */
export async function searchFaq(q: string, lang: "kz" | "ru"): Promise<FaqItem[]> {
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length >= 2).slice(0, 6);
  if (!words.length) {
    return query<FaqItem>(
      "SELECT id, question, answer, lang FROM faq ORDER BY (lang = $1) DESC, id DESC LIMIT 50",
      [lang]
    );
  }
  const patterns = words.map((w) => `%${w.replace(/[%_\\]/g, (c) => "\\" + c)}%`);
  return query<FaqItem>(
    `SELECT id, question, answer, lang,
            (SELECT count(*) FROM unnest($1::text[]) p WHERE lower(question) LIKE p) * 3 +
            (SELECT count(*) FROM unnest($1::text[]) p WHERE lower(answer) LIKE p) AS score
       FROM faq
      WHERE EXISTS (SELECT 1 FROM unnest($1::text[]) p WHERE lower(question) LIKE p OR lower(answer) LIKE p)
      ORDER BY score DESC, (lang = $2) DESC, id
      LIMIT 20`,
    [patterns, lang]
  );
}
