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
    first=doc[0].get_textpage()
    query='فاکتور فروش' if n==4 else 'گزارش فروش'
    # pypdf may split Persian words at font-run boundaries on Linux.
    # Require searchable headings and check the actual RTL glyph positions.
    title=first.search(query).get_next()
    header=first.search('شرح').get_next()
    code=first.search(str(125 if n==4 else 126).zfill(18)).get_next()
    assert title and header and code and title[0]<header[0]<code[0],name
    assert first.get_charbox(title[0])[1]>first.get_charbox(header[0])[1]>first.get_charbox(code[0])[1],name
    def rtl_letters(start,end):
        glyphs=[]
        for j in range(start,end):
            char=normalize('NFKC',first.get_text_range(j,1))
            if char.isalpha():
                left,_,right,_=first.get_charbox(j)
                glyphs.append(((left+right)/2,char))
        return ''.join(char for _,char in sorted(glyphs,reverse=True))
    assert rtl_letters(title[0],title[0]+title[1])==query.replace(' ',''),name
    start=code[0]
    while start>header[0] and first.get_text_range(start-1,1) not in ('\r','\n'):
        start-=1
    product=rtl_letters(start,code[0])
    assert product.startswith('گلدان' if n==4 else 'پارچه'),product
    assert first.get_text_range().count('FA-00125')==1
    fonts=reader.pages[0]['/Resources']['/Font']
    # Chromium can embed a variable font as Type 3 glyph streams.
    def embedded(font):
        if font.get('/Subtype')=='/Type3':
            glyphs=font.get('/CharProcs')
            return bool(glyphs and '/ToUnicode' in font and
                        all(stream.get_object().get_data() for stream in glyphs.values()))
        return any('/FontFile2' in face['/FontDescriptor'] for face in font.get('/DescendantFonts',[]))
    assert any(embedded(f.get_object()) for f in fonts.values())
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
    digits=str.maketrans('۰۱۲۳۴۵۶۷۸۹٬','0123456789,')
    for page in doc:
        page_text=page.get_textpage()
        content=page_text.get_text_range().translate(digits)
        for code in re.findall(r'0{10,}\d{3,}',content):
            # PDFium can emit the description last. Read the leftmost
            # amount column at the identifier's height on these A4 forms.
            index=page_text.search(code).get_next()[0]
            _,bottom,_,top=page_text.get_charbox(index)
            amount=page_text.get_text_bounded(0,bottom-3,page.get_width()*.21,top+3)
            amount=amount.translate(digits).strip()
            assert amount==format(source[code],','),(code,amount,source[code])
            read.append(code)
    assert read==[r[2] for r in rows] and format(total,',') in content
    print(name,len(read),total,'cases 16-25')
s=load_workbook(root/'literal.xlsx').worksheets[1]
assert s['B6'].data_type=='s' and s['B6'].value=='=1+1'
print('26 literal')
