// ЛЗ 12: маршрутизатор вопросов новичка. Чистые функции (тестируются без сети).
export const TOPICS = ["interface", "data_entry", "formulas", "formatting", "charts", "analysis", "mentor"] as const;
export type Topic = (typeof TOPICS)[number];

/** Тема → урок курса «Excel с нуля». Для других курсов вопросы уходят наставнику. */
export const TOPIC_LESSON: Record<string, Partial<Record<Topic, string>>> = {
  "course-excel": {
    interface: "excel-interface",
    data_entry: "data-entry-and-editing",
    formulas: "formulas-and-functions",
    formatting: "table-formatting",
    charts: "charts-and-visualization",
    analysis: "data-analysis",
  },
};

const B = "(?<![а-яёa-z])";
const RULES: [Topic, string[]][] = [
  ["mentor", ["пароль", "войти", "құпиясөз", "дедлайн", "тапсыру", "компания", "перенести", "сертификат"]],
  ["charts", ["диаграмм", "график", "гистограмм", "подпис", "ось", "оси"]],
  ["analysis", ["сводн", "жиынтық", "сүзгі", "фильтр", "сортир", "дубликат", "іріктеу", "іріктей", "итог"]],
  ["formatting", ["границ", "түс", "цвет", "объедин", "шартты", "условн", "красн", "пішімде", "шрифт", "формат", "туралау"]],
  ["formulas", ["формул", "впр", "сумм", "счёт", "счет", "ссылк", "#знач", "#дел", "функци", "если", "среднее"]],
  ["data_entry", ["енгіз", "заполн", "отмен", "удалил", "жолға", "ввод", "вставить", "копир", "түзет"]],
  ["interface", ["парақ", "лист", "қойынды", "таспа", "закреп", "строка формул", "скрыть", "масштаб", "сохранить"]],
];

/** Запасной классификатор без ИИ. Не нашли ключевое слово — к наставнику (правило отказа). */
export function classifyByRules(question: string): Topic {
  const q = question.toLowerCase();
  for (const [topic, keys] of RULES) {
    if (keys.some((k) => new RegExp(B + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(q))) return topic;
  }
  return "mentor";
}

/** Разбор ответа модели: только одно слово из списка, иначе — к наставнику. */
export function parseModelAnswer(answer: string): Topic {
  const word = answer.trim().toLowerCase().split(/\s+/)[0]?.replace(/[^a-z_]/g, "") ?? "";
  return (TOPICS as readonly string[]).includes(word) ? (word as Topic) : "mentor";
}

export function buildPrompt(question: string): string {
  return [
    "Классифицируй вопрос сотрудника, изучающего курс Excel, в ОДИН класс:",
    "interface (окно, листы, вкладки, вид, сохранение), data_entry (ввод, правка, копирование, автозаполнение),",
    "formulas (формулы, функции, ошибки формул), formatting (оформление, форматы, условное форматирование),",
    "charts (диаграммы и графики), analysis (сортировка, фильтры, сводные таблицы, итоги),",
    "mentor (организационные вопросы, доступ, сроки, видео не открывается, неясные вопросы).",
    "Вопрос может быть на казахском или русском. Если не уверен — ответь unsure. Ответь только названием класса.",
    "",
    "Вопрос: Как вставить новый лист?\nКласс: interface",
    "Вопрос: Почему СУММ возвращает 0?\nКласс: formulas",
    "Вопрос: Сводная кесте қалай жасаймын?\nКласс: analysis",
    "Вопрос: Когда дедлайн по курсу?\nКласс: mentor",
    "",
    `Вопрос: ${question.replace(/\s+/g, " ").slice(0, 500)}\nКласс:`,
  ].join("\n");
}
