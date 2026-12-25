"""Check edited browser downloads from browser-test.cjs using separate parsers."""
from pathlib import Path
from zipfile import ZipFile
from docx import Document
from pptx import Presentation
from pypdf import PdfReader
from xml.etree import ElementTree as ET
from rebuild import read,model,N
p=Path('refresh/browser.xlsx')
case=read('QuarterCases')[0]
def cells(book,sheet):
    tree=ET.fromstring(book.read('xl/worksheets/sheet%d.xml'%sheet))
    return {c.attrib['r']:c for c in tree.findall('.//{*}c')}
with ZipFile(p) as b, ZipFile('Atlas.xlsx') as src:
    assert b.testzip() is None
    for n,values in [(1,dict(case['a'],premium=10)),(21,dict(case['x'],rsu=4))]:
        data=cells(b,n)
        for i,v in enumerate(values.values(),2):
            assert abs(float(data['B'+str(i)].findtext('{*}v'))-v)<1e-7,(i,v)
    for n in range(22,26):
        def formulas(z):
            return {k:v.findtext('{*}f') for k,v in cells(z,n).items() if v.find('{*}f') is not None}
        assert formulas(src) and formulas(src)==formulas(b)
d=Document(p.with_suffix('.docx'))
deck=Presentation(p.with_suffix('.pptx'))
pdf=PdfReader(p.with_suffix('.pdf'))
for txt in [' '.join(a.text for a in d.paragraphs),' '.join(a.text for s in deck.slides for a in s.shapes if a.has_text_frame),' '.join(a.extract_text() for a in pdf.pages)]:
    assert '35.18' in txt,txt[:250]
assert len(deck.slides)==28
print('Edited inputs, closing and quarterly formulas, 28 slides and both memo prices passed')
