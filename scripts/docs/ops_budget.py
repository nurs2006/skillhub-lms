"""ЛЗ 8. Бюджет эксплуатации на 12 мес, юнит-экономика и 3 варианта размещения (3 года). Запуск: python3 scripts/docs/ops_budget.py"""
RATE = 4444            # ₸/ч разработчика (hh.kz, ЛЗ 3)
DEV_H = 200
USERS = 40             # [Д]
USD = 455.58           # НБРК 02.12.2026
VPS_B3 = 14450         # ps.kz Basic-3, ₸/мес
VPS_B4 = 28750         # ps.kz Basic-4 (8 ГБ, для ИИ-модели)
YC_VCPU, YC_RAM = 8.7000004014, 2.3303572504   # Yandex Cloud, регион Казахстан, ₸/ч (официальная документация)
YC_DISK_IP = 4000      # [Д] сетевой SSD 80 ГБ + публичный IP, ₸/мес
BACKUP = 1000          # [Д] хранилище копий, ₸/мес
DOMAIN = 5000          # [Д] ₸/год
SUPPORT = 0.15         # доля трудоёмкости разработки в год
SAAS_USD = 119         # TalentLMS Core 1–40 польз., $/мес (оплата за год)

dev = RATE * DEV_H
budget = {
    "VPS ps.kz Basic-3 (14 450 ₸ × 12)": VPS_B3 * 12,
    "Хранилище резервных копий [Д]": BACKUP * 12,
    "Домен .kz [Д]": DOMAIN,
    "Поддержка и доработки (15 % от 888 800 ₸)": dev * SUPPORT,
}
total = sum(budget.values())
print("## Бюджет 12 мес")
for k, v in budget.items():
    print(f"| {k} | {v/12:,.0f} | {v:,.0f} |".replace(",", " "))
print(f"| ИТОГО | {total/12:,.0f} | {total:,.0f} |".replace(",", " "))
print(f"опц. ИИ-модель: Basic-4 вместо Basic-3 = +{(VPS_B4-VPS_B3)*12:,.0f} ₸/год".replace(",", " "))

month = total / 12
saas_m = SAAS_USD * USD
print("\n## Юнит-экономика")
print(f"стоимость на пользователя в месяц (эксплуатация): {month/USERS:,.0f} ₸".replace(",", " "))
full_m = month + dev / 36
print(f"полная стоимость (+ разработка, амортизация 36 мес): {full_m:,.0f} ₸/мес, {full_m/USERS:,.0f} ₸/польз.".replace(",", " "))
bench = saas_m / USERS
print(f"ориентир SaaS: {saas_m:,.0f} ₸/мес на 40 польз. = {bench:,.0f} ₸/польз./мес".replace(",", " "))
print(f"точка безубыточности (эксплуатация): {month/bench:.1f} польз.; (полная стоимость): {full_m/bench:.1f} польз.")
print(f"стоимость на одного введённого новичка (12/год): {total/12:,.0f} ₸".replace(",", " "))

print("\n## 3 варианта размещения, 3 года (только эксплуатация инфраструктуры, ₸)")
yc_m = 720 * (2 * YC_VCPU + 4 * YC_RAM)
opts = {
    "Публичное облако Yandex Cloud KZ (2 vCPU 100 %, 4 ГБ)": (yc_m + YC_DISK_IP + BACKUP) * 36,
    "Арендованный VPS ps.kz Basic-3 + открытое ПО": (VPS_B3 + BACKUP) * 36,
    "Собственный сервер заказчика [Д]": 450000 + (3000 + 2 * RATE) * 36,
}
print(f"YC compute/мес: {yc_m:,.0f} ₸".replace(",", " "))
for k, v in opts.items():
    print(f"| {k} | {v:,.0f} |".replace(",", " "))
