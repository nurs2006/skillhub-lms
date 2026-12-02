"""ЛЗ 4. Story map → docs/requirements/story-map.excalidraw (открывается на excalidraw.com: Open → файл)
и docs/requirements/story-map.svg (рендер в PNG — через Playwright, см. ниже).
Запуск: python3 scripts/docs/build_story_map.py
"""
import json
import random

random.seed(4)

# Верхний ряд — шаги пользователя слева направо (backbone); ниже — истории по убыванию необходимости.
BACKBONE = [
    ("1. Наставник заводит новичка", ["US-08 Назначить курс", "US-01 Вход (аккаунт от наставника)"], [], []),
    ("2. Новичок входит", ["US-02 Роли", "US-03 Закрытая админка", "US-06 Язык в профиле"], [], []),
    ("3. Проходит урок", ["US-04 Прогресс на сервере", "US-05 Продолжить с места", "US-11 Курс заказчика"], ["US-12 Проверка файлов"], ["US-13 Тест после урока"]),
    ("4. Задаёт вопрос", ["US-21 Вопрос одним полем", "US-18 Анонимный вопрос", "US-19 FAQ с поиском"], ["US-17 ИИ подсказывает урок"], ["Рейтинги, геймификация, видео (после MVP)"]),
    ("5. Наставник видит прогресс", ["US-20 Взять под крыло", "US-07 Панель: % и незавершённые"], ["US-09 «Застрял» 7 дней", "US-10 Экспорт CSV"], []),
    ("6. Эксплуатация", ["US-14 Бэкап и восстановление", "US-16 Runbook kk/ru"], ["US-15 Журнал действий"], []),
]
ROWS = [("MVP — сквозной сценарий", "#b2f2bb"), ("Should", "#ffec99"), ("Could", "#e9ecef")]

COL_W, CARD_W, CARD_H, GAP = 230, 205, 56, 12
X0, Y0 = 220, 60
elements = []


def _id():
    return "".join(random.choice("abcdefghijklmnopqrstuvwxyz0123456789") for _ in range(16))


def rect(x, y, w, h, bg, stroke="#1e1e1e", dashed=False):
    rid = _id()
    elements.append({"id": rid, "type": "rectangle", "x": x, "y": y, "width": w, "height": h, "angle": 0,
                     "strokeColor": stroke, "backgroundColor": bg, "fillStyle": "solid", "strokeWidth": 1,
                     "strokeStyle": "dashed" if dashed else "solid", "roughness": 1, "opacity": 100,
                     "groupIds": [], "frameId": None, "roundness": {"type": 3}, "seed": random.randint(1, 10**9),
                     "version": 1, "versionNonce": random.randint(1, 10**9), "isDeleted": False,
                     "boundElements": [], "updated": 1, "link": None, "locked": False})
    return rid


def text(x, y, w, h, s, size=16, container=None, align="center"):
    tid = _id()
    elements.append({"id": tid, "type": "text", "x": x, "y": y, "width": w, "height": h, "angle": 0,
                     "strokeColor": "#1e1e1e", "backgroundColor": "transparent", "fillStyle": "solid", "strokeWidth": 1,
                     "strokeStyle": "solid", "roughness": 1, "opacity": 100, "groupIds": [], "frameId": None,
                     "roundness": None, "seed": random.randint(1, 10**9), "version": 1,
                     "versionNonce": random.randint(1, 10**9), "isDeleted": False, "boundElements": None,
                     "updated": 1, "link": None, "locked": False, "text": s, "fontSize": size, "fontFamily": 1,
                     "textAlign": align, "verticalAlign": "middle", "containerId": container, "originalText": s,
                     "lineHeight": 1.25, "baseline": size})
    if container:
        next(e for e in elements if e["id"] == container)["boundElements"].append({"type": "text", "id": tid})


def card(x, y, label, bg, dashed=False):
    rid = rect(x, y, CARD_W, CARD_H, bg, dashed=dashed)
    text(x + 5, y + 5, CARD_W - 10, CARD_H - 10, label, 15, container=rid)


