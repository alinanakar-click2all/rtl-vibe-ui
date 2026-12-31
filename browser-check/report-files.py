from pathlib import Path
import pypdfium2 as pdf
from pypdf import PdfReader
from unicodedata import normalize
from openpyxl import load_workbook
import re
root=Path(__file__).resolve().parents[1]/'docs/report-review'
for i,(w,h) in enumerate([(210,297),(297,210),(297,420),(148,210),(105,148),(216,279),(58,160),(80,180),(90,60)]):
    doc=pdf.PdfDocument(root/f'size-{i}.pdf')
    assert len(doc)==1 and all(abs(x*25.4/72-y)<1 for x,y in zip(doc[0].get_size(),(w,h)))
    if i>=6: doc[0].render(scale=1.5).to_pil().save(root/f'size-{i}.png')
for pages in [100,500]:
    doc=pdf.PdfDocument(root/f'pages-{pages}.pdf')
    assert len(doc)==pages
    for i in range(pages):
        page=doc[i]
        ids=re.findall(r'0{10,}\d{3,}',page.get_textpage().get_text_range())
        assert len(ids)==19 and [int(v) for v in ids]==list(range(125+i*19,144+i*19)),(i,ids)
    print(pages,'pages checked')
for name,n in [('invoice',4),('sales',100)]:
    doc=pdf.PdfDocument(root/(name+'.pdf'))
    reader=PdfReader(root/(name+'.pdf'))
    assert reader.trailer['/Root'].get('/StructTreeRoot')
    text=normalize('NFKC',reader.pages[0].extract_text())
    assert ('فاکتور فروش' if n==4 else 'گزارش فروش') in text,text[:70]
    first=doc[0].get_textpage()
    query='فاکتور فروش' if n==4 else 'گزارش فروش'
    assert first.search(query).get_next() is not None,query
    assert text.index(query)<text.index('شرح')<text.index('گلدان' if n==4 else 'پارچه')
    assert first.get_text_range().count('FA-00125')==1
    fonts=reader.pages[0]['/Resources']['/Font']
    assert any('/FontFile2' in font['/FontDescriptor'] for f in fonts.values() for font in f.get_object().get('/DescendantFonts',[]))
    book=load_workbook(root/(name+'.xlsx'),data_only=True)
    formulas=load_workbook(root/(name+'.xlsx'))
    assert all(s.sheet_view.rightToLeft for s in book)
    s=book.worksheets[1]
    assert s.freeze_panes=='C6' and s.auto_filter.ref=='B5:G'+str(n+5)
    assert formulas.worksheets[1][f'G{n+6}'].value==f'=SUM(G6:G{n+5})'
    assert formulas.worksheets[0]['E6'].value==f"='اقلام'!G{n+6}"
    source={str(125+i).zfill(18):(1+i%3)*[325000,185000,97000,215000][i%4] for i in range(n)}
    rows=list(s.iter_rows(min_row=6,max_row=5+n,values_only=True))
    assert len(rows)==n and {r[2]:r[6] for r in rows}==source
    total=sum(source.values())
    assert s[f'G{n+6}'].value==book.worksheets[0]['E6'].value==total
    read=[]
    for page in doc:
        lines=page.get_textpage().get_text_range().translate(str.maketrans('۰۱۲۳۴۵۶۷۸۹٬','0123456789,')).splitlines()
        for line in lines:
            m=re.search(r'0{10,}\d{3,}',line)
            if m:
                code=m[0]
                assert int(line.split()[-1].replace(',',''))==source[code],line
                read.append(code)
    assert read==[r[2] for r in rows] and format(total,',') in ' '.join(lines)
    print(name,len(read),total,'cases 16-25')
s=load_workbook(root/'literal.xlsx').worksheets[1]
assert s['B6'].data_type=='s' and s['B6'].value=='=1+1'
print('26 literal')
