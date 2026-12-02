"""ЛЗ 7. Модель угроз SkillHub for Teams в формате OWASP Threat Dragon v2 (STRIDE).
Компонент: вход, вопросы наставнику (в т. ч. анонимные), прогресс и ИИ-маршрутизатор.
Запуск: python3 scripts/docs/build_threat_model.py → docs/security/threat-model.json
Открыть: Threat Dragon (https://www.threatdragon.com или десктоп) → Open an existing threat model → Import → файл.
"""
import json
import uuid

NS = uuid.UUID("6f1c2f7e-0000-4000-8000-000000000007")
uid = lambda name: str(uuid.uuid5(NS, name))  # детерминированные ID: файл не меняется без изменения модели


def ports(name):
    circle = {"r": 4, "magnet": True, "stroke": "#5F95FF", "strokeWidth": 1, "fill": "#fff", "style": {"visibility": "hidden"}}
    groups = {g: {"position": g, "attrs": {"circle": circle}} for g in ("top", "right", "bottom", "left")}
    return {"groups": groups, "items": [{"group": g, "id": uid(f"{name}:{g}")} for g in ("top", "right", "bottom", "left")]}


def threat(n, title, stride, severity, status, description, mitigation):
    return {"status": status, "severity": severity, "title": title, "type": stride, "description": description,
            "mitigation": mitigation, "modelType": "STRIDE", "number": n, "score": "", "id": uid(f"threat:{n}")}


def node(shape, name, x, y, threats=(), w=160, h=80, extra=None):
    open_ = any(t["status"] == "Open" for t in threats)
    stroke = "red" if open_ else "#333333"
    if shape == "store":
        attrs = {"text": {"text": name}, "topLine": {"stroke": stroke, "strokeWidth": 1.5, "strokeDasharray": ""},
                 "bottomLine": {"stroke": stroke, "strokeWidth": 1.5, "strokeDasharray": ""}}
    else:
        attrs = {"text": {"text": name}, "body": {"stroke": stroke, "strokeWidth": 1.5, "strokeDasharray": ""}}
    data = {"name": name, "description": "", "type": {"process": "tm.Process", "store": "tm.Store", "actor": "tm.Actor"}[shape],
            "isTrustBoundary": False, "outOfScope": False, "reasonOutOfScope": "", "threats": list(threats), "hasOpenThreats": open_}
    data.update(extra or {})
    return {"position": {"x": x, "y": y}, "size": {"width": w, "height": h}, "attrs": attrs, "visible": True, "shape": shape,
            "zIndex": 1, "ports": ports(name), "id": uid(name), "data": data}


def flow(name, src, dst, threats=(), encrypted=True, public=False, protocol="HTTPS"):
    open_ = any(t["status"] == "Open" for t in threats)
    return {"shape": "flow", "attrs": {"line": {"stroke": "red" if open_ else "#333333", "targetMarker": {"name": "block"}, "strokeDasharray": ""}},
            "width": 200, "height": 100, "zIndex": 10,
            "labels": [{"markup": [{"tagName": "ellipse", "selector": "labelBody"}, {"tagName": "text", "selector": "labelText"}],
                        "attrs": {"labelText": {"text": name, "textAnchor": "middle", "textVerticalAnchor": "middle"},
                                  "labelBody": {"ref": "labelText", "refRx": "50%", "refRy": "60%", "fill": "#fff", "strokeWidth": 0}},
                        "position": 0.5}],
            "connector": "smooth",
            "data": {"type": "tm.Flow", "name": name, "description": "", "outOfScope": False, "reasonOutOfScope": "",
                     "hasOpenThreats": open_, "isBidirectional": False, "isEncrypted": encrypted, "isPublicNetwork": public,
                     "protocol": protocol, "threats": list(threats), "isTrustBoundary": False},
            "id": uid(f"flow:{name}"), "source": {"cell": uid(src)}, "target": {"cell": uid(dst)}}


def boundary(name, x, y, w, h):
    return {"position": {"x": x, "y": y}, "size": {"width": w, "height": h},
            "attrs": {"label": {"text": name}, "body": {"stroke": "#e74c3c", "strokeWidth": 2, "strokeDasharray": "10 5"}},
            "shape": "trust-boundary-box", "zIndex": -1, "id": uid(f"boundary:{name}"),
            "data": {"type": "tm.BoundaryBox", "name": name, "description": "", "isTrustBoundary": True, "hasOpenThreats": False}}


