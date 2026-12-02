"""Собирает docs/business/finmodel.xlsx с живыми формулами (ЛЗ 3).
Запуск: python3 scripts/docs/build_finmodel.py   (затем LibreOffice пересчитывает и сохраняет .ods)

Все входные данные — на листе «Допущения» (жёлтые ячейки) со ссылкой на источник и датой обращения.
Пометка [Д] — допущение команды, подлежит замене измерением у заказчика.
"""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill

wb = Workbook()
bold = Font(bold=True)
inp = PatternFill("solid", fgColor="FFF2CC")
D = "02.12.2026"

# ключ, параметр, значение, источник
INPUTS = [
    ("rate", "Ставка разработчика (1–3 года опыта), ₸/ч", 4444,
     f"hh.kz, «Программист, разработчик», Казахстан, опыт 1–3 года, только с зарплатой: медиана 611 111 ₸/мес до вычета налогов (15 вакансий; «на руки» ÷ 0,9) × 1,2 отчисления ÷ 165 ч. Выгрузка: docs/business/sources/hh-dev-salaries.json, {D}"),
    ("hours", "Трудоёмкость разработки, ч", 200, "Capacity: 2 чел × 12 нед × 10 ч − 24 ч сессия − 16 ч резерв (docs/plan/wbs.md)"),
    ("vps", "VPS 4 vCPU / 4 ГБ / 80 ГБ SSD, ₸/мес", 14450,
     f"PS Cloud (ps.kz), тариф Basic-3, https://www.ps.kz/hosting/vps/tab-order, {D}; скриншот docs/business/sources/ps-kz-vps.png"),
    ("domain", "Домен .kz, тыс ₸/год", 5, "[Д] типичная цена регистрации .kz; SSL — бесплатный Let's Encrypt (Caddy)"),
    ("migr", "Перенос одного курса, ч", 9, "Оценка команды по WBS 4.1"),
    ("train", "Обучение наставников и инструкция, ч", 6, "2 ч занятие + 4 ч подготовка инструкции (WBS 6.2)"),
    ("support", "Поддержка, доля трудоёмкости в год", 0.15, "[Д] ориентир лекции 3: 15–20 % трудоёмкости разработки"),
    ("months1", "Месяцев эксплуатации в году 1", 4, "Пилот с 14.12.2026, горизонт года 1 — до конца учебного года [Д]"),
    ("hires", "Новичков в год", 12, "[Д] проверить по списку принятых из HR (интервью, вопрос 2)"),
    ("h_now", "Часы наставника на новичка — сейчас", 20, "[Д] хронометраж двух последних новичков (интервью, вопрос 1)"),
    ("h_goal", "Часы наставника на новичка — цель", 8, "Целевая метрика проекта"),
    ("m_rate", "Ставка наставника (3–6 лет опыта), ₸/ч", 5253,
     f"hh.kz, «Программист, разработчик», опыт 3–6 лет: медиана 722 222 ₸/мес до вычета налогов (9 вакансий) × 1,2 ÷ 165 ч, {D}"),
    ("acc_now", "Учёт вручную, ч/нед — сейчас", 4, "[Д] день наблюдения (интервью, вопрос 3)"),
    ("acc_goal", "Учёт вручную, ч/нед — цель", 1, "Целевая метрика"),
    ("weeks", "Рабочих недель в году", 43, "[Д] 52 − отпуск и праздники"),
    ("hr_rate", "Ставка HR / тимлида на учёт, ₸/ч", 3000, "[Д] уточнить у HR заказчика"),
    ("disc", "Ставка дисконтирования", 0.1575,
     f"Базовая ставка НБРК 15,75 % (решение от 13.11.2026), https://nationalbank.kz/ru, {D}; [Д] как прокси стоимости денег — согласовать со спонсором"),
    ("users", "Пользователей платформы", 40, "[Д] ≈ 40 сотрудников заказчика (карточка проекта)"),
    ("saas_usd", "SaaS LMS (TalentLMS Core, 1–40 пользователей), $/мес", 119,
     f"https://www.talentlms.com/pricing — Core 1–40 users: $119/мес при оплате за год ($149 помесячно), {D}"),
    ("usd", "Курс USD, ₸", 455.58, f"Официальный курс НБРК на {D}: https://nationalbank.kz/rss/get_rates.cfm?fdate=02.12.2026"),
    ("saas_setup_h", "Запуск SaaS: настройка и перенос курса, ч", 15, "[Д] оценка команды"),
    ("moodle_setup_h", "Moodle: установка и настройка, ч", 60, "[Д] оценка команды"),
    ("moodle_admin_h", "Moodle: администрирование, ч/мес", 4, "[Д] оценка команды"),
    ("kcost", "Множитель затрат (чувствительность)", 1.0, "1,3 = затраты +30 %"),
    ("keff", "Множитель эффекта (чувствительность)", 1.0, "0,5 = половина эффекта"),
]
a = wb.active
a.title = "Допущения"
a.append(("Параметр", "Значение", "Источник, дата обращения / статус"))
ROW = {}
for key, name, value, src in INPUTS:
    a.append((name, value, src))
    ROW[key] = a.max_row
    a.cell(a.max_row, 2).fill = inp
