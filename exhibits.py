"""Scenario exhibits shared by the editable and print generators."""
from pptx import Presentation
from pptx.util import Pt
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE,XL_LABEL_POSITION
from pptx.dml.color import RGBColor
from io import BytesIO
def exhibits(d):
 b,s=d['base'],d['stress']
 g=d['grid'];w=next((r for r in g if r.get('price')),None)
 labels=['Senior','Second lien','Mezzanine','Mixed','Custom'][:len(g)]
 charts={
  4:('Annual recurring revenue ($m)', ['Cloud prior','Cloud now','Other prior','Other now'],[633,700,857,812]),
  7:('Q3 revenue ($m)',['Recurring service','Licenses','Other'],[304,55,40]),
  14:('Exit EBITDA ($m)',['Entry','Base','Stress'],[337]+[sum(r['ebitda'] for r in t['rows'][-4:]) for t in (b,s)]),
  20:('Sources at close ($m)',['Sponsor','Debt','Rollover'],[b['initial'],b['loan'],b['roll']]),
  21:('Credit limit ($m)',labels,[r.get('capacity') for r in g]),
  23:('Sponsor cash ($m)',['Invested','Base exit','Stress exit'],[b['initial']+b['rows'][-1]['addEquity'],b['exit']['sponsorExit'],s['exit']['sponsorExit']]),
  25:('Sponsor recovery (multiple)',['Base','Stress','Minimum stress'],[b['exit']['moic'],s['exit']['moic'],d['a']['minMOIC']]),
  26:('Base exit multiple of invested capital',['Strategic','Secondary','IPO'],[r['moic'] for r in b['outcomes']]),
  27:('Cash and liquidity ($m)',['US cash','Foreign cash','Reserve'],[19,413,d['a']['reserve']])}
 if w:
  charts[18]=('Price per share ($)',['Bid limit','Reference','Offer'],[int(w['price']*100)/100,d['x']['spot'],d['offer']])
  charts[24]=('Maximum price per share ($)',labels,[r.get('price') for r in g])
 return {n:(title,cats,nums) for n,(title,cats,nums) in charts.items() if all(v!=None and v>=0 for v in nums) and max(nums)>0 and not (n==14 and (s.get('stopped') or b.get('stopped')))}
def enhance(d,raw,out):
 p=Presentation(BytesIO(raw))
 for n,(title,cats,vals) in exhibits(d).items():
  slide=p.slides[n-1];sh=slide.shapes
  for i,left,top,width,height,size in [(2,529,148,380,52,31),(3,529,201,380,58,16),(4,529,269,380,182,16)]:
   box=sh[i];box.left,box.top,box.width,box.height=map(Pt,(left,top,width,height))
   for para in box.text_frame.paragraphs:
    for r in para.runs:r.font.size=Pt(size)
  data=CategoryChartData();data.categories=cats[::-1];data.add_series(title,vals[::-1])
  c=sh.add_chart(XL_CHART_TYPE.BAR_CLUSTERED,Pt(46),Pt(157),Pt(455),Pt(277),data).chart
  c.has_legend=False;c.has_title=True;c.chart_title.text_frame.text=title
  c.chart_title.text_frame.paragraphs[0].font.size=Pt(15)
  c.font.size=Pt(13);c.font.name='Calibri'
  c.value_axis.minimum_scale=0;c.value_axis.maximum_scale=max(vals)*1.38;c.value_axis.visible=False
  c.value_axis.has_major_gridlines=False
  plot=c.plots[0];plot.gap_width=65;plot.has_data_labels=True
  l=plot.data_labels;l.show_value=True;l.position=XL_LABEL_POSITION.OUTSIDE_END;l.font.size=Pt(13);l.font.bold=True
  l.number_format='#,##0.00' if n in (18,24,25,26) else '#,##0'
  for pt,cat in zip(c.series[0].points,cats[::-1]):
   f=pt.format.fill;f.solid();f.fore_color.rgb=RGBColor.from_string(color(cat))
 p.save(out)
def color(cat):
 return 'AE462A' if cat in ('Stress','Offer','Stress exit') else '08776B' if cat in ('Bid limit','Cloud now','Base','Sponsor','Senior','Base exit') else '234B62'
def print_chart(c,text,chart,v,l,b):
 title,cats,vals=chart
 text(46,370,title,16,460,True)
 for i,(k,value) in enumerate(zip(cats,vals)):
  y=320-i*205/len(vals)
  text(46,y,k,13,110)
  width=225*value/max(vals)
  c.setFillColor('#'+color(k));c.rect(158,y-4,width,17,fill=True,stroke=False)
  text(166+width,y,format(value,',.2f'),13,108,True)
 text(525,345,v,32,385,True,'#00695B')
 text(525,302,l,16,380,True)
 text(525,230,b,16,382)

