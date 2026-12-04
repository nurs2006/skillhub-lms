"""Проверка относительных ссылок во всех .md репозитория: файл, на который ведёт ссылка, должен существовать.
Запуск: python3 scripts/check_links.py  (код выхода 1, если есть битые ссылки)."""
import pathlib
import re
import sys
import urllib.parse

bad = []
for md in pathlib.Path(".").rglob("*.md"):
    if {"node_modules", ".next", ".git"} & set(md.parts):
        continue
    for m in re.finditer(r"\]\(([^)\s]+)\)", md.read_text(encoding="utf-8")):
        url = m.group(1)
        if url.startswith(("http", "mailto:", "#")):
            continue
        path = urllib.parse.unquote(url.split("#")[0])
        if path and not (md.parent / path).exists():
            bad.append(f"{md}: {url}")
print("\n".join(bad) or "все относительные ссылки ведут на существующие файлы")
sys.exit(1 if bad else 0)