for c in a[1]:
    c.font = bold
a.column_dimensions["A"].width = 48
a.column_dimensions["C"].width = 120
A = lambda k: f"Допущения!$B${ROW[k]}"
K = A("kcost")

# --- TCO варианта 2
t = wb.create_sheet("TCO вариант 2")
t.append(["Статья, тыс ₸", "Год 1", "Год 2", "Год 3", "Итого"])
dev = f"{A('rate')}*{A('hours')}/1000"
vps_y = f"{A('vps')}*12/1000*{K}"
t.append(["Разработка (ставка × часы)", f"={dev}*{K}", 0, 0])
t.append(["VPS (12 мес)", f"={vps_y}", f"={vps_y}", f"={vps_y}"])
t.append(["Домен", f"={A('domain')}*{K}", f"={A('domain')}*{K}", f"={A('domain')}*{K}"])
t.append(["Перенос курса", f"={A('migr')}*{A('rate')}/1000*{K}", 0, 0])
t.append(["Обучение наставников, инструкция", f"={A('train')}*{A('rate')}/1000*{K}", 0, 0])
t.append(["Поддержка (доля в год; в году 1 — пропорционально месяцам)",
          f"={dev}*{A('support')}*{A('months1')}/12*{K}", f"={dev}*{A('support')}*{K}", f"={dev}*{A('support')}*{K}"])
t.append(["Итого затраты", "=SUM(B2:B7)", "=SUM(C2:C7)", "=SUM(D2:D7)"])
for r in range(2, 9):
    t.cell(r, 5, f"=SUM(B{r}:D{r})")
t.append([])
eff_m = f"{A('hires')}*({A('h_now')}-{A('h_goal')})*{A('m_rate')}/1000*{A('keff')}"
eff_a = f"({A('acc_now')}-{A('acc_goal')})*{A('weeks')}*{A('hr_rate')}/1000*{A('keff')}"
t.append(["Эффект: время наставника", 0, f"={eff_m}", f"={eff_m}"])
t.append(["Эффект: ручной учёт", 0, f"={eff_a}", f"={eff_a}"])
t.append(["Итого эффект", "=B10+B11", "=C10+C11", "=D10+D11", "=SUM(B12:D12)"])
t.append(["Чистый поток", "=B12-B8", "=C12-C8", "=D12-D8", "=SUM(B13:D13)"])
t.append(["Накопленный поток", "=B13", "=B14+C13", "=C14+D13"])
t.append(["Дисконтированный поток", "=B13", f"=C13/(1+{A('disc')})", f"=D13/(1+{A('disc')})^2", "=SUM(B15:D15)"])
t.append([])
t.append(["ROI за 3 года", "=(E12-E8)/E8"])
t.append(["NPV, тыс ₸", "=E15"])
t.append(["Точка безубыточности: эффект в год, тыс ₸", "=E8/2"])
t.append(["Запас прочности", "=1-B19/C12"])
t.append(["Стоимость задержки, тыс ₸ в месяц", "=C12/12"])
t.append(["Стоимость сдвига на семестр (4 мес)", "=B21*4"])
t.append(["Окупаемость, лет от старта", "=IF(C14>=0,1+(-B14)/C13,2+(-C14)/D13)"])
t["B17"].number_format = "0%"
t["B20"].number_format = "0%"
t["B23"].number_format = "0.0"
for c in t[1]:
    c.font = bold
