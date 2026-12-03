"""ИИ-помощник (ЛЗ 12, v2): база знаний для ответов по материалам курса → data/knowledge.json.

Источники — только то, что опубликовано в курсе: описание и заметки урока, PDF-транскрипты (pdftotext),
тексты презентаций (python-pptx). FAQ берётся из базы данных во время запроса (его правят наставники).
Текст режется на фрагменты по ~120 слов по границам абзацев: модель получает только найденные фрагменты.

Запуск после загрузки новых материалов: python3 scripts/build_knowledge.py
Требует: pdftotext (poppler-utils), python-pptx.
"""
import json
import pathlib
import re
import subprocess

from pptx import Presentation

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "data/knowledge.json"
CHUNK_WORDS = 120


def pdf_text(path):
    return subprocess.run(["pdftotext", "-layout", str(path), "-"], capture_output=True, text=True, check=True).stdout


def pptx_text(path):
    parts = []
    for slide in Presentation(str(path)).slides:
        texts = [sh.text_frame.text for sh in slide.shapes if sh.has_text_frame and sh.text_frame.text.strip()]
        if texts:
            parts.append(" ".join(texts))
    return "\n\n".join(parts)


def clean(text):
    text = re.sub(r"Microsoft Excel курсы • \d+-сабақ", " ", text)  # колонтитулы PDF
    text = re.sub(r"[ \t]+", " ", text)
    return re.sub(r"\n\s*\n+", "\n\n", text).strip()


def chunks(text):
    """Абзацы склеиваются до ~CHUNK_WORDS слов; длинный абзац режется по словам."""
    out, cur = [], []
    for para in [p.strip().replace("\n", " ") for p in text.split("\n\n") if p.strip()]:
        words = para.split()
        while len(words) > CHUNK_WORDS:
            out.append(" ".join(words[:CHUNK_WORDS]))
            words = words[CHUNK_WORDS:]
        if cur and len(cur) + len(words) > CHUNK_WORDS:
            out.append(" ".join(cur))
            cur = []
        cur += words
    if cur:
        out.append(" ".join(cur))
    return [c for c in out if len(c.split()) >= 8]


def main():
    courses = json.loads((ROOT / "data/courses-db.json").read_text(encoding="utf-8"))
    items = []
    for course in courses:
        for lesson in course["lessons"]:
            base = {"courseId": course["id"], "courseSlug": course["slug"], "lessonId": lesson["id"],
                    "lessonSlug": lesson["slug"], "lessonTitle": lesson["title"]}
            texts = [("notes", "Сабақ сипаттамасы", f"{lesson['title']}. {lesson.get('description', '')} {lesson.get('notes', '')}")]
            for m in lesson.get("materials", []):
                path = ROOT / "public" / m["url"].lstrip("/")
                if not path.exists():  # заглушки /placeholders/* — файла нет, пропускаем
                    continue
                if m["type"] == "pdf":
                    texts.append(("pdf", m["title"], pdf_text(path)))
                elif m["type"] == "presentation" and path.suffix == ".pptx":
                    texts.append(("slides", m["title"], pptx_text(path)))
            for kind, title, text in texts:
                for i, c in enumerate(chunks(clean(text))):
                    items.append({**base, "id": f"{lesson['id']}:{kind}:{len(items)}", "kind": kind,
                                  "sourceTitle": title, "part": i + 1, "text": c})
    OUT.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {len(items)} фрагментов, {sum(len(i['text'].split()) for i in items)} слов")


if __name__ == "__main__":
    main()
