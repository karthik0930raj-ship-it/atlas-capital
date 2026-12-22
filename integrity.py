"""Cross-format content, data and input checks independent of Office."""
from pathlib import Path
import json,csv,zipfile,math,re
from xml.etree import ElementTree as ET
from pypdf import PdfReader
import pypdfium2 as pdf
def check(file):
 with zipfile.ZipFile(file) as z:
  assert not z.testzip()
  for path in z.namelist():
   if path.endswith(('.rels','.xml')):ET.fromstring(z.read(path))
   if path.endswith('.rels'):assert b'TargetMode="External"' not in z.read(path),path
  if str(file).endswith('xlsx'):
   sheets=[p for p in z.namelist() if re.fullmatch(r'xl/worksheets/sheet\d+.xml',p)]
   assert len(sheets)==34
   assert b'showErrorMessage="1"' in z.read('xl/worksheets/sheet1.xml')
   assert b'showErrorMessage="1"' in z.read('xl/worksheets/sheet21.xml')
   assert all(b'#REF!' not in z.read(p) for p in sheets)
for file in ['Atlas.xlsx','current/Atlas.xlsx','current/Memo.docx','current/Committee.pptx']:check(file)
for file,count in [('Memo',10),('Committee',28),('Recommendation',1)]:
 path='current/'+file+'.pdf'
 pages=PdfReader(path).pages
 assert len(pages)==count
 img=pdf.PdfDocument(path)
 for i,page in enumerate(pages):
  assert len(page.extract_text())>150
  bmp=img[i].render(scale=.4)
  assert bmp.width>150
  bmp.close()
 img.close()
 for value in ['$12.63','$31.98']:
  assert value in '\n'.join(p.extract_text() for p in pages)
hist=list(csv.DictReader(open('PeerHistory.csv')))
assert len(hist)==36 and all(abs(float(r['BS error']))<=1 for r in hist)
assert all(float(r['Revenue'])>0 for r in hist)
for t in {r['Ticker'] for r in hist}:
 assert len({r['Period'] for r in hist if r['Ticker']==t})==6
snapshot=json.loads(Path('current/model.json').read_text())
assert snapshot['date']=='2026-12-21'
for key in ['base','stress']:
 r=snapshot[key]
 assert abs(r['initial']+r['loan']+r['roll']-r['uses'])<1e-6
 assert abs(r['exit']['sponsorExit']+r['exit']['rollover']+r['exit']['pool']-r['exit']['proceeds'])<1e-6
 assert all(abs(row['error'])<1e-6 for row in r['rows'])
print('OOXML, PDF, history, funding and exit checks passed')