for r in (8, 12, 13, 17, 18):
    t.cell(r, 1).font = bold
t.column_dimensions["A"].width = 52

# --- Сравнение вариантов
v = wb.create_sheet("Варианты")
v.append(["Вариант", "Год 1", "Год 2", "Год 3", "Итого 3 года", "ROI при том же эффекте", "NPV при том же эффекте"])
loss = f"{A('hires')}*{A('h_now')}*{A('m_rate')}/1000+{A('acc_now')}*{A('weeks')}*{A('hr_rate')}/1000"
v.append(["0. Ничего не делать (потери)", f"={loss}", "=B2", "=B2", "=SUM(B2:D2)", "—", "—"])
saas_y = f"{A('saas_usd')}*12*{A('usd')}/1000"
v.append(["1. SaaS LMS (TalentLMS Core, 40 польз.)", f"={saas_y}+{A('saas_setup_h')}*{A('rate')}/1000", f"={saas_y}", f"={saas_y}", "=SUM(B3:D3)"])
v.append(["2. SkillHub for Teams", "='TCO вариант 2'!B8", "='TCO вариант 2'!C8", "='TCO вариант 2'!D8", "=SUM(B4:D4)"])
moodle_run = f"{A('vps')}*12/1000+{A('domain')}"
v.append(["3. Moodle на VPS (открытое ПО)",
          f"={A('moodle_setup_h')}*{A('rate')}/1000+{moodle_run}+{A('moodle_admin_h')}*{A('months1')}*{A('rate')}/1000",
          f"={moodle_run}+{A('moodle_admin_h')}*12*{A('rate')}/1000",
          f"={moodle_run}+{A('moodle_admin_h')}*12*{A('rate')}/1000", "=SUM(B5:D5)"])
for r in (3, 4, 5):
    v.cell(r, 6, f"=('TCO вариант 2'!$E$12-E{r})/E{r}").number_format = "0%"
    v.cell(r, 7, f"=-B{r}+('TCO вариант 2'!$C$12-C{r})/(1+{A('disc')})+('TCO вариант 2'!$D$12-D{r})/(1+{A('disc')})^2")
for c in v[1]:
    c.font = bold
v.column_dimensions["A"].width = 44

# --- Чувствительность (значения по формуле от базовых; без макросов)
s = wb.create_sheet("Чувствительность")
s.append(["Сценарий", "Затраты 3 года", "Эффект 3 года", "ROI"])
s.append(["Базовый", "='TCO вариант 2'!E8", "='TCO вариант 2'!E12", "=(C2-B2)/B2"])
s.append(["Затраты +30 %", "=B2*1.3", "=C2", "=(C3-B3)/B3"])
s.append(["Половина эффекта", "=B2", "=C2*0.5", "=(C4-B4)/B4"])
s.append(["Оба фактора", "=B2*1.3", "=C2*0.5", "=(C5-B5)/B5"])
for r in range(2, 6):
    s.cell(r, 4).number_format = "0%"
for c in s[1]:
    c.font = bold
s.column_dimensions["A"].width = 24

wb.save("docs/business/finmodel.xlsx")
print("saved")