M, O = "Mitigated", "Open"
cells = [
    boundary("Сервер в РК (граница доверия)", 300, 20, 700, 560),
    node("actor", "Новичок / наставник (браузер)", 20, 230),
    node("process", "Next.js: middleware + API", 400, 220, w=120, h=120, threats=[
        threat(1, "Подделка роли", "Spoofing", "High", M,
               "В исходной версии роль хранилась в localStorage — пользователь мог назначить себе роль администратора.",
               "Роль берётся из БД по сессии на сервере; e2e: 401/403 на всех закрытых маршрутах (НФТ-06)."),
        threat(2, "Подбор пароля", "Spoofing", "Medium", M, "Перебор паролей к /api/auth/login.",
               "bcrypt; блокировка 5 неудачных попыток за 10 минут; ответ не раскрывает, существует ли e-mail."),
        threat(3, "Наставник управляет чужими новичками", "Elevation of privilege", "High", M,
               "Наставник меняет назначения или читает вопросы не своих подопечных через API.",
               "Проверка mentor_id в каждом запросе к /api/mentor/*."),
        threat(4, "Раскрытие автора анонимного вопроса", "Information disclosure", "High", O,
               "US-18: наставник или посторонний узнаёт автора анонимного вопроса через API, логи или экспорт CSV.",
               "Не отдавать user_id в ответах /api/mentor/questions для анонимных вопросов; исключить их из CSV; автор виден только администратору в журнале. Проверить автотестом до релиза (задача US-18, #26)."),
        threat(5, "Спам и оскорбления под прикрытием анонимности", "Repudiation", "Medium", O,
               "Анонимные вопросы используют для оскорблений; без следа нельзя разобрать жалобу (риск R-21).",
               "Журнал: автор хранится и виден администратору; кнопка «пожаловаться»; правила общения."),
        threat(6, "Перегрузка API запросами", "Denial of service", "Low", O,
               "Массовые запросы к /api/questions и /api/auth/login.",
               "Лимит размера тела и частоты запросов на прокси Caddy; мониторинг /api/health (НФТ-02)."),
    ]),
    node("store", "PostgreSQL: пользователи, сессии, вопросы, прогресс", 680, 120, w=200, threats=[
        threat(7, "Утечка паролей и токенов при краже дампа", "Information disclosure", "High", M,
               "Резервная копия или дамп БД попадает к постороннему.",
               "Пароли — bcrypt; в БД хранится только SHA-256 токена сессии; копии с контрольными суммами на сервере в РК."),
        threat(8, "Изменение чужого прогресса", "Tampering", "Medium", M,
               "Запрос отмечает уроки за другого пользователя.",
               "user_id берётся только из сессии; курс и урок проверяются по каталогу."),
    ]),
    node("store", "Файлы курсов (public/uploads)", 680, 330, w=200, threats=[
        threat(9, "Вредоносный файл под видом PDF", "Tampering", "Medium", M,
               "Администратор загружает исполняемый файл с расширением .pdf.",
               "Белый список PDF/MP4/PPTX + проверка сигнатуры (US-12, браузерный UAT-11)."),
    ]),
    node("process", "ИИ-маршрутизатор (Ollama, локально)", 420, 430, w=140, h=100, threats=[
        threat(10, "Передача ПДн из вопросов во внешний сервис", "Information disclosure", "High", M,
               "Текст вопроса может содержать имена и контакты; облачный API вынес бы их за пределы РК.",
               "Только локальная модель (OLLAMA_URL на сервере); внешние API для ИИ не используются (ADR-0003)."),
        threat(11, "Неверная маршрутизация", "Tampering", "Low", M,
               "Модель отправляет организационный вопрос к уроку — новичок остаётся без ответа.",
               "Правило отказа: ответ вне списка → наставник; кнопка «не помогло»; evals: 0 опасных ошибок."),
    ]),
]
flows = [
    flow("Вход, вопросы, прогресс (HTTPS, cookie httpOnly)", "Новичок / наставник (браузер)", "Next.js: middleware + API", public=True, threats=[
        threat(12, "Перехват сессии", "Information disclosure", "High", M,
               "Токен сессии перехватывают в сети или крадут через XSS.",
               "HTTPS через Caddy; cookie httpOnly, SameSite=Lax, Secure в production."),
        threat(13, "Открытый редирект после входа", "Spoofing", "Low", M,
               "Параметр ?next= уводит на фишинговый сайт.", "Разрешены только внутренние пути."),
    ]),
    flow("SQL-запросы", "Next.js: middleware + API", "PostgreSQL: пользователи, сессии, вопросы, прогресс", encrypted=False, protocol="TCP (внутренняя сеть Docker)"),
    flow("Чтение и загрузка файлов", "Next.js: middleware + API", "Файлы курсов (public/uploads)", encrypted=False, protocol="файловая система"),
    flow("Текст вопроса → тема", "Next.js: middleware + API", "ИИ-маршрутизатор (Ollama, локально)", encrypted=False, protocol="HTTP (localhost)"),
]

model = {
    "version": "2.3.0",
    "summary": {"title": "SkillHub for Teams — вход, вопросы и прогресс", "owner": "Досмахан Ұлдана",
                "description": "ЛЗ 7: упрощённая STRIDE-модель одного ключевого компонента. Красным — открытые угрозы.", "id": 0},
    "detail": {
        "contributors": [{"name": "Досмахан Ұлдана"}, {"name": "Жігерлі Нұрсұлу"}],
        "diagrams": [{"version": "2.3.0", "title": "Вход, вопросы наставнику и прогресс", "description": "",
                      "thumbnail": "./public/content/images/thumbnail.stride.jpg", "diagramType": "STRIDE", "id": 0,
                      "cells": cells + flows}],
        "diagramTop": 1, "reviewer": "", "threatTop": 13,
    },
}
json.dump(model, open("docs/security/threat-model.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
ts = [t for c in cells + flows for t in c["data"].get("threats", [])]
print(f"угроз: {len(ts)}, открытых: {sum(t['status'] == 'Open' for t in ts)}")
