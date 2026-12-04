// ИИ-помощник: ответ на вопрос новичка ТОЛЬКО по материалам курса и FAQ, со ссылками на источники.
// Чистые функции (без сервера и сети) — их проверяют модульные тесты и evals/eval_answers.mjs.
//
// Почему так:
// - поиск (BM25) находит фрагменты, модель лишь пересказывает их — так ответ можно проверить по источнику;
// - каждое утверждение должно иметь ссылку [n] на найденный фрагмент; ответ без ссылок или со ссылкой
//   на несуществующий источник отбрасывается (защита от выдумок);
// - если в материалах ответа нет, модель обязана ответить NO_ANSWER — вопрос уходит наставнику.

export interface KnowledgeDoc {
  id: string;
  kind: "notes" | "pdf" | "slides" | "faq";
  text: string;
  title: string; // что показать пользователю: «Урок: …» или вопрос FAQ
  courseSlug?: string;
  lessonSlug?: string;
  lessonId?: string;
  faqId?: number;
}

export interface Hit {
  doc: KnowledgeDoc;
  score: number;
}

// Служебные слова kk/ru: не несут смысла для поиска.
const STOP = new Set(
  ("как что где когда почему зачем можно нужно ли и в на с по для из от до не это эта этот мне меня мой моя " +
    "я ты вы он она мы они у к о об а но или же бы то так там тут уже ещё еще сделать делать какой какая какие " +
    "қалай не неге қашан қайда қандай мен сен сіз ол біз олар және да де та те ма ме ба бе па пе ғой қой " +
    "бұл осы сол үшін бар жоқ керек болады бола ма ме ба бе па пе ше жасаймын жасау істеймін")
    .split(" ")
);

/** Слова → «основы»: нижний регистр, без знаков, первые 5 букв (грубая замена стемминга для kk/ru, где много окончаний). */
export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}$#]+/gu) ?? [])
    .filter((w) => w.length >= 2 && !STOP.has(w))
    .map((w) => (w.length > 5 ? w.slice(0, 5) : w));
}

export class Bm25 {
  private docs: { doc: KnowledgeDoc; tf: Map<string, number>; len: number }[];
  private df = new Map<string, number>();
  private avgLen: number;
  private k1 = 1.4;
  private b = 0.75;

  constructor(docs: KnowledgeDoc[]) {
    this.docs = docs.map((doc) => {
      const tokens = tokenize(`${doc.title} ${doc.text}`);
      const tf = new Map<string, number>();
      for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      return { doc, tf, len: tokens.length };
    });
    this.avgLen = this.docs.reduce((s, d) => s + d.len, 0) / Math.max(this.docs.length, 1);
  }

  search(query: string, k = 4): Hit[] {
    const terms = [...new Set(tokenize(query))];
    const n = this.docs.length;
    return this.docs
      .map(({ doc, tf, len }) => {
        let score = 0;
        for (const t of terms) {
          const f = tf.get(t);
          if (!f) continue;
          const idf = Math.log(1 + (n - (this.df.get(t) ?? 0) + 0.5) / ((this.df.get(t) ?? 0) + 0.5));
          score += (idf * f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * len) / this.avgLen));
        }
        // FAQ — проверенные наставниками ответы: при равенстве им приоритет.
        return { doc, score: doc.kind === "faq" ? score * 1.2 : score };
      })
      .filter((h) => h.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  }
}

/**
 * Организационные и личные вопросы (зарплата, пароль, отпуск, договор, доступы) ИИ не обрабатывает — только наставник.
 * Найдено проверкой 03.12.2026: на «Жалақы қашан түседі?» модель ответила фрагментом урока про строку формул.
 */
const ORG_TOPIC = /(жалақ|зарплат|аванс|демалыс|отпуск|больничн|келісімшарт|договор|құпиясөз|пароль|логин|доступ|рұқсат|стипенд|премия|сыйақы)/i;

export function isOrgQuestion(text: string): boolean {
  return ORG_TOPIC.test(text);
}

/** Казахские буквы → вопрос на казахском; иначе — на русском. */
export function detectLang(text: string): "kz" | "ru" {
  return /[әғқңөұүһі]/i.test(text) ? "kz" : "ru";
}

export function buildAnswerPrompt(question: string, hits: Hit[], audience: "learner" | "mentor" = "learner"): string {
  const lang = detectLang(question) === "kz" ? "на казахском языке" : "на русском языке";
  const who =
    audience === "mentor"
      ? "Ты готовишь ЧЕРНОВИК ответа наставника новичку; наставник проверит и отправит его сам."
      : "Ты — помощник новичка, который проходит курс по Excel.";
  const sources = hits.map((h, i) => `[${i + 1}] ${h.doc.title}\n${h.doc.text.slice(0, 1200)}`).join("\n\n");
  return [
    who,
    "Ответь на вопрос, используя ТОЛЬКО источники ниже. Ничего не добавляй от себя: ни фактов, ни функций, ни клавиш, которых нет в источниках.",
    "После каждого утверждения ставь номер источника в квадратных скобках, например [1].",
    "Если в источниках нет ответа на вопрос — ответь ровно одним словом: NO_ANSWER",
    `Отвечай ${lang}, коротко: 2–5 предложений, без вступления.`,
    "",
    "ИСТОЧНИКИ:",
    sources,
    "",
    `ВОПРОС: ${question.replace(/\s+/g, " ").slice(0, 500)}`,
    "ОТВЕТ:",
  ].join("\n");
}

export interface ParsedAnswer {
  text: string;
  cited: number[]; // номера источников (1..n), на которые сослался ответ
}

/**
 * Проверка ответа модели. null = ответа нет: модель отказалась (NO_ANSWER), ответ пустой,
 * без ссылок на источники или со ссылкой на номер, которого не было (признак выдумки).
 */
export function parseAnswer(raw: string, sourceCount: number): ParsedAnswer | null {
  const text = raw.trim();
  if (!text || /NO_ANSWER/i.test(text)) return null;
  const refs = [...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
  if (!refs.length || refs.some((n) => n < 1 || n > sourceCount)) return null;
  return { text: text.slice(0, 2000), cited: [...new Set(refs)].sort((a, b) => a - b) };
}
