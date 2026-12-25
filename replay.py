"""Rebuild the frozen case and compare against saved desktop captures."""
import os,sys,subprocess,json,csv
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
if not __debug__:raise RuntimeError('Do not disable Python assertions')
for file in ['offline.py','independent.py','valuation_check.py','axis-test.cjs','compare_quarters.py','integrity.py','evidence_test.py','release_check.py','investment_check.py','filing_bridge.py','cash_access.py','check_rebuild.py','returns_audit.py','ic_review.py']:
 subprocess.run([sys.executable if file.endswith('.py') else 'node',file],check=True)
from pptx import Presentation
from docx import Document
from pypdf import PdfReader
from exhibits import exhibits
d=json.loads(Path('current/model.json').read_text())
p=Presentation('current/Committee.pptx')
pdf=PdfReader('current/Committee.pdf')
memo=Document('current/Memo.docx')
text=' '.join(x.text for x in memo.paragraphs)
for n,(title,num,*_) in enumerate(d['pages'],1):
 slide=p.slides[n-1]
 assert slide.shapes[1].text==title and slide.shapes[2].text==num
 assert title in text and num in text,(title,num)
 assert num in pdf.pages[n-1].extract_text(),(n,num)
for n,(_,cats,values) in exhibits(d).items():
 chart=next(s.chart for s in p.slides[n-1].shapes if s.has_chart)
 assert [c.label for c in chart.plots[0].categories]==cats[::-1]
 assert all(abs(u-v)<1e-8 for u,v in zip(values[::-1],chart.series[0].values,strict=True))
for p in ['Verification','QuarterVerification','ValuationChecks','AxisVerification','FineVerification','GridVerification']:
 with open(p+'.csv') as f:
  table=list(csv.reader(f))
  assert all('FAIL' not in row for row in table)
print('Portable replay, saved Excel captures and cross-format checks passed')