def line(x1, y1, x2, color="#e03131"):
    elements.append({"id": _id(), "type": "line", "x": x1, "y": y1, "width": x2 - x1, "height": 0, "angle": 0,
                     "strokeColor": color, "backgroundColor": "transparent", "fillStyle": "solid", "strokeWidth": 2,
                     "strokeStyle": "dashed", "roughness": 0, "opacity": 100, "groupIds": [], "frameId": None,
                     "roundness": None, "seed": random.randint(1, 10**9), "version": 1,
                     "versionNonce": random.randint(1, 10**9), "isDeleted": False, "boundElements": None,
                     "updated": 1, "link": None, "locked": False, "points": [[0, 0], [x2 - x1, 0]],
                     "lastCommittedPoint": None, "startBinding": None, "endBinding": None,
                     "startArrowhead": None, "endArrowhead": None})


text(X0, 10, 900, 30, "Story map — SkillHub for Teams (ЛЗ 4)", 24, align="left")
for i, (step, *_ ) in enumerate(BACKBONE):
    card(X0 + i * COL_W, Y0, step, "#a5d8ff")

y = Y0 + CARD_H + 30
svg_rows = []
for r, (row_name, color) in enumerate(ROWS):
    depth = max(len(col[1 + r]) for col in BACKBONE) or 1
    height = depth * (CARD_H + GAP) + GAP
    text(10, y, 190, height, row_name, 16, align="left")
    for i, col in enumerate(BACKBONE):
        for j, story in enumerate(col[1 + r]):
            card(X0 + i * COL_W, y + GAP + j * (CARD_H + GAP), story, color, dashed=(r == 2))
    svg_rows.append((row_name, y, height))
    y += height
    if r == 0:
        line(10, y + 8, X0 + len(BACKBONE) * COL_W)
        text(X0 + len(BACKBONE) * COL_W - 330, y + 12, 330, 24, "▲ срез MVP: путь работает целиком", 14, align="right")
        y += 40
    else:
        y += 16

doc = {"type": "excalidraw", "version": 2, "source": "https://excalidraw.com", "elements": elements,
       "appState": {"gridSize": None, "viewBackgroundColor": "#ffffff"}, "files": {}}
json.dump(doc, open("docs/requirements/story-map.excalidraw", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# SVG-рендер тех же данных (для PNG в репозитории и вставки в отчёт)
W, H = X0 + len(BACKBONE) * COL_W + 20, y + 20
parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" font-family="Virgil, Comic Sans MS, sans-serif">',
         f'<rect width="{W}" height="{H}" fill="#fff"/>']


def svg_card(x, y, label, bg, dashed=False):
    dash = ' stroke-dasharray="6 4"' if dashed else ""
    parts.append(f'<rect x="{x}" y="{y}" width="{CARD_W}" height="{CARD_H}" rx="8" fill="{bg}" stroke="#1e1e1e"{dash}/>')
    words, lines_, cur = label.split(), [], ""
    for w in words:
        if len(cur + " " + w) > 24:
            lines_.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    lines_.append(cur)
    for k, ln in enumerate(lines_):
        yy = y + CARD_H / 2 + (k - (len(lines_) - 1) / 2) * 17 + 5
        parts.append(f'<text x="{x + CARD_W / 2}" y="{yy}" text-anchor="middle" font-size="14">{ln}</text>')


parts.append(f'<text x="{X0}" y="34" font-size="22" font-weight="bold">Story map — SkillHub for Teams (ЛЗ 4)</text>')
for i, (step, *_ ) in enumerate(BACKBONE):
    svg_card(X0 + i * COL_W, Y0, step, "#a5d8ff")
for r, (row_name, ry, rh) in enumerate(svg_rows):
    parts.append(f'<text x="10" y="{ry + rh / 2}" font-size="15" font-weight="bold">{row_name.split(" — ")[0]}</text>')
    if r == 0:
        parts.append(f'<text x="10" y="{ry + rh / 2 + 18}" font-size="12">сквозной сценарий</text>')
    for i, col in enumerate(BACKBONE):
        for j, story in enumerate(col[1 + r]):
            svg_card(X0 + i * COL_W, ry + GAP + j * (CARD_H + GAP), story, ROWS[r][1], dashed=(r == 2))
    if r == 0:
        ly = ry + rh + 8
        parts.append(f'<line x1="10" y1="{ly}" x2="{W - 10}" y2="{ly}" stroke="#e03131" stroke-width="2" stroke-dasharray="8 5"/>')
        parts.append(f'<text x="{W - 12}" y="{ly + 20}" text-anchor="end" font-size="13" fill="#e03131">▲ срез MVP: путь «наставник → новичок → урок → панель» работает целиком</text>')
parts.append("</svg>")
open("docs/requirements/story-map.svg", "w", encoding="utf-8").write("\n".join(parts))
print("ok", len(elements), "elements")
