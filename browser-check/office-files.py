"""Validate the synthetic downloads after node browser-check/review-office.mjs."""
from pathlib import Path
import json
from docx import Document
from openpyxl import load_workbook
import pypdfium2 as pdf

root = Path(__file__).resolve().parents[1] / 'docs' / 'office-review'
source = 4 * 40_000_000 + 5 * 5_000_000
amount = f'{source:,}'.translate(str.maketrans('0123456789,', '۰۱۲۳۴۵۶۷۸۹٬'))
pages = pdf.PdfDocument(root / 'letter.pdf')
assert len(pages) == 1
page = pages[0]
text = page.get_textpage().get_text_range()
assert len(text) > 200 and 'سفارش' in text and amount in text and '0001' in text, text
page.render(scale=1).to_pil().save(root / 'render.png')
print("78 PDF content and page count")
document = Document(root / 'letter.docx')
content = '\n'.join(p.text for p in document.paragraphs)
assert all(s in content for s in ('سفارش تجهیزات', amount, 'د/1405/0001', 'فاقد اعتبار'))
assert '{' not in content and all('<w:bidi' in p._p.xml and '<w:rtl' in p._p.xml for p in document.paragraphs)
print("79 DOCX text and direction")
sheet = load_workbook(root / 'purchase.xlsx')['اقلام']
assert sheet.sheet_view.rightToLeft and sheet['E8'].value == '=SUM(E6:E7)'
for row in [6, 7]:
    assert sheet[f'C{row}'].value * sheet[f'D{row}'].value == sheet[f'E{row}'].value
assert sum(sheet[f'E{i}'].value for i in [6, 7]) == source
print("80 XLSX line totals and formula", source)
plan = json.loads((root / 'purchase.json').read_text(encoding='utf8'))
assert plan['edges'] == [[i, i + 1] for i in range(5)] and plan['rules'] == [10000000, 50000000, 150000000]
print('JSON OK')
