"""Rebuild scenario outputs without Office. The editable templates are versioned inputs."""
import sys,json,io,re,zipfile,subprocess,html,os
from exhibits import enhance,exhibits,print_chart
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import simpleSplit
from docx import Document
from docx.shared import Pt,Inches,RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
def deck(data,output):
 with zipfile.ZipFile('Committee.pptx') as src,zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as dst:
  for path in src.namelist():
   blob=src.read(path)
   match=re.fullmatch('ppt/slides/slide([0-9]+).xml',path)
   if match:
    n=int(match[1])
    title,number,label,body,ref=data['pages'][n-1]
    strings=iter(['ATLAS CAPITAL     /     INVESTMENT COMMITTEE                              TERADATA     /     '+data['date'],title,number,label,body,'Source: '+ref+'   /   Educational scenario',str(n).zfill(2)])
    xml=re.sub('<a:t>[^<]*</a:t>',lambda _: '<a:t>'+html.escape(next(strings))+'</a:t>',blob.decode())
    xml=re.sub('sz="(6150|4500)"','sz="'+str(min(5800,int(32000/max(1,len(number)))))+'"',xml)
    blob=xml.encode()
   dst.writestr(path,blob)
def groups(data):
 p=data['pages']
 for title,idx in [('Investment decision',[0,1,17]),('Control and consideration',[2,18,19]),('Company economics',[3,5,6]),('Competition and AI',[7,8,9]),('Historic earnings and cash',[10,11]),('Operating plan',[12,13,21]),('Standalone and market pricing',[4,14,15]),('Financing and governance',[16,20,26]),('Sponsor returns and impairment',[22,23,24]),('Exit and final conditions',[25,27])]:
  yield title,[p[i] for i in idx]
def table(data,n):
 b,s=data['base'],data['stress']
 if n in (1,9,10):
  return [['Case','IRR','MOIC','Exit EV','Sponsor'],*[[k,'%.2f%%'%r['irr'] if r['irr']!=None else 'n/a','%.3fx'%r['exit']['moic'],'%.1f'%r['exit']['sale'],'%.1f'%r['exit']['sponsorExit']] for k,r in [('Base',b),('Stress',s)]]]
 if n in (2,8):return [['Financing','Limit','Bid','Loan'],*[[r['label'],str(r['capacity']),'%.4f'%r['price'] if 'price' in r else 'None',str(r.get('debt','-'))] for r in data['grid']]]
 if n==3:return [['ARR','2025 Q3','2026 Q3','Change'],['Cloud','633','700','67'],['Other','857','812','-45'],['Total','1490','1512','22']]
 if n==4:return [['Risk','Evidence','Owner'],['Workload churn','Renewal cohorts','CRO'],['Migration cost','Benchmarks','CTO'],['Cash access','Bank opinions','CFO']]
 if n==5:return [['Fiscal year','Sales','EBIT','CFO'],['2023','1833','186','375'],['2024','1750','209','303'],['2025','1663','205','305']]
 if n==6:return [['End','Debt','Cash','Assets','Equity'],*[[str(r['q']),*['%.1f'%r[k] for k in ['debt','liquid','assets','equity']]] for r in b['rows'][3::4]]]
 return [['Transaction','Forward sales','Forward EBITDA'],['Alteryx','4.2x','27.2x'],['Splunk','7.1x','30.9x'],['Software AG','2.6x','14.4x']]
