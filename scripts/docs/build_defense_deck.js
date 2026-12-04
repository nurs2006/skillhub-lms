// ЗЖ 15. Қорғау презентациясы (15 минут, қазақ тілінде) → docs/portfolio/SkillHub_qorgau.pptx
// Барлық сандар репозиторийдегі құжаттардан алынған; әр слайдтың түсіндірмесінде (notes) дереккөзі көрсетілген.
// Іске қосу: npm i --no-save pptxgenjs@3.12.0 && node scripts/docs/build_defense_deck.js
// (міндетті емес: PPTX_THEME_HELPER=<apply_theme.js жолы> — тақырып түстерін файлға жазады)
const path = require("path");
const pptxgen = require("pptxgenjs");
// Тақырып түстерін жазу (міндетті емес): PPTX_THEME_HELPER — apply_theme.js модуліне жол. Болмаса, файл стандартты Office түстерімен қалады.
let applyTheme = async () => {};
try { if (process.env.PPTX_THEME_HELPER) ({ applyTheme } = require(process.env.PPTX_THEME_HELPER)); } catch (e) { console.warn("apply_theme жоқ:", e.message); }

const OUT = "docs/portfolio/SkillHub_qorgau.pptx";
const THEME = {
  name: "SkillHub Forest",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B1F1C", lt1: "FFFFFF", dk2: "14532D", lt2: "EEF6F0",
    accent1: "15803D", accent2: "D97706", accent3: "64748B", accent4: "86EFAC",
    accent5: "B91C1C", accent6: "0F766E", hlink: "15803D", folHlink: "166534",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 × 7.5
pres.title = "SkillHub for Teams — жобаны қорғау";
pres.author = "Досмахан Ұлдана, Жігерлі Нұрсұлу";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const W = 13.33;

pres.defineSlideMaster({
  title: "DARK",
  background: { color: C.text2 },
  objects: [{ placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.2, w: 11.7, h: 1.6, fontSize: 44, bold: true, color: C.background1, fontFace: THEME.headFontFace, valign: "bottom", align: "left" }, text: "" } },
            { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.0, w: 11.7, h: 2.2, fontSize: 18, color: C.accent4, valign: "top", align: "left" }, text: "" } }],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 28, bold: true, color: C.text2, fontFace: THEME.headFontFace, valign: "middle", align: "left" }, text: "" } },
    { text: { text: "SkillHub for Teams · АЖ-47 · 2026", options: { x: 0.6, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.accent3 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: HEX.accent3 },
});

const T = (slide, text, o) => slide.addText(text, { isTextBox: true, fontFace: THEME.bodyFontFace, color: C.text1, fontSize: 15, ...o });
const card = (slide, x, y, w, h, fill = C.background2) =>
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.12 });
const stat = (slide, x, y, w, value, label, sub) => {
  card(slide, x, y, w, 1.75);
  T(slide, value, { x: x + 0.25, y: y + 0.15, w: w - 0.4, h: 0.8, fontSize: 34, bold: true, color: C.accent1, fontFace: THEME.headFontFace, margin: 0 });
  T(slide, label, { x: x + 0.25, y: y + 0.95, w: w - 0.4, h: 0.4, fontSize: 14, bold: true, margin: 0 });
  if (sub) T(slide, sub, { x: x + 0.25, y: y + 1.3, w: w - 0.4, h: 0.35, fontSize: 11, color: C.accent3, margin: 0 });
};
const bullets = (slide, items, o) => slide.addText(items.map((t, i) => ({
  text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 8 } })),
  { isTextBox: true, fontFace: THEME.bodyFontFace, color: C.text1, fontSize: 15, valign: "top", ...o });
const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", titleFontFace: "+mn-lt",
  catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent3, dataLabelColor: HEX.dk1, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 12 };

