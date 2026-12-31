"""Independent read-back of a corrected order from the packaged UI."""
from pathlib import Path
import os
from openpyxl import load_workbook

root = Path(os.environ.get("EVIDENCE_DIR", "browser-check/artifacts/critical"))
path = root / "revised.xlsx"
sheet = load_workbook(path, data_only=True)["اقلام"]
assert sheet.sheet_view.rightToLeft
data = list(sheet.values)[5:]
assert len(data) == 4 and data[-2][1] == "تعدیل مبلغ درخواست"
for _, name, count, price, amount in data[:-1]:
    assert name and count * price == amount
assert sum(row[4] for row in data[:-1]) == data[-1][4] == 42_000_000
assert load_workbook(path)["اقلام"]["E9"].value == "=SUM(E6:E8)"
print("W2 independent Excel read-back: 42,000,000")