def word(data,output):
 doc=Document();sec=doc.sections[0];sec.left_margin=sec.right_margin=Inches(.85);sec.top_margin=sec.bottom_margin=Inches(.85)
 sec.header.paragraphs[0].text='ATLAS CAPITAL      /      TERADATA      /      '+data['date']+'      /      EDUCATIONAL CASE'
 sec.footer.paragraphs[0].text='Investment committee     /     USD millions except per share     /     Source register included with project'
 doc.styles['Normal'].font.size=Pt(11)
 for n,(title,pages) in enumerate(groups(data),1):
  if n>1:doc.add_page_break()
  r=doc.add_paragraph().add_run(str(n).zfill(2)+'    '+title);r.bold=True;r.font.size=Pt(22)
  values=table(data,n)
  t=doc.add_table(rows=0,cols=len(values[0]))
  for i,row in enumerate(values):
   for cell,value in zip(t.add_row().cells,row):
    color=OxmlElement('w:shd');color.set(qn('w:fill'),'123549' if not i else 'EDF4F3');cell._tc.get_or_add_tcPr().append(color)
    p=cell.paragraphs[0];p.paragraph_format.space_after=Pt(3);p.paragraph_format.space_before=Pt(3)
    rr=p.add_run(value);rr.font.size=Pt(10);rr.font.color.rgb=RGBColor.from_string('FFFFFF' if not i else '123549')
  for h,v,l,b,s in pages:
   r=doc.add_paragraph().add_run(h);r.bold=True;r.font.size=Pt(14);r.font.color.rgb=RGBColor.from_string('00695B')
   doc.add_paragraph(l+'  /  '+v+'\n'+b)
  doc.add_paragraph('Sources   /   '+'   •   '.join(dict.fromkeys(p[4] for p in pages))).runs[0].font.size=Pt(9)
 doc.core_properties.author='ATLAS case study';doc.save(output)
def pdf(data,output,slides=False):
 width,height=(960,540) if slides else (612,792)
 c=Canvas(output,pagesize=(width,height))
 def text(x,y,s,size=11,limit=None,bold=False,color='#123549'):
  font='Helvetica-Bold' if bold else 'Helvetica'
  c.setFont(font,size);c.setFillColor(color)
  for line in simpleSplit(s,font,size,limit or width-x-45):
   if y<39:raise ValueError('Text overflow '+s)
   c.drawString(x,y,line);y-=size*1.32
  return y
 for n,(title,pages) in enumerate(([(p[0],[p]) for p in data['pages']] if slides else groups(data)),1):
  text(46,height-45,'ATLAS CAPITAL    /    INVESTMENT COMMITTEE    /    '+data['date'],11,bold=True,color='#00695B')
  text(46,height-99,title,31 if slides else 24,bold=True)
  if slides and n in exhibits(data):
   _,v,l,b,s=pages[0]
   print_chart(c,text,exhibits(data)[n],v,l,b)
   text(46,54,'Source: '+s+'   /   Educational case',12)
  elif slides:
   _,v,l,b,s=pages[0]
   text(46,282,v,min(58,530/len(v)),350,True,'#00695B')
   text(46,202,l,18,330)
   text(410,325,b,20,494)
   text(46,54,'Source: '+s+'   /   Educational case',12)
  else:
   y=height-129
   for i,row in enumerate(table(data,n)):
    col=520/len(row)
    c.setFillColor('#123549' if not i else '#EDF4F3');c.rect(46,y-16,520,21,fill=True,stroke=False)
    for j,value in enumerate(row):text(51+j*col,y-9,value,10,col-7,i==0,'#FFFFFF' if not i else '#123549')
    y-=22
   for h,v,l,b,s in pages:
    y=text(46,y-22,h,14,bold=True,color='#00695B')
    y=text(46,y-3,l+'   /   '+v,11,bold=True)
    y=text(46,y-3,b,11)
   text(46,51,'Sources   /   '+'   /   '.join(dict.fromkeys(p[4] for p in pages)),8,480)
  c.setFillColor('#00695B');c.drawRightString(width-46,26,str(n).zfill(2));c.showPage()
 c.save()
def render(key,data):
 stream=io.BytesIO()
 if key=='case.docx':word(data,stream)
 elif key=='case.pptx':
  raw=io.BytesIO();deck(data,raw);enhance(data,raw.getvalue(),stream)
 else:pdf(data,stream,key=='slides.pdf')
 return stream.getvalue()
if __name__=='__main__':
 if len(sys.argv)>1:
  sys.stdout.buffer.write(render(sys.argv[1],json.load(sys.stdin)))
 else:
  data=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./live.cjs').report(require('./model').defaults)))"]))
  out=Path('current');out.mkdir(exist_ok=True)
  for key,file in [('case.docx','Memo.docx'),('case.pdf','Memo.pdf'),('case.pptx','Committee.pptx'),('slides.pdf','Committee.pdf')]:
   (out/file).write_bytes(render(key,data))
  from pypdf import PdfReader,PdfWriter
  result=PdfWriter();result.add_page(PdfReader(out/'Memo.pdf').pages[0]);result.write(out/'Recommendation.pdf')
  (out/'model.json').write_text(json.dumps(data,indent=2))
  print(data['date'],data['decision'])

