from pathlib import Path
import os
import openpyxl
out=Path(os.environ.get('EVIDENCE_DIR', Path(__file__).resolve().parents[1]/'docs/report-review'))
for n in [100000,500000]:
    w=openpyxl.load_workbook(out/f'{n}.xlsx',read_only=True,data_only=True)
    total=i=0
    assert len(w.sheetnames)==1+n//100000
    for j,s in enumerate(w.worksheets[1:]):
        it=s.iter_rows(min_row=6,values_only=True)
        for _ in range(100000):
            _,code,label,amount=next(it)
            assert code==str(i+1).zfill(18) and amount==i%1000 and label=='کالای آزمایشی'
            total+=amount
            i+=1
        assert next(it)[3]==w.worksheets[0][f'D{j+6}'].value==49950000
        assert next(it,None) is None
    assert i==n and total==n*999//2
    print(i,total)
    w.close()