// 1. Титул
pres.addSection({ title: "Кіріспе" });
let s = pres.addSlide({ masterName: "DARK", sectionTitle: "Кіріспе" });
s.addText("SkillHub for Teams", { placeholder: "title" });
s.addText([
  { text: "Жаңа қызметкерлерді тәлімгермен оқытуға арналған платформа — қорытынды қорғау", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "Досмахан Ұлдана — жоба жетекшісі · Жігерлі Нұрсұлу — әзірлеуші · АЖ-47, 2026", options: { color: C.background1, fontSize: 16 } },
], { placeholder: "body" });
s.addNotes("Сәлеметсіздер ме. Біз — Ұлдана мен Нұрсұлу. 15 минутта көрсетеміз: не мәселе болды, не жасадық, жоспар мен факт қалай сәйкес келді және қандай сабақ алдық. Барлық сандар github.com/nurs2006/skillhub-lms репозиторийінде тексеріледі.");

// 2. Мәселе және мақсат
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Кіріспе" });
s.addText("Мәселе: тәлімгер бір жаңа қызметкерге 20 сағат жұмсайды", { placeholder: "title" });
stat(s, 0.6, 1.6, 3.8, "20 → 8 сағ", "Мақсатты метрика", "бір жаңа қызметкерге тәлімгер уақыты");
stat(s, 4.75, 1.6, 3.8, "200 сағ", "Бюджет", "2 адам × 10 сағ/апта, 889 мың ₸");
stat(s, 8.9, 1.6, 3.8, "04.12.2026", "Релиз v1.0.0", "жоспар 14.12 — 10 күн ерте");
bullets(s, [
  "Бұрын: оқыту ауызша, прогресс браузерде сақталады, әкімшілік бөлім парольсіз ашық, жаңа қызметкердің жағдайын ешкім көрмейді.",
  "Тапсырыс берушінің сұхбатынан (02.10): басты ауырсыну — «тәлімгер тәулігіне бір рет жазады», жаңа қызметкер сұрақ қоюдан ұялады.",
  "Шектеулер: дербес деректер ҚР-да сақталады, ақылы бұлт пен лицензия жоқ, команда — екі студент.",
], { x: 0.6, y: 3.75, w: 12.1, h: 2.9 });
s.addNotes("Дереккөз: docs/business/charter.md, docs/requirements/interviews.md. Мақсат — тәлімгер уақытын 20 сағаттан 8 сағатқа түсіру. Шектеулер жарғыда бекітілген.");

