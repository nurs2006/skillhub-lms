"""ЛЗ 1. Частотная таблица требований по сохранённым текстам вакансий.
Запуск: python3 scripts/docs/vacancy_freq.py  (читает docs/project/vacancies/hh-*.txt)
Совпадение ищется по началу слова, чтобы «компании» не считалось как «ИИ»."""
import glob, json, re

B = r"(?<![а-яёa-z])"
GROUPS = {
    "Коммуникация со стейкхолдерами": B + r"(коммуникац|стейкхолдер|заказчик|stakeholder|communicat|переговор)",
    "Планирование и контроль сроков": B + r"(планирован|сроки|сроков|дедлайн|roadmap|роадмап|timeline|deadline)",
    "Agile / Scrum / Kanban": B + r"(agile|scrum|kanban|канбан|скрам|спринт|sprint)",
    "Трекер задач (Jira, Confluence и др.)": B + r"(jira|confluence|trello|asana|youtrack|clickup|битрикс|bitrix|notion|ms project)",
    "Управление рисками": B + r"(риск|risk)",
    "Бюджет и ресурсы": B + r"(бюджет|budget|ресурс)",
    "Требования / ТЗ": B + r"(требовани[ея] к систем|тз(?![а-я])|техническ[а-я]+ задан|бизнес-требован|requirement|user stor|пользовательск[а-я]+ истор)",
    "Отчётность": B + r"(отч[её]т|report)",
    "Работа с командой разработки": B + r"(разработчик|developer|кросс-функц|cross-functional|команд[а-я]* разработ|it-команд)",
    "Английский язык": B + r"(английск|english)",
    "Казахский язык": B + r"(казахск|қазақ)",
    "Интеграции / API / SDLC": B + r"(sdlc|интеграц|api(?![a-z]))",
    "ИИ / AI-инструменты": B + r"(ai(?![a-z])|ии(?![а-я])|искусственн|chatgpt|llm|gpt)",
}
files = sorted(glob.glob("docs/project/vacancies/hh-*.txt"))
counts = {g: 0 for g in GROUPS}
for f in files:
    text = open(f, encoding="utf-8").read().lower()
    for g, p in GROUPS.items():
        if re.search(p, text):
            counts[g] += 1
n = len(files)
for g, c in sorted(counts.items(), key=lambda x: -x[1]):
    share = c / n * 100
    group = "≥ 50 %" if share >= 50 else "20–50 %" if share >= 20 else "< 20 %"
    print(f"| {g} | {c}/{n} | {share:.0f} % | {group} |")
