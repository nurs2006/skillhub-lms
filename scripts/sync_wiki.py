"""Копирует исходники вики из docs/wiki в клон skillhub-lms.wiki.git, превращая относительные ссылки в ссылки на GitHub.
Запуск: python3 scripts/sync_wiki.py <путь к клону вики>, затем git commit и git push в клоне."""
import pathlib
import sys

BASE = "https://github.com/nurs2006/skillhub-lms/blob/main/"
PAGES = {"about.md": "Home.md", "glossary.md": "Глоссарий.md", "team-process.md": "Процесс-команды.md",
         "contacts.md": "Контакты-и-доступы.md", "decision-log.md": "Журнал-решений.md", "submissions.md": "Журнал-сдач.md"}

HOME_NAV = """## Страницы вики
- [[Глоссарий|Глоссарий]]
- [[Процесс команды|Процесс-команды]]
- [[Контакты и доступы|Контакты-и-доступы]]
- [[Журнал решений|Журнал-решений]]
- [[Журнал сдач|Журнал-сдач]]

Документация по всем 15 лабораторным: https://github.com/nurs2006/skillhub-lms/blob/main/docs/README.md
Итоговое портфолио: https://github.com/nurs2006/skillhub-lms/blob/main/docs/portfolio/final-checklist.md
"""

wiki = pathlib.Path(sys.argv[1])
for src, dst in PAGES.items():
    text = (pathlib.Path("docs/wiki") / src).read_text(encoding="utf-8")
    text = text.replace("](../../", "](" + BASE).replace("](../", "](" + BASE + "docs/")
    if dst == "Home.md":  # навигация по вики — только на главной странице вики
        text = text.rstrip("\n") + "\n\n\n" + HOME_NAV
    (wiki / dst).write_text(text, encoding="utf-8")
    print(src, "→", dst)