// 3. Бизнес-кейс
pres.addSection({ title: "Бизнес және нәтиже" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Бизнес және нәтиже" });
s.addText("Бизнес-кейс: Moodle арзанырақ — біз мұны жасырмадық", { placeholder: "title" });
s.addChart(pres.charts.BAR, [{ name: "ROI, 3 жыл, %", labels: ["SaaS (TalentLMS)", "SkillHub (біздің)", "Moodle (ашық код)"], values: [13, 27, 76] }], {
  x: 0.6, y: 1.5, w: 6.4, h: 4.9, barDir: "bar", chartColors: [HEX.accent3, HEX.accent1, HEX.accent2], varyColors: true,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0"%"', showLegend: false,
  showTitle: true, title: "3 жылдағы ROI, %", titleFontSize: 14, titleColor: HEX.dk1,
  valGridLine: { color: "E2E8F0", size: 0.5 }, catGridLine: { style: "none" }, valAxisHidden: true, ...chartText,
});
card(s, 7.4, 1.5, 5.3, 4.9);
bullets(s, [
  "SkillHub: 3 жылдық TCO 1 802 мың ₸, ROI +27 %, NPV +161 мың ₸, өтелу ≈ 2,4 жыл.",
  "Moodle ақшамен 502 мың ₸ тиімдірек — демеушіге ашық айтылды.",
  "Шешім — шартты (ADR-0002): үш гипотеза расталса ғана доработка ақталады: kk-интерфейс, анонимді сұрақ, тәлімгер панелі.",
  "Бағаларды тексеру бизнес-кейсті екі есе нашарлатты (+59 % → +27 %) — біз жорамалдарды бейімдемедік.",
], { x: 7.65, y: 1.7, w: 4.85, h: 4.6, fontSize: 14 });
s.addNotes("Дереккөз: docs/business/business-case.md, бөлім 4 және «Сравнение вариантов». Ең маңызды сәт: біз Moodle-дің арзан екенін көрсеттік және шешімді шартты түрде қабылдадық — бұл бизнес-кейстің адалдығы.");

// 4. Не шықты
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Бизнес және нәтиже" });
s.addText("Не жасалды: соңынан-соңына дейін жұмыс істейтін пилот", { placeholder: "title" });
s.addImage({ path: "docs/portfolio/img/mentor-panel.png", x: 0.6, y: 1.45, w: 4.35, h: 4.95, sizing: { type: "contain", w: 4.35, h: 4.95 } });
s.addImage({ path: "docs/qa/img/ask-question.png", x: 5.2, y: 1.45, w: 4.3, h: 2.42 });
T(s, "«Сұрақ қою»: ЖИ курс материалдарынан дереккөзімен жауап береді, білмесе — тәлімгерге жібереді", { x: 5.2, y: 3.9, w: 4.3, h: 0.6, fontSize: 11, color: C.accent3 });
bullets(s, [
  "Кіру және рөлдер, жабық әкімшілік бөлім",
  "Прогресс серверде, кез келген құрылғыдан",
  "Тәлімгер панелі, «қанат астына алу», CSV",
  "Анонимді сұрақ, FAQ (kk/ru)",
  "ЖИ-көмекші: дереккөзі бар жауап, тәлімгерге нобай",
  "Көшірме және қалпына келтіру, runbook kk/ru",
  "v1.0.0 (04.12): Docker, CI/CD, 0 осалдық",
], { x: 9.75, y: 1.45, w: 3.0, h: 5.0, fontSize: 12 });
s.addNotes("Тірі демо, 4 минут (docs/portfolio/defense-roles.md): жаңа қызметкер кіреді → сабақты белгілейді → «Сұрақ қою»: ЖИ курс материалдарынан дереккөзімен жауап береді → «Көмектеспеді» → тәлімгер панельде сұрақ пен прогресті көреді → «ЖИ нобайы» → түзетіп жібереді. Интернет болмаса — алдын ала жазылған бейне. MVP + Should бойынша 20 тарихтың 17-сі жабық, v1.0.0 04.12-де шықты.");

// 5. Болжам мен факт
pres.addSection({ title: "Жоспар мен факт" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жоспар мен факт" });
s.addText("Мерзім: болжам сақ болды, факт — болжамнан ерте", { placeholder: "title" });
s.addImage({ path: "docs/plan/img/mc_cdf.png", x: 0.6, y: 1.45, w: 7.0, h: 3.94 });
T(s, "Монте-Карло, 10 000 прогон, 16 тарих: P50 — 01.02.2027, P85 — 08.03.2027", { x: 0.6, y: 5.45, w: 7.0, h: 0.4, fontSize: 11, color: C.accent3 });
s.addTable([
  [{ text: "Көрсеткіш", options: { bold: true } }, { text: "Жоспар", options: { bold: true } }, { text: "Факт", options: { bold: true } }],
  ["M3 функционал", "30.11", "02.12 (+2 күн)"],
  ["Көлем MVP + Should", "16 тарих", "17 / 20 жабық"],
  ["M4 дайындық", "07.12", "қауіп астында"],
  ["M5 релиз v1.0", "14.12", "v1.0.0 — 04.12 (ерте)"],
], { x: 7.95, y: 1.5, w: 4.75, colW: [1.85, 1.15, 1.75], fontSize: 13, fontFace: THEME.bodyFontFace, color: HEX.dk1,
  border: { type: "solid", pt: 0.5, color: "D7DEE3" }, fill: { color: "FFFFFF" }, rowH: 0.48 });
T(s, "Неге болжам сақ болды: бізде өз тарихымыз жоқ еді, сондықтан басқа жобаның қарқыны алынды. Екінші себеп: ЖИ-ассистентпен код жоспардан жылдам жазылды.", { x: 7.95, y: 4.15, w: 4.75, h: 1.8, fontSize: 13 });
s.addNotes("Дереккөз: docs/plan/forecast.md, docs/portfolio/dashboard/data.json. Ашық айтамыз: M4 қауіп астында — себебі код емес, сыртқы тәуелділіктер (сервер, курс, ДД бойынша ұстаным).");

// 6. Ағын және DORA
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жоспар мен факт" });
s.addText("Ағын және DORA: жылдам өзгерістер, екі релиз", { placeholder: "title" });
stat(s, 0.6, 1.55, 2.85, "0,6 сағ", "Өзгеріс уақыты", "14 PR медианасы · elite");
stat(s, 3.7, 1.55, 2.85, "12,5 %", "Сәтсіз өзгерістер", "32-ден 4 CI құлауы · medium");
stat(s, 6.8, 1.55, 2.85, "0,58 сағ", "Қалпына келтіру", "main қызыл күйі · elite");
stat(s, 9.9, 1.55, 2.8, "2", "Релиз", "v0.9.0, v1.0.0 · 0,42/апта · medium");
card(s, 0.6, 3.6, 12.1, 2.85, C.background1);
bullets(s, [
  "14 PR біріктірілді, барлығы 02–04.12-де: оған дейін өзгерістер main-ға тікелей түсті — ағын тарихы қысқа, болжамға жарамсыз.",
  "PR цикл уақыты: медиана 0,6 сағ, p85 ≈ 9 сағ — PR екінші адамның мақұлдауын күтті. 4 CI құлауының бәрі main қорғалғанға дейін болды.",
  "CI құлауларының себептері — құбыржолды баптау: Trivy нұсқасы, Playwright орнату, типтер қатесі. Әр жағдайдан кейін ереже енгізілді.",
  "Енді main қорғалған: тек PR, 1 мақұлдау және жасыл CI (мысалы, PR #44).",
], { x: 0.8, y: 3.7, w: 11.7, h: 2.7, fontSize: 14 });
s.addNotes("Дереккөз: docs/ops/dora-metrics.json (scripts/dora_dashboard.py, GitHub API), notebooks/project_dashboard.ipynb. DORA деңгейлері — State of DevOps 2023.");

// 7. Сапа
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жоспар мен факт" });
s.addText("Сапа: «CI жасыл» мен «пайдаланушы кіре алады» — бір нәрсе емес", { placeholder: "title" });
stat(s, 0.6, 1.55, 3.8, "64", "Автотест", "22 модульдік · 28 интеграциялық · 14 браузерлік");
stat(s, 4.75, 1.55, 3.8, "166 мс", "p95, 50 пайдаланушы", "k6, талап ≤ 1,5 с, қате 0 %");
stat(s, 8.9, 1.55, 3.8, "0", "WCAG бұзушылығы", "axe-core, кейін түзетілді");
card(s, 0.6, 3.6, 12.1, 2.85);
T(s, "Инцидент және postmortem", { x: 0.85, y: 3.75, w: 11.6, h: 0.45, fontSize: 16, bold: true, margin: 0 });
bullets(s, [
  "API тесттері жасыл болды, ал қызметкер кіре алмады: Next.js prefetch middleware-дің бағыттауын кэштеді.",
  "Себебі — тек браузерде көрінетін ақау. Шара: әр рөлмен кіру браузерлік тесті CI-да тұрақты жүреді.",
  "Тәуелсіз UAT (03.12): сырттан қатысушы 16 сценарийдің бәрін ескертусіз өтті; автопрогон бұрын «Диаграммалар» сабағының қате тақырыбын тапқан.",
], { x: 0.85, y: 4.25, w: 11.6, h: 2.1, fontSize: 14 });
s.addNotes("Дереккөз: docs/qa/test-plan.md, docs/qa/postmortem-login-redirect.md, tests/. Тәуелсіз UAT 03.12.2026: сырттан қатысушы (Тойлыбай А.) 16 сценарийдің бәрін ескертусіз өтті (docs/qa/uat.md, протокол 2). Тапсырыс берушінің өзімен қабылдау — пилот серверінен кейін.");

// 8. Тәуекелдер
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жоспар мен факт" });
s.addText("Тәуекелдер: не жұмыс істеді, не әлі ашық", { placeholder: "title" });
s.addTable([
  [{ text: "Тәуекел", options: { bold: true } }, { text: "EMV, сағ", options: { bold: true } }, { text: "Не болды", options: { bold: true } }],
  ["R-01 Тапсырыс беруші қолжетімсіз", "18", "Ашық: 6 сыртқы тәуелділіктің бірде-бірі алынбады"],
  ["R-06 Тапсырыс беруші Moodle-ді таңдайды", "18", "Ашық: шешім шартты, 3 гипотеза тексерілуде"],
  ["R-14 Пилот сервері кешігеді", "6", "Іске асты → Б жоспары: Docker-де тексерілді"],
  ["R-10 Әкімшілік бөлім парольсіз", "1", "Жабылды: рөл серверде тексеріледі"],
  ["R-13 Көшірме қалпына келмейді", "6", "Төмендеді: жаттығу Docker-де өтті"],
  ["R-17 Тәуелділіктердегі осалдық", "2,4", "Жабылды 04.12: npm audit — 0 осалдық"],
  ["Қауіп №6: сұраулармен шамадан тыс жүктеу (DoS)", "—", "Жабылды 04.12: кіру мен ЖИ сұрауларына лимит"],
], { x: 0.6, y: 1.5, w: 8.1, colW: [3.3, 1.1, 3.7], fontSize: 12, fontFace: THEME.bodyFontFace, color: HEX.dk1,
  border: { type: "solid", pt: 0.5, color: "D7DEE3" }, rowH: 0.56 });
card(s, 9.0, 1.5, 3.7, 4.95);
T(s, "149 сағ", { x: 9.25, y: 1.7, w: 3.3, h: 0.8, fontSize: 34, bold: true, color: C.accent2, fontFace: THEME.headFontFace, margin: 0 });
T(s, "Барлық тәуекелдердің EMV сомасы ≈ 662 мың ₸ — тәуекел резервінен (30 сағ) көп.", { x: 9.25, y: 2.55, w: 3.25, h: 1.4, fontSize: 14, margin: 0 });
T(s, "Сондықтан резервті көбейтпей, көлемді қысқарттық.", { x: 9.25, y: 4.0, w: 3.25, h: 1.2, fontSize: 14, bold: true, color: C.text2, margin: 0 });
s.addNotes("Дереккөз: docs/security/raid.md (23 тәуекел, EMV = P × сағат). Жұмыс істегені: алдын ала Б жоспары, gitleaks пен Trivy, сервердегі рөл тексерісі.");

// 9. Бюджет
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Жоспар мен факт" });
s.addText("Бюджет: игерілген көлем бар, еңбек фактісі жоқ", { placeholder: "title" });
s.addChart(pres.charts.BAR, [{ name: "мың ₸", labels: ["Жоспар (BAC)", "Резервпен", "Игерілді (EV)"], values: [889, 1022, 755] }], {
  x: 0.6, y: 1.5, w: 6.6, h: 4.9, barDir: "bar", chartColors: [HEX.accent3, "B8C2CC", HEX.accent1], varyColors: true,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0" мың ₸"', showLegend: false,
  showTitle: true, title: "Еңбек бюджеті, мың ₸", titleFontSize: 14, titleColor: HEX.dk1,
  valGridLine: { color: "E2E8F0", size: 0.5 }, catGridLine: { style: "none" }, valAxisHidden: true, ...chartText,
});
card(s, 7.6, 1.5, 5.1, 4.9);
bullets(s, [
  "Игерілген көлем: 20 тарихтың 17-сі × 889 мың ₸ ≈ 755 мың ₸.",
  "Нақты шығын (AC) белгісіз: уақыт журналы жүргізілмеді — сондықтан CPI есептелмейді. Бұл — біздің басты басқарушылық қатеміз.",
  "03.12-ден бастап data/timesheet.csv жүргізіледі, дашборд оны автоматты оқиды.",
  "Ақшалай шығын: 0 ₸ — VPS әлі жалданбаған (Б жоспары дайын: 14 450 ₸/ай).",
], { x: 7.85, y: 1.7, w: 4.65, h: 4.6, fontSize: 14 });
s.addNotes("Дереккөз: docs/business/charter.md (200 сағ + 30 сағ резерв, 4 444 ₸/сағ), docs/portfolio/dashboard/data.json. Санды ойдан шығармадық: факт жоқ болса — «жоқ» деп жазамыз.");

// 10. ЖИ-функциясы
pres.addSection({ title: "ЖИ" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "ЖИ" });
s.addText("ЖИ-функциясы: алдымен өлшеу, сосын қосу", { placeholder: "title" });
s.addChart(pres.charts.BAR, [{ name: "macro-F1", labels: ["Кілт сөз ережелері", "qwen2.5:3b", "qwen2.5:7b"], values: [0.52, 0.65, 0.88] }], {
  x: 0.6, y: 1.5, w: 6.6, h: 4.5, barDir: "col", chartColors: [HEX.accent3, "B8C2CC", HEX.accent1], varyColors: true,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00", showLegend: false,
  showTitle: true, title: "Жасырын жиындағы macro-F1 (табалдырық 0,80)", titleFontSize: 14, titleColor: HEX.dk1,
  valAxisMinVal: 0, valAxisMaxVal: 1, valGridLine: { color: "E2E8F0", size: 0.5 }, catGridLine: { style: "none" }, ...chartText,
});
T(s, "Қауіпті қате (ұйымдастыру сұрағы сабаққа кетті): барлығында 0", { x: 0.6, y: 6.05, w: 6.6, h: 0.4, fontSize: 11, color: C.accent3 });
card(s, 7.6, 1.5, 5.1, 4.95);
bullets(s, [
  "1-кезең — бағыттау: qwen2.5:7b табалдырықтан өтті (0,88), 3b — өтпеді; модель жауап бермесе — ережелер.",
  "2-кезең — өзгеріс сұрауы #46: ЖИ курс материалдарынан дереккөзімен жауап береді, білмесе — тәлімгерге (ADR-0005).",
  "Нәтиже: жауабы бар 20 сұрақтың 16-сына жауап берді, жауабы жоқ 6-ның 1-іне ғана. Қолмен тексергенде 16 жауаптың 3-еуі қате — сондықтан дереккөз мен «Көмектеспеді» әрқашан көрінеді.",
  "Құны: бұлтты API арзан (≈ 16–74 ₸/жыл), бірақ дербес деректер ҚР-да қалуы керек — жергілікті модель.",
], { x: 7.85, y: 1.6, w: 4.65, h: 4.8, fontSize: 12 });
s.addNotes("Дереккөз: evals/README.md, evals/llm-results-2026-12-03.json, evals/answers-results-2026-12-03.json, docs/adr/0003-ai-funktsiya.md, docs/adr/0005-ii-otvety-po-materialam.md. Жалақы, құпиясөз сияқты ұйымдастыру сұрақтарын ЖИ мүлдем өңдемейді — бірден тәлімгерге. Ережелер «өз» деректерінде 1,00, жасырын жиында 0,30 көрсетті — бұл автор көрген деректегі бағаның пайдасыз екенін дәлелдеді.");

// 11. PM-ассистент
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "ЖИ" });
s.addText("PM-ассистент: статус-есепті модель жазады, адам тексереді", { placeholder: "title" });
stat(s, 0.6, 1.55, 3.8, "≈ 10 % → 0", "Мағыналық қателер", "промпт v1: 31-ден 3 · v3: 35-тен 0");
stat(s, 4.75, 1.55, 3.8, "4 мин", "Жұма сайын автоматты", "GitHub Actions + Ollama, тегін");
stat(s, 8.9, 1.55, 3.8, "0 / 3", "Автотексеру ұстаған қате", "сондықтан әр есепті адам тексереді");
card(s, 0.6, 3.6, 12.1, 2.85);
bullets(s, [
  "Модель «5 күн жаңартусыз» деп шекті мәнді факт ретінде жазды және «демеушіге ештеңе керек емес» деді — екеуі де қате.",
  "Шешім: барлық шешімді (статус түсі, басты тапсырмалар, демеушіге не керек) скриптке бердік, модельге тек мазмұндау қалды.",
  "Экономия адал есептелді: ≈ 30 мин/апта [Д], әзірлеу 6 сағ — семестр ішінде өтелмейді.",
], { x: 0.85, y: 3.75, w: 11.6, h: 2.6, fontSize: 14 });
s.addNotes("Дереккөз: docs/process/ai-status-assistant.md (тексеру журналы), .github/workflows/status-report.yml. Беруге тыйым салынған деректер тізімі сол құжатта.");

// 12. Сабақтар
pres.addSection({ title: "Қорытынды" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Қорытынды" });
s.addText("Алынған сабақтар", { placeholder: "title" });
const lessons = [
  ["Тақтаны бірінші күннен GitHub-та жүргізу", "Тақта кеш көшірілді — ағын метрикасы, спринт метрикасы мен ассистент деректерсіз қалды."],
  ["Уақыт журналы — міндетті", "Журнал болмаған соң бюджеттің фактісі белгісіз, CPI жоқ."],
  ["Автор көрген деректегі баға пайдасыз", "Ережелер: «өз» жиында 1,00, жасырында 0,30. Әрқашан жасырын жиын."],
  ["«CI жасыл» ≠ «пайдаланушы жұмыс істей алады»", "Кіру ақауын тек браузер тесті тапты."],
  ["Адал сан бейімделген саннан күшті", "Moodle-дің арзан екенін айтқанымыз шешімді шартты әрі сенімді етті."],
  ["Модельден шешімді алып тастау", "ЖИ тек мазмұндайды, сандар мен шешімдер — скриптте."],
];
lessons.forEach(([h, d], i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.6 + col * 6.15, y = 1.5 + row * 1.68;
  card(s, x, y, 5.95, 1.5);
  s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.32, w: 0.6, h: 0.6, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  T(s, String(i + 1), { x: x + 0.2, y: y + 0.32, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0 });
  T(s, h, { x: x + 1.0, y: y + 0.12, w: 4.8, h: 0.5, fontSize: 15, bold: true, margin: 0, valign: "middle" });
  T(s, d, { x: x + 1.0, y: y + 0.62, w: 4.8, h: 0.8, fontSize: 13, color: C.accent3, margin: 0, valign: "top" });
});
s.addNotes("Толығы: docs/portfolio/lessons-learned.md (формат: не болды → не түсіндік → енді не істейміз).");

// 13. Келесі қадамдар
s = pres.addSlide({ masterName: "DARK", sectionTitle: "Қорытынды" });
s.addText("Келесі қадамдар және рахмет", { placeholder: "title" });
s.addText([
  { text: "05.12-ге дейін демеушіден: пилот сервері, дербес деректерге жауапты адам, курс материалдары", options: { bullet: true, breakLine: true } },
  { text: "v1.0.0 04.12-де шықты (ерте); нақты жаңа қызметкерлермен пилот — нұсқа Б бойынша 11.01.2027", options: { bullet: true, breakLine: true } },
  { text: "Пилоттан 4 апта өткен соң — тәлімгер сағатын өлшеу: 20 → 8 сағ гипотезасы", options: { bullet: true, breakLine: true } },
  { text: "github.com/nurs2006/skillhub-lms — барлық артефакт, код және дереккөздер", options: { color: C.background1 } },
], { placeholder: "body" });
s.addNotes("Сұрақтарға дайындық: docs/portfolio/status-report.md (мерзімнің 4 аптаға кешігуі — үш нұсқа санмен), docs/portfolio/wsjf.md, docs/portfolio/interview-prep.md.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(OUT);
})();
