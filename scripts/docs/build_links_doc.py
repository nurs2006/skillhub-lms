"""ЗЖ 1–15: апталар бойынша GitHub сілтемелері (методичкадағы «Сдаём» тізіміне сәйкес).
Шығысы: docs/portfolio/links-by-week.md және docs/portfolio/SkillHub_siltemeler.docx
Іске қосу: python3 scripts/docs/build_links_doc.py"""
import os
import sys

import docx
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor

sys.path.insert(0, os.path.dirname(__file__))
from links_data import R, WEEKS, url  # noqa: E402

TITLE = "SkillHub for Teams — апталар бойынша GitHub сілтемелері (ЗЖ 1–15)"
INTRO = ("Әр зертханалық жұмыс үшін методичкадағы «Тапсырамыз» тізіміне сәйкес артефактілердің сілтемелері. "
         f"Барлығы бір репозиторийде: {R}. Сілтемелер main тармағына жүргізілген, жүйеге кірмей-ақ ашылады.")

# Markdown
md = [f"# {TITLE}", "", INTRO, ""]
for n, title, deliver, items in WEEKS:
    md += [f"## ЗЖ {n}. {title}", f"*Тапсыратыны:* {deliver}", "", "| Сілтеме | Сипаттамасы |", "|---|---|"]
    md += [f"| [{p.split('/')[-1] if not p.startswith('http') else p.replace('https://', '')}]({url(p)}) | {d} |" for p, d in items]
    md.append("")
open("docs/portfolio/links-by-week.md", "w", encoding="utf-8").write("\n".join(md))

# Word
def hyperlink(paragraph, link, text):
    rel = paragraph.part.relate_to(link, docx.opc.constants.RELATIONSHIP_TYPE.HYPERLINK, is_external=True)
    h = OxmlElement("w:hyperlink")
    h.set(qn("r:id"), rel)
    r = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    color = OxmlElement("w:color"); color.set(qn("w:val"), "15803D"); rpr.append(color)
    u = OxmlElement("w:u"); u.set(qn("w:val"), "single"); rpr.append(u)
    sz = OxmlElement("w:sz"); sz.set(qn("w:val"), "18"); rpr.append(sz)
    r.append(rpr)
    t = OxmlElement("w:t"); t.text = text; r.append(t)
    h.append(r)
    paragraph._p.append(h)

d = docx.Document()
st = d.styles["Normal"]; st.font.name = "Times New Roman"; st.font.size = Pt(11)
for s in d.sections:
    s.left_margin = s.right_margin = docx.shared.Cm(2)
h = d.add_heading(TITLE, level=1); h.alignment = WD_ALIGN_PARAGRAPH.CENTER
d.add_paragraph(INTRO)
for n, title, deliver, items in WEEKS:
    d.add_heading(f"ЗЖ {n}. {title}", level=2)
    p = d.add_paragraph(); run = p.add_run("Тапсыратыны: "); run.bold = True; p.add_run(deliver)
    tbl = d.add_table(rows=1, cols=2); tbl.style = "Table Grid"
    tbl.rows[0].cells[0].text, tbl.rows[0].cells[1].text = "Сілтеме", "Сипаттамасы"
    for c in tbl.rows[0].cells:
        c.paragraphs[0].runs[0].bold = True
    for path, desc in items:
        row = tbl.add_row().cells
        link = url(path)
        hyperlink(row[0].paragraphs[0], link, link.replace("https://github.com/nurs2006/skillhub-lms", "…/skillhub-lms"))
        row[1].text = desc
    for row in tbl.rows:
        row.cells[0].width, row.cells[1].width = docx.shared.Cm(8.5), docx.shared.Cm(8.5)
d.save("docs/portfolio/SkillHub_siltemeler.docx")
print("docs/portfolio/links-by-week.md, docs/portfolio/SkillHub_siltemeler.docx")
